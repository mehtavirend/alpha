import type { Concept, Level, Question } from "@/content/types";
import { ALL_CONCEPTS, ALL_LEVELS, getConcept, getModule, questionsForConcept } from "@/content";
import { band, effectiveStrength, type ConceptMastery } from "@/lib/mastery";
import { isCleared, levelStatus } from "@/lib/progression";
import type { LevelProgress } from "@/store/progress";

export interface Recommendation {
  level: Level;
  /** Student-facing justification. Shown verbatim on the recommendation card. */
  reason: string;
  /** Internal ranking score, exposed for debugging and tie-break display. */
  score: number;
  kind: "next" | "reinforce" | "retry";
}

interface AdaptiveInput {
  mastery: Record<string, ConceptMastery>;
  levels: Record<string, LevelProgress>;
  now?: number;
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
 * Rank every playable level and return the best few.
 *
 * The scoring blends three pressures: keep the student moving forward on the
 * path, pull them back to concepts that have decayed or never landed, and offer
 * a retry when a level was cleared sloppily. Forward progress dominates early,
 * because a student with no history has no weaknesses to target yet.
 */
export function rankLevels(input: AdaptiveInput): Recommendation[] {
  const { mastery, levels } = input;
  const now = input.now ?? Date.now();
  const results: Recommendation[] = [];

  for (const [index, level] of ALL_LEVELS.entries()) {
    const status = levelStatus(level, levels);
    if (status === "locked") continue;

    const progress = levels[level.id];
    const cleared = isCleared(status);
    const { mean, sampled } = levelStrength(level, mastery, now);

    let score: number;
    let kind: Recommendation["kind"];
    let reason: string;

    const moduleName = getModule(level.moduleId)?.name ?? "";

    if (!cleared) {
      // New ground. Curriculum order is the primary signal.
      score = 100 - index * 1.5;
      kind = "next";
      reason =
        progress && progress.completions === 0
          ? `Pick up where you left off in ${moduleName}`
          : `Next up in ${moduleName}`;

      // Readiness: if the prerequisite concepts are shaky, this level is a
      // stretch. Nudge it down rather than blocking it outright.
      if (sampled > 0 && mean < 0.45) {
        score -= 18;
        reason = `A stretch from where you are — take it slowly`;
      }
    } else if (progress && progress.stars < 3 && progress.bestAccuracy < 0.85) {
      score = 55 + (1 - progress.bestAccuracy) * 30;
      kind = "retry";
      reason = `Retry ${level.title} — best run was ${Math.round(
        progress.bestAccuracy * 100,
      )}%`;
    } else {
      // Cleared cleanly. Only worth revisiting if the concepts have decayed.
      score = 20 + (1 - mean) * 45;
      kind = "reinforce";
      const weakest = weakestConceptIn(level, mastery, now);
      reason = weakest
        ? `Reinforce ${weakest.name} — it has gone stale`
        : `Reinforce ${level.title}`;
    }

    // Decay pressure applies everywhere: a level full of shaky concepts is more
    // valuable than the same level full of solid ones.
    if (sampled > 0) score += (1 - mean) * 20;

    results.push({ level, reason, score, kind });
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
): ConceptSignal[] {
  return ALL_CONCEPTS.map((concept) => {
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
): ConceptSignal[] {
  return conceptSignals(mastery, now)
    .filter((s) => s.mastery.attempts > 0)
    .sort((a, b) => a.strength - b.strength)
    .slice(0, limit);
}

function weakestConceptIn(
  level: Level,
  mastery: Record<string, ConceptMastery>,
  now: number,
): Concept | undefined {
  const ids = new Set(level.questions.flatMap((q) => q.concepts));
  let best: { concept: Concept; strength: number } | undefined;
  for (const id of ids) {
    const m = mastery[id];
    const concept = getConcept(id);
    if (!m || !concept || m.attempts === 0) continue;
    const strength = effectiveStrength(m, now);
    if (!best || strength < best.strength) best = { concept, strength };
  }
  return best?.concept;
}

export interface PracticeSession {
  questions: Question[];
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
  recentlyCorrect: Set<string>,
  size = 8,
  now: number = Date.now(),
): PracticeSession {
  const targets = weakConcepts(mastery, 4, now);
  const seen = new Set<string>();
  const primary: Question[] = [];
  const fallback: Question[] = [];

  for (const signal of targets) {
    for (const question of questionsForConcept(signal.concept.id)) {
      if (seen.has(question.id)) continue;
      seen.add(question.id);
      (recentlyCorrect.has(question.id) ? fallback : primary).push(question);
    }
  }

  const questions = [...primary, ...fallback].slice(0, size);
  return { questions, targets: targets.map((t) => t.concept) };
}
