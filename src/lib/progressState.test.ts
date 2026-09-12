import assert from "node:assert/strict";
import test from "node:test";
import {
  completeLevelTransition,
  normalizeLevelProgress,
} from "./progressState";

test("a retake keeps the best result and pays the completion bonus once", () => {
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
  assert.equal(second.levels["accounting-01"].completions, 2);
  assert.equal(second.xp, first.xp, "the bonus is paid on the first clear only");
  assert.equal(second.result.xpEarned, 0);
  assert.equal(second.result.stars, 3);
  assert.equal(second.levels["accounting-01"].bestAccuracy, 1);
  assert.equal(second.levels["accounting-01"].lastAccuracy, 1);
});

test("a worse retake never erases the recorded best", () => {
  const strong = completeLevelTransition(
    { xp: 0, levels: {} },
    "accounting-01",
    1,
    1_000,
  );
  const weak = completeLevelTransition(
    { xp: strong.xp, levels: strong.levels },
    "accounting-01",
    0.2,
    2_000,
  );

  assert.equal(weak.levels["accounting-01"].bestAccuracy, 1);
  assert.equal(weak.levels["accounting-01"].lastAccuracy, 0.2);
  assert.equal(weak.levels["accounting-01"].stars, 3);
});

test("historical level records carry forward unchanged", () => {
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
    completions: 4,
    bestAccuracy: 0.9,
    lastAccuracy: 0.7,
    stars: 2,
    lastPlayed: 900,
  });
});
