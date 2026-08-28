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

/** Write the permanent first result for a level, or leave an existing result untouched. */
export function completeLevelTransition(
  state: CompletionState,
  levelId: string,
  accuracy: number,
  now: number,
): CompletionTransition {
  const prior = state.levels[levelId];
  if (prior?.completions > 0) {
    return {
      ...state,
      result: { xpEarned: 0, stars: prior.stars },
    };
  }

  const stars = starsFor(accuracy);
  const xpEarned = XP_LEVEL_BONUS + (accuracy >= 0.999 ? XP_PERFECT_BONUS : 0);
  return {
    xp: state.xp + xpEarned,
    levels: {
      ...state.levels,
      [levelId]: {
        levelId,
        completions: 1,
        bestAccuracy: accuracy,
        lastAccuracy: accuracy,
        stars,
        lastPlayed: now,
      },
    },
    result: { xpEarned, stars },
  };
}

/** Normalize old replay counts while preserving the historical record itself. */
export function normalizeLevelProgress(
  levels: Record<string, LevelProgress> | undefined,
): Record<string, LevelProgress> {
  if (!levels) return {};
  return Object.fromEntries(
    Object.entries(levels).map(([id, progress]) => [
      id,
      progress.completions > 0 ? { ...progress, completions: 1 } : progress,
    ]),
  );
}
