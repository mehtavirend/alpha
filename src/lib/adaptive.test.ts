import assert from "node:assert/strict";
import test from "node:test";
import { ALL_CONCEPTS, ALL_LEVELS } from "../content";
import { buildPracticeSession, rankLevels } from "./adaptive";
import { blankMastery } from "./mastery";

const mastery = Object.fromEntries(
  ALL_CONCEPTS.map((concept) => [concept.id, blankMastery(concept.id)]),
);

test("completed levels never appear in recommendations", () => {
  const completed = ALL_LEVELS[0];
  const ranked = rankLevels({
    mastery,
    levels: {
      [completed.id]: {
        levelId: completed.id,
        completions: 1,
        bestAccuracy: 0.4,
        lastAccuracy: 0.4,
        stars: 0,
        lastPlayed: 100,
      },
    },
    allowedModules: new Set([completed.moduleId]),
    now: 200,
  });

  assert.equal(ranked.some((item) => item.level.id === completed.id), false);
  assert.equal(ranked.every((item) => item.kind === "next"), true);
});

test("review sessions place eligible unresolved misses before adaptive filler", () => {
  const level = ALL_LEVELS[0];
  const missed = level.questions[1];
  const result = buildPracticeSession(
    mastery,
    {
      [missed.id]: {
        sourceQuestionId: missed.id,
        levelId: level.id,
        conceptIds: missed.concepts,
        firstMissedAt: 100,
        lastMissedAt: 100,
        missCount: 1,
        attemptedVariantIds: [],
      },
    },
    new Set<string>(),
    5,
    200,
    new Set([level.moduleId]),
  );

  assert.notEqual(result.questions[0]?.id, missed.id);
  assert.equal(result.sourceQuestionIds[result.questions[0]?.id], missed.id);
  assert.equal(new Set(result.questions.map((question) => question.id)).size, result.questions.length);
  assert.equal(result.questions.length <= 5, true);
});
