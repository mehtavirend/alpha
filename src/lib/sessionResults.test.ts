import assert from "node:assert/strict";
import test from "node:test";
import { conceptResultsForSession } from "./sessionResults";

test("summarises concept results from this session instead of lifetime history", () => {
  const results = conceptResultsForSession(
    [
      { id: "q1", concepts: ["income-statement"] },
      { id: "q2", concepts: ["income-statement", "balance-sheet"] },
      { id: "q3", concepts: ["balance-sheet"] },
    ],
    { q1: true, q2: false, q3: true },
  );

  assert.deepEqual(results, [
    { conceptId: "income-statement", attempted: 2, correct: 1 },
    { conceptId: "balance-sheet", attempted: 2, correct: 1 },
  ]);
});

test("counts a concept only once when a question contains a duplicate tag", () => {
  const results = conceptResultsForSession(
    [{ id: "q1", concepts: ["income-statement", "income-statement"] }],
    { q1: true },
  );

  assert.deepEqual(results, [
    { conceptId: "income-statement", attempted: 1, correct: 1 },
  ]);
});

test("ignores queued questions that do not have a first-attempt outcome", () => {
  const results = conceptResultsForSession(
    [
      { id: "q1", concepts: ["income-statement"] },
      { id: "q2", concepts: ["balance-sheet"] },
    ],
    { q1: false },
  );

  assert.deepEqual(results, [
    { conceptId: "income-statement", attempted: 1, correct: 0 },
  ]);
});
