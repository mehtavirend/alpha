import assert from "node:assert/strict";
import test from "node:test";
import {
  completeLevelTransition,
  normalizeLevelProgress,
} from "./progressState";

test("repeated level completion preserves the original result and awards no XP", () => {
  const first = completeLevelTransition(
    { xp: 100, levels: {} },
    "accounting-01",
    0.7,
    1_000,
  );
  const second = completeLevelTransition(
    { xp: first.xp, levels: first.levels },
    "accounting-01",
    1,
    2_000,
  );

  assert.equal(first.levels["accounting-01"].completions, 1);
  assert.equal(second.xp, first.xp);
  assert.equal(second.result.xpEarned, 0);
  assert.equal(second.result.stars, 1);
  assert.deepEqual(second.levels["accounting-01"], first.levels["accounting-01"]);
});

test("historical completion counts normalize to one without changing the record", () => {
  const levels = normalizeLevelProgress({
    "accounting-01": {
      levelId: "accounting-01",
      completions: 4,
      bestAccuracy: 0.9,
      lastAccuracy: 0.7,
      stars: 2,
      lastPlayed: 900,
    },
  });

  assert.deepEqual(levels["accounting-01"], {
    levelId: "accounting-01",
    completions: 1,
    bestAccuracy: 0.9,
    lastAccuracy: 0.7,
    stars: 2,
    lastPlayed: 900,
  });
});
