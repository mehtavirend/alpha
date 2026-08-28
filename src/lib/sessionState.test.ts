import assert from "node:assert/strict";
import test from "node:test";
import { advanceOnePass } from "./sessionState";

test("a session advances through each original question exactly once", () => {
  const afterMiss = advanceOnePass(0, 2);
  assert.deepEqual(afterMiss, { index: 1, done: false });

  const afterLast = advanceOnePass(afterMiss.index, 2);
  assert.deepEqual(afterLast, { index: 2, done: true });
});
