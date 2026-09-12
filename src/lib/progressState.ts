export interface LevelProgress {
  levelId: string;
  completions: number;
  bestAccuracy: number;
  lastAccuracy: number;
  stars: number;
  lastPlayed: number;
}

export const XP_LEVEL_BONUS = 25;
export const XP_PERFECT_BONUS = 20;

export function starsFor(accuracy: number): number {
  if (accuracy >= 0.999) return 3;
  if (accuracy >= 0.8) return 2;
  if (accuracy >= 0.6) return 1;
  return 0;
}

interface CompletionState {
  xp: number;
  levels: Record<string, LevelProgress>;
}

export interface CompletionTransition extends CompletionState {
  result: { xpEarned: number; stars: number };
}

/**
 * Record a level run.
 *
 * A level can be retaken as often as the student wants, because practice that
 * can only happen once is not practice. The record keeps the best accuracy and
 * the best star rating, so a worse retake never erases a good result. The
 * completion bonus is paid only on the first clear: replaying a level should
 * improve the mastery estimate, not farm the bonus.
 */
export function completeLevelTransition(
  state: CompletionState,
  levelId: string,
  accuracy: number,
  now: number,
): CompletionTransition {
  const prior = state.levels[levelId];
  const stars = Math.max(starsFor(accuracy), prior?.stars ?? 0);
  const first = !prior || prior.completions === 0;
  const xpEarned = first
    ? XP_LEVEL_BONUS + (accuracy >= 0.999 ? XP_PERFECT_BONUS : 0)
    : 0;

  return {
    xp: state.xp + xpEarned,
    levels: {
      ...state.levels,
      [levelId]: {
        levelId,
        completions: (prior?.completions ?? 0) + 1,
        bestAccuracy: Math.max(accuracy, prior?.bestAccuracy ?? 0),
        lastAccuracy: accuracy,
        stars,
        lastPlayed: now,
      },
    },
    result: { xpEarned, stars },
  };
}

/** Carry historical level records forward unchanged. */
export function normalizeLevelProgress(
  levels: Record<string, LevelProgress> | undefined,
): Record<string, LevelProgress> {
  return levels ?? {};
}
