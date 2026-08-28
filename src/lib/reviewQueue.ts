import { ALL_LEVELS } from "@/content";
import type { Difficulty, ModuleId, Question } from "@/content/types";

export interface ReviewItem {
  sourceQuestionId: string;
  levelId: string;
  conceptIds: string[];
  firstMissedAt: number;
  lastMissedAt: number;
  missCount: number;
  attemptedVariantIds: string[];
}

export type ReviewQueue = Record<string, ReviewItem>;
export type AnswerSource = "level" | "review";

export interface ReviewAnswerInput {
  sourceQuestionId: string;
  servedQuestionId: string;
  levelId: string;
  conceptIds: string[];
  correct: boolean;
  source: AnswerSource;
  answeredAt: number;
}

interface HistoricalAnswer {
  questionId: string;
  levelId: string;
  correct: boolean;
  at: number;
}

/**
 * Apply one answer to the persistent weakness bank.
 *
 * Ordinary level misses open the item. Review misses keep it open, and only a
 * correct review answer closes it. This makes the bank a record of unresolved
 * work rather than another accuracy summary.
 */
export function applyReviewAnswer(
  queue: ReviewQueue,
  input: ReviewAnswerInput,
): ReviewQueue {
  const current = queue[input.sourceQuestionId];

  if (input.correct) {
    if (input.source !== "review" || !current) return queue;
    const next = { ...queue };
    delete next[input.sourceQuestionId];
    return next;
  }

  return {
    ...queue,
    [input.sourceQuestionId]: {
      sourceQuestionId: input.sourceQuestionId,
      levelId: input.levelId,
      conceptIds: current?.conceptIds ?? input.conceptIds,
      firstMissedAt: current?.firstMissedAt ?? input.answeredAt,
      lastMissedAt: input.answeredAt,
      missCount: (current?.missCount ?? 0) + 1,
      attemptedVariantIds:
        input.source === "review" && input.servedQuestionId !== input.sourceQuestionId
          ? [...new Set([...(current?.attemptedVariantIds ?? []), input.servedQuestionId])]
          : (current?.attemptedVariantIds ?? []),
    },
  };
}

/**
 * Backfill the bank for saves written before `reviewQueue` existed.
 * A later correct answer closes an earlier miss; records lost to the bounded
 * answer log are intentionally not reconstructed.
 */
export function migrateReviewQueue(
  existing: ReviewQueue | undefined,
  answerLog: readonly HistoricalAnswer[],
): ReviewQueue {
  if (existing) return existing;

  let queue: ReviewQueue = {};
  for (const answer of [...answerLog].sort((a, b) => a.at - b.at)) {
    if (answer.correct) {
      if (!queue[answer.questionId]) continue;
      const next = { ...queue };
      delete next[answer.questionId];
      queue = next;
      continue;
    }

    const current = queue[answer.questionId];
    queue = {
      ...queue,
      [answer.questionId]: {
        sourceQuestionId: answer.questionId,
        levelId: answer.levelId,
        conceptIds: [],
        firstMissedAt: current?.firstMissedAt ?? answer.at,
        lastMissedAt: answer.at,
        missCount: (current?.missCount ?? 0) + 1,
        attemptedVariantIds: current?.attemptedVariantIds ?? [],
      },
    };
  }
  return queue;
}

const DIFFICULTY_RANK: Record<Difficulty, number> = {
  fundamentals: 0,
  core: 1,
  advanced: 2,
  interview: 3,
};

export interface ReviewSelection {
  sourceQuestionId: string;
  question: Question;
}

/** Select a deterministic alternate before falling back to the original miss. */
export function selectReviewQuestion(
  item: ReviewItem,
  options: {
    questions: readonly Question[];
    recentlyCorrect: ReadonlySet<string>;
    allowedModules?: ReadonlySet<ModuleId>;
  },
): ReviewSelection | undefined {
  const source = options.questions.find((question) => question.id === item.sourceQuestionId);
  if (!source) return undefined;
  const primaryConcept = item.conceptIds[0] ?? source.concepts[0];
  const sourceRank = DIFFICULTY_RANK[source.difficulty];
  const moduleByQuestion = new Map(
    ALL_LEVELS.flatMap((level) => level.questions.map((question) => [question.id, level.moduleId] as const)),
  );

  const eligible = options.questions.filter((question) => {
    const moduleId = moduleByQuestion.get(question.id);
    return !options.allowedModules || (!!moduleId && options.allowedModules.has(moduleId));
  });
  const alternates = eligible
    .filter((question) => question.id !== source.id && question.concepts[0] === primaryConcept)
    .map((question, index) => {
      const rank = DIFFICULTY_RANK[question.difficulty];
      const difficultyPenalty = rank === sourceRank ? 0 : rank === Math.min(3, sourceRank + 1) ? 1 : 4;
      const usedPenalty = item.attemptedVariantIds.includes(question.id) ? 8 : 0;
      const recentPenalty = options.recentlyCorrect.has(question.id) ? 4 : 0;
      return { question, index, score: difficultyPenalty + usedPenalty + recentPenalty };
    })
    .sort((a, b) => a.score - b.score || a.index - b.index);

  return { sourceQuestionId: source.id, question: alternates[0]?.question ?? source };
}
