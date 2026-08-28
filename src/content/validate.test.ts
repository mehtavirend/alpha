import assert from "node:assert/strict";
import test from "node:test";
import type { Question } from "./types";
import { makeValidCurriculum } from "./validate.fixture";
import { assertValidCurriculum, validateCurriculum } from "./validate";

function issueCodes(curriculum = makeValidCurriculum()) {
  return validateCurriculum(curriculum).map((issue) => issue.code);
}

test("accepts a complete six-module curriculum", () => {
  assert.deepEqual(validateCurriculum(makeValidCurriculum()), []);
});

test("allows an explicit expected module count", () => {
  const curriculum = makeValidCurriculum();
  curriculum.modules.pop();

  assert.deepEqual(validateCurriculum(curriculum, { expectedModules: 5 }), []);
});

test("rejects an unexpected module count", () => {
  const curriculum = makeValidCurriculum();
  curriculum.modules.pop();

  assert.ok(issueCodes(curriculum).includes("module-count"));
});

test("rejects a module without exactly ten levels", () => {
  const curriculum = makeValidCurriculum();
  curriculum.modules[0].levels.pop();

  assert.ok(issueCodes(curriculum).includes("level-count"));
});

test("rejects a level without exactly ten questions", () => {
  const curriculum = makeValidCurriculum();
  curriculum.modules[0].levels[0].questions.pop();

  assert.ok(issueCodes(curriculum).includes("question-count"));
});

test("rejects duplicate entity identifiers", () => {
  const curriculum = makeValidCurriculum();
  curriculum.modules[1].levels[0].questions[0].id = curriculum.modules[0].levels[0].questions[0].id;

  assert.ok(issueCodes(curriculum).includes("duplicate-id"));
});

test("rejects a question that references a missing concept", () => {
  const curriculum = makeValidCurriculum();
  curriculum.modules[0].levels[0].questions[0].concepts = ["missing-concept"];

  assert.ok(issueCodes(curriculum).includes("missing-concept"));
});

test("rejects empty user-visible content", () => {
  const curriculum = makeValidCurriculum();
  curriculum.modules[0].levels[0].questions[0].explanation = "   ";

  assert.ok(issueCodes(curriculum).includes("empty-content"));
});

test("rejects a choice answer that is not one of its options", () => {
  const curriculum = makeValidCurriculum();
  const question = curriculum.modules[0].levels[0].questions[0] as Extract<Question, { kind: "choice" }>;
  question.answerId = "missing-option";

  assert.ok(issueCodes(curriculum).includes("invalid-answer"));
});

test("rejects a multi-select answer that is not one of its options", () => {
  const curriculum = makeValidCurriculum();
  const source = curriculum.modules[0].levels[0].questions[0] as Extract<
    Question,
    { kind: "choice" }
  >;
  const question: Extract<Question, { kind: "multi" }> = {
    ...source,
    kind: "multi",
    answerIds: ["missing-option"],
  };
  curriculum.modules[0].levels[0].questions[0] = question;

  assert.ok(issueCodes(curriculum).includes("invalid-answer"));
});

test("rejects a non-finite numeric answer", () => {
  const curriculum = makeValidCurriculum();
  const question: Extract<Question, { kind: "numeric" }> = {
    ...curriculum.modules[0].levels[0].questions[0],
    kind: "numeric",
    answer: Number.NaN,
  };
  curriculum.modules[0].levels[0].questions[0] = question;

  assert.ok(issueCodes(curriculum).includes("invalid-answer"));
});

test("rejects a negative numeric tolerance", () => {
  const curriculum = makeValidCurriculum();
  const question: Extract<Question, { kind: "numeric" }> = {
    ...curriculum.modules[0].levels[0].questions[0],
    kind: "numeric",
    answer: 12,
    tolerance: -0.01,
  };
  curriculum.modules[0].levels[0].questions[0] = question;

  assert.ok(issueCodes(curriculum).includes("invalid-tolerance"));
});

test("rejects an impact line with a non-finite answer", () => {
  const curriculum = makeValidCurriculum();
  const question: Extract<Question, { kind: "impact" }> = {
    ...curriculum.modules[0].levels[0].questions[0],
    kind: "impact",
    lines: [{ id: "income", label: "Income statement", answer: Number.NaN }],
  };
  curriculum.modules[0].levels[0].questions[0] = question;

  assert.ok(issueCodes(curriculum).includes("invalid-answer"));
});

test("rejects a direction-mode impact answer outside negative one through one", () => {
  const curriculum = makeValidCurriculum();
  const question: Extract<Question, { kind: "impact" }> = {
    ...curriculum.modules[0].levels[0].questions[0],
    kind: "impact",
    mode: "direction",
    lines: [{ id: "income", label: "Income statement", answer: 2 }],
  };
  curriculum.modules[0].levels[0].questions[0] = question;

  assert.ok(issueCodes(curriculum).includes("invalid-answer"));
});

test("rejects a choice option missing a rebuttal", () => {
  const curriculum = makeValidCurriculum();
  const question = curriculum.modules[0].levels[0].questions[0] as Extract<Question, { kind: "choice" }>;
  delete question.options[1].rebuttal;

  assert.ok(issueCodes(curriculum).includes("missing-rebuttal"));
});

test("rejects difficulty that drops in either final question", () => {
  const curriculum = makeValidCurriculum();
  const questions = curriculum.modules[0].levels[0].questions;
  questions[0].difficulty = "advanced";
  questions[8].difficulty = "core";

  assert.ok(issueCodes(curriculum).includes("difficulty-regression"));
});

test("rejects duplicate normalized prompts", () => {
  const curriculum = makeValidCurriculum();
  curriculum.modules[0].levels[0].questions[1].prompt = "  question 0-0-0?  ";

  assert.ok(issueCodes(curriculum).includes("duplicate-prompt"));
});

test("normalizes prompts independently of runtime locale behavior", () => {
  const curriculum = makeValidCurriculum();
  curriculum.modules[0].levels[0].questions[1].prompt = "QUESTION 0-0-0?";
  const originalToLocaleLowerCase = String.prototype.toLocaleLowerCase;
  String.prototype.toLocaleLowerCase = function () {
    return this.toString();
  };

  try {
    assert.ok(issueCodes(curriculum).includes("duplicate-prompt"));
  } finally {
    String.prototype.toLocaleLowerCase = originalToLocaleLowerCase;
  }
});

test("rejects an empty module icon", () => {
  const curriculum = makeValidCurriculum();
  curriculum.modules[0].icon = " ";

  assert.ok(issueCodes(curriculum).includes("empty-content"));
});

test("rejects a module icon containing an em dash", () => {
  const curriculum = makeValidCurriculum();
  curriculum.modules[0].icon = String.fromCodePoint(0x2014);

  assert.ok(issueCodes(curriculum).includes("em-dash"));
});

test("rejects an em dash anywhere in user-visible question content", () => {
  const curriculum = makeValidCurriculum();
  curriculum.modules[0].levels[0].questions[0].prompt = `Revenue rises ${String.fromCodePoint(0x2014)} what follows?`;

  assert.ok(issueCodes(curriculum).includes("em-dash"));
});

test("throws a readable error when the curriculum has issues", () => {
  const curriculum = makeValidCurriculum();
  curriculum.modules.pop();

  assert.throws(() => assertValidCurriculum(curriculum), /module-count/);
});
