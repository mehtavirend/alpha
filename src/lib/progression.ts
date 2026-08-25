import type { Level, Module } from "@/content/types";
import { levelsOf } from "@/content";
import type { LevelProgress } from "@/store/progress";

export type LevelStatus = "locked" | "available" | "started" | "complete" | "perfect";

/**
 * Unlock rule: the first level of every module is open from day one, so a
 * student two weeks from a superday can jump straight to LBO. Everything after
 * that unlocks in sequence, which is what keeps the path feeling like a path.
 */
export function isUnlocked(level: Level, levels: Record<string, LevelProgress>): boolean {
  if (level.index === 1) return true;
  const siblings = levelsOf(level.moduleId);
  const previous = siblings.find((l) => l.index === level.index - 1);
  if (!previous) return true;
  return (levels[previous.id]?.completions ?? 0) > 0;
}

export function levelStatus(
  level: Level,
  levels: Record<string, LevelProgress>,
): LevelStatus {
  const progress = levels[level.id];
  if (!isUnlocked(level, levels)) return "locked";
  if (!progress || progress.completions === 0) return "available";
  if (progress.stars >= 3) return "perfect";
  if (progress.bestAccuracy >= 0.6) return "complete";
  return "started";
}

export function isCleared(status: LevelStatus): boolean {
  return status === "complete" || status === "perfect";
}

export interface ModuleStats {
  total: number;
  cleared: number;
  stars: number;
  maxStars: number;
  /** 0..1 share of levels finished. */
  ratio: number;
  unlocked: boolean;
}

export function moduleStats(
  module: Module,
  levels: Record<string, LevelProgress>,
): ModuleStats {
  const total = module.levels.length;
  let cleared = 0;
  let stars = 0;
  for (const level of module.levels) {
    if (isCleared(levelStatus(level, levels))) cleared += 1;
    stars += levels[level.id]?.stars ?? 0;
  }
  return {
    total,
    cleared,
    stars,
    maxStars: total * 3,
    ratio: total === 0 ? 0 : cleared / total,
    unlocked: true,
  };
}

/** The first level in a module the student has not yet cleared. */
export function nextLevelInModule(
  module: Module,
  levels: Record<string, LevelProgress>,
): Level | undefined {
  return levelsOf(module.id).find((level) => {
    const status = levelStatus(level, levels);
    return status !== "locked" && !isCleared(status);
  });
}
