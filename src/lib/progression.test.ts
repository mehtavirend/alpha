import assert from "node:assert/strict";
import test from "node:test";
import { ALL_LEVELS } from "../content";
import { levelStatus } from "./progression";

test("any completed level is complete even when its permanent score is below sixty percent", () => {
  const level = ALL_LEVELS[0];
  const status = levelStatus(level, {
    [level.id]: {
      levelId: level.id,
      completions: 1,
      bestAccuracy: 0.4,
      lastAccuracy: 0.4,
      stars: 0,
      lastPlayed: 100,
    },
  });

  assert.equal(status, "complete");
});
