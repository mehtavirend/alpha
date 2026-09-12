import assert from "node:assert/strict";
import test from "node:test";
import { ALL_CONCEPTS, ALL_LEVELS, MODULES } from "../content";
import { buildPracticeSession, DRILL_SIZE, rankLevels } from "./adaptive";
import { blankMastery, type ConceptMastery } from "./mastery";
import type { ReviewQueue } from "./reviewQueue";

const NOW = Date.UTC(2026, 7, 29);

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

test("drill defaults to twelve unique questions", () => {
  const level = ALL_LEVELS[0];
  const result = buildPracticeSession(
    mastery,
    {},
    new Set<string>(),
    undefined,
    200,
    new Set([level.moduleId]),
  );

  assert.equal(DRILL_SIZE, 12);
  assert.equal(result.questions.length, 12);
  assert.equal(new Set(result.questions.map((question) => question.id)).size, 12);
});

test("drill broadens beyond a small miss queue to fill the batch", () => {
  const level = ALL_LEVELS[0];
  const missed = level.questions.slice(0, 2);
  const queue = Object.fromEntries(missed.map((question, index) => [question.id, {
    sourceQuestionId: question.id,
    levelId: level.id,
    conceptIds: question.concepts,
    firstMissedAt: 100 + index,
    lastMissedAt: 100 + index,
    missCount: 1,
    attemptedVariantIds: [],
  }]));

  const result = buildPracticeSession(
    mastery,
    queue,
    new Set<string>(),
    12,
    200,
    new Set([level.moduleId]),
  );

  assert.equal(result.questions.length, 12);
  assert.equal(new Set(result.questions.map((question) => question.id)).size, 12);
});

test("a drill reports how much of the open-miss backlog it clears", () => {
  const mastery: Record<string, ConceptMastery> = {};
  for (const concept of MODULES[0].concepts) {
    mastery[concept.id] = {
      conceptId: concept.id,
      strength: 0.2,
      attempts: 4,
      correct: 1,
      lastSeen: NOW,
    };
  }

  const queue: ReviewQueue = {};
  const missed = MODULES[0].levels
    .slice(0, 4)
    .flatMap((level) => level.questions.map((question) => ({ level, question })))
    .slice(0, 20);
  for (const [i, entry] of missed.entries()) {
    queue[entry.question.id] = {
      sourceQuestionId: entry.question.id,
      levelId: entry.level.id,
      conceptIds: entry.question.concepts,
      firstMissedAt: NOW - (i + 1) * 3_600_000,
      lastMissedAt: NOW - (i + 1) * 1_800_000,
      missCount: 1,
      attemptedVariantIds: [entry.question.id],
    };
  }

  const session = buildPracticeSession(mastery, queue, new Set(), undefined, NOW);
  assert.equal(session.questions.length, 12);
  assert.equal(session.openMissesInSet, 12);
  assert.equal(session.openMissesRemaining, 8);
});
