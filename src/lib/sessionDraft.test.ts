import assert from "node:assert/strict";
import test from "node:test";
import type { SessionDraft } from "./sessionDraft";
import { draftKey, isResumableDraft, sessionStateFromDraft } from "./sessionDraft";

function draft(overrides: Partial<SessionDraft> = {}): SessionDraft {
  return {
    questionIds: ["q1", "q2"],
    index: 1,
    phase: "answering",
    answer: { kind: "numeric", value: null },
    outcomes: { q1: true },
    combo: 1,
    bestCombo: 1,
    xpEarned: 10,
    updatedAt: 100,
    ...overrides,
  };
}

test("a matching unfinished draft can resume", () => {
  assert.equal(isResumableDraft(draft(), ["q1", "q2"]), true);
  assert.equal(draftKey("acc-1"), "level:acc-1");
});

test("a draft from a changed or invalid queue is rejected", () => {
  assert.equal(isResumableDraft(draft(), ["q1", "q3"]), false);
  assert.equal(isResumableDraft(draft({ index: 2 }), ["q1", "q2"]), false);
});

test("restoring feedback preserves the recorded outcome without a submit effect", () => {
  const saved = draft({
    phase: "feedback",
    result: { correct: false, parts: { line: false } },
    outcomes: { q1: true, q2: false },
  });

  const restored = sessionStateFromDraft(saved);

  assert.equal(restored.phase, "feedback");
  assert.deepEqual(restored.result, saved.result);
  assert.deepEqual(restored.outcomes, { q1: true, q2: false });
  assert.equal(restored.index, 1);
});
