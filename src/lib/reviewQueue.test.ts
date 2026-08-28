import assert from "node:assert/strict";
import test from "node:test";
import type { Question } from "@/content/types";
import {
  applyReviewAnswer,
  migrateReviewQueue,
  selectReviewQuestion,
  type ReviewQueue,
} from "./reviewQueue";

const initial: ReviewQueue = {
  "accounting-q1": {
    sourceQuestionId: "accounting-q1",
    levelId: "accounting-01",
    conceptIds: ["acc-income-statement"],
    firstMissedAt: 100,
    lastMissedAt: 100,
    missCount: 1,
    attemptedVariantIds: [],
  },
};

test("a wrong level answer opens a review item", () => {
  const queue = applyReviewAnswer({}, {
    sourceQuestionId: "accounting-q1",
    servedQuestionId: "accounting-q1",
    levelId: "accounting-01",
    conceptIds: ["acc-income-statement"],
    correct: false,
    source: "level",
    answeredAt: 100,
  });
  assert.deepEqual(queue["accounting-q1"], initial["accounting-q1"]);
});

test("a wrong review variant updates the source item without opening another", () => {
  const queue = applyReviewAnswer(initial, {
    sourceQuestionId: "accounting-q1",
    servedQuestionId: "accounting-q7",
    levelId: "accounting-01",
    conceptIds: ["acc-income-statement"],
    correct: false,
    source: "review",
    answeredAt: 200,
  });
  assert.deepEqual(Object.keys(queue), ["accounting-q1"]);
  assert.equal(queue["accounting-q1"].missCount, 2);
  assert.deepEqual(queue["accounting-q1"].attemptedVariantIds, ["accounting-q7"]);
});

test("a correct review answer closes the source item", () => {
  const queue = applyReviewAnswer(initial, {
    sourceQuestionId: "accounting-q1",
    servedQuestionId: "accounting-q7",
    levelId: "accounting-01",
    conceptIds: ["acc-income-statement"],
    correct: true,
    source: "review",
    answeredAt: 200,
  });
  assert.equal(queue["accounting-q1"], undefined);
});

test("a correct ordinary answer does not clear an open review item", () => {
  const queue = applyReviewAnswer(initial, {
    sourceQuestionId: "accounting-q1",
    servedQuestionId: "accounting-q1",
    levelId: "accounting-01",
    conceptIds: ["acc-income-statement"],
    correct: true,
    source: "level",
    answeredAt: 200,
  });
  assert.deepEqual(queue, initial);
});

test("selector prefers an unused same-concept question at the same difficulty", () => {
  const questions: Question[] = [
    makeQuestion("source", "core"),
    makeQuestion("used", "core"),
    makeQuestion("best", "core"),
    makeQuestion("harder", "advanced"),
  ];
  const selection = selectReviewQuestion(
    { ...initial["accounting-q1"], sourceQuestionId: "source", attemptedVariantIds: ["used"] },
    { questions, recentlyCorrect: new Set(["harder"]) },
  );
  assert.equal(selection?.sourceQuestionId, "source");
  assert.equal(selection?.question.id, "best");
});

test("migration uses the latest historical answer for each question", () => {
  const queue = migrateReviewQueue(undefined, [
    { questionId: "q1", levelId: "l1", correct: false, at: 100 },
    { questionId: "q2", levelId: "l1", correct: false, at: 150 },
    { questionId: "q1", levelId: "l1", correct: true, at: 200 },
  ]);
  assert.equal(queue.q1, undefined);
  assert.deepEqual(queue.q2, {
    sourceQuestionId: "q2",
    levelId: "l1",
    conceptIds: [],
    firstMissedAt: 150,
    lastMissedAt: 150,
    missCount: 1,
    attemptedVariantIds: [],
  });
});

test("migration preserves an existing persisted queue", () => {
  assert.equal(migrateReviewQueue(initial, []), initial);
});

function makeQuestion(id: string, difficulty: "core" | "advanced"): Question {
  return {
    id,
    kind: "numeric",
    concepts: ["acc-income-statement"],
    difficulty,
    prompt: `Question ${id}`,
    explanation: "Explanation",
    answer: 1,
  };
}
