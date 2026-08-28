import type { Concept, Level, ModuleId, Question } from "@/content/types";
import {
  ALL_CONCEPTS,
  ALL_LEVELS,
  getConcept,
  getLevel,
  getQuestion,
  questionsForConcept,
} from "@/content";
import { band, effectiveStrength, type ConceptMastery } from "@/lib/mastery";
import { levelStatus } from "@/lib/progression";
import { selectReviewQuestion, type ReviewQueue } from "@/lib/reviewQueue";
import type { LevelProgress } from "@/store/progress";

export interface Recommendation {
  level: Level;
  /** Student-facing justification. Shown verbatim on the recommendation card. */
  reason: string;
  /** Internal ranking score, exposed for debugging and tie-break display. */
  score: number;
  kind: "next";
}

interface AdaptiveInput {
  mastery: Record<string, ConceptMastery>;
  levels: Record<string, LevelProgress>;
  now?: number;
  /**
   * Module ids the account can actually open. Omit to allow everything. The
   * recommender must never point at a level behind the paywall, or the primary
   * action on the page becomes a dead end.
   */
  allowedModules?: Set<ModuleId>;
}

/** Mean effective strength across a level's concepts, ignoring untouched ones. */
function levelStrength(
  level: Level,
  mastery: Record<string, ConceptMastery>,
  now: number,
): { mean: number; sampled: number } {
  const conceptIds = new Set(level.questions.flatMap((q) => q.concepts));
  let sum = 0;
  let sampled = 0;
  for (const id of conceptIds) {
    const m = mastery[id];
    if (!m || m.attempts === 0) continue;
    sum += effectiveStrength(m, now);
    sampled += 1;
  }
  return { mean: sampled === 0 ? 0.5 : sum / sampled, sampled };
}

/**
 * Rank unlocked, uncompleted levels. Weakness reinforcement is intentionally
 * kept in review so a permanent curriculum result can never become a replay.
 */
export function rankLevels(input: AdaptiveInput): Recommendation[] {
  const { mastery, levels } = input;
  const now = input.now ?? Date.now();
  const results: Recommendation[] = [];

  for (const [index, level] of ALL_LEVELS.entries()) {
    if (input.allowedModules && !input.allowedModules.has(level.moduleId)) continue;
    const status = levelStatus(level, levels);
    if (status === "locked") continue;

    const progress = levels[level.id];
    if ((progress?.completions ?? 0) > 0) continue;
    const { mean, sampled } = levelStrength(level, mastery, now);

    let score = 100 - index * 1.5;
    let reason = `Continue your curriculum`;

    // Readiness only nudges ordering among new levels. It never redirects the
    // student to completed work.
    if (sampled > 0 && mean < 0.45) {
      score -= 18;
      reason = `Build the next layer carefully`;
    }

    // Decay pressure applies everywhere: a level full of shaky concepts is more
    // valuable than the same level full of solid ones.
    if (sampled > 0) score += (1 - mean) * 20;

    results.push({ level, reason, score, kind: "next" });
  }

  return results.sort((a, b) => b.score - a.score);
}

export function recommendNext(input: AdaptiveInput): Recommendation | undefined {
  return rankLevels(input)[0];
}

export interface ConceptSignal {
  concept: Concept;
  mastery: ConceptMastery;
  strength: number;
  band: ReturnType<typeof band>;
}

export function conceptSignals(
  mastery: Record<string, ConceptMastery>,
  now: number = Date.now(),
  allowedModules?: Set<ModuleId>,
): ConceptSignal[] {
  return ALL_CONCEPTS.filter(
    (concept) => !allowedModules || allowedModules.has(concept.moduleId),
  ).map((concept) => {
    const m = mastery[concept.id];
    const safe: ConceptMastery = m ?? {
      conceptId: concept.id,
      strength: 0.3,
      attempts: 0,
      correct: 0,
      lastSeen: 0,
    };
    return {
      concept,
      mastery: safe,
      strength: effectiveStrength(safe, now),
      band: band(safe, now),
    };
  });
}

/** Concepts the student has actually attempted, weakest first. */
export function weakConcepts(
  mastery: Record<string, ConceptMastery>,
  limit = 5,
  now: number = Date.now(),
  allowedModules?: Set<ModuleId>,
): ConceptSignal[] {
  return conceptSignals(mastery, now, allowedModules)
    .filter((s) => s.mastery.attempts > 0)
    .sort((a, b) => a.strength - b.strength)
    .slice(0, limit);
}

export interface PracticeSession {
  questions: Question[];
  sourceQuestionIds: Record<string, string>;
  /** Concepts the drill is aimed at, in priority order. */
  targets: Concept[];
}

/**
 * Build an ad-hoc drill from the student's weakest attempted concepts.
 *
 * Questions are drawn weakest-concept-first and de-duplicated, and questions
 * the student has already answered correctly recently are deprioritized so a
 * practice run does not simply replay wins.
 */
export function buildPracticeSession(
  mastery: Record<string, ConceptMastery>,
  reviewQueue: ReviewQueue,
  recentlyCorrect: Set<string>,
  size = 8,
  now: number = Date.now(),
  allowedModules?: Set<ModuleId>,
): PracticeSession {
  const open = Object.values(reviewQueue)
    .map((item) => {
      const question = getQuestion(item.sourceQuestionId);
      const level = getLevel(item.levelId);
      if (!question || !level) return null;
      if (allowedModules && !allowedModules.has(level.moduleId)) return null;
      const primary = mastery[question.concepts[0]];
      return {
        item,
        question,
        strength: primary ? effectiveStrength(primary, now) : 0.3,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
    .sort(
      (a, b) =>
        a.strength - b.strength ||
        a.item.firstMissedAt - b.item.firstMissedAt,
    );

  const weak = weakConcepts(mastery, 4, now, allowedModules);
  const targetIds = new Set<string>();
  for (const entry of open) targetIds.add(entry.question.concepts[0]);
  for (const signal of weak) targetIds.add(signal.concept.id);
  const targets = [...targetIds]
    .map((id) => getConcept(id))
    .filter((concept): concept is Concept => !!concept)
    .slice(0, 4);

  const seen = new Set<string>();
  const unresolved: Question[] = [];
  const sourceQuestionIds: Record<string, string> = {};
  const primary: Question[] = [];
  const fallback: Question[] = [];

  for (const entry of open) {
    const selection = selectReviewQuestion(entry.item, {
      questions: ALL_LEVELS.flatMap((level) => level.questions),
      recentlyCorrect,
      allowedModules,
    });
    if (!selection || seen.has(selection.question.id)) continue;
    seen.add(selection.question.id);
    unresolved.push(selection.question);
    sourceQuestionIds[selection.question.id] = selection.sourceQuestionId;
  }

  for (const concept of targets) {
    for (const question of questionsForConcept(concept.id)) {
      if (seen.has(question.id)) continue;
      const level = ALL_LEVELS.find((candidate) =>
        candidate.questions.some((item) => item.id === question.id),
      );
      if (!level || (allowedModules && !allowedModules.has(level.moduleId))) continue;
      seen.add(question.id);
      (recentlyCorrect.has(question.id) ? fallback : primary).push(question);
    }
  }

  const questions = [...unresolved, ...primary, ...fallback].slice(0, size);
  return { questions, targets, sourceQuestionIds };
}
