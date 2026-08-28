import assert from "node:assert/strict";
import test from "node:test";
import type { Question } from "../../types";
import { validateCurriculum } from "../../validate";
import { lbo } from "./index";

const tailDifficulties = new Set(["advanced", "interview"]);

function wrongOptions(question: Question) {
  if (question.kind === "choice") {
    return question.options.filter((option) => option.id !== question.answerId);
  }
  if (question.kind === "multi") {
    return question.options.filter((option) => !question.answerIds.includes(option.id));
  }
  return [];
}

test("LBO curriculum has ten progressive ten-question levels", () => {
  assert.equal(lbo.levels.length, 10);
  lbo.levels.forEach((level, levelIndex) => {
    const expectedLevel = levelIndex + 1;
    assert.equal(level.index, expectedLevel);
    assert.equal(level.id, `lbo-${expectedLevel}`);
    assert.equal(level.questions.length, 10);
    level.questions.forEach((question, questionIndex) => {
      assert.equal(question.id, `lbo-${expectedLevel}-q${questionIndex + 1}`);
    });
  });
});

test("each level finishes with applied formats and senior interview difficulty", () => {
  for (const level of lbo.levels) {
    const finalFour = level.questions.slice(6, 10);
    assert.ok(
      finalFour.filter((question) => question.kind !== "choice").length >= 2,
      `${level.id} needs at least two non-choice questions from q7 through q10`,
    );
    for (const question of level.questions.slice(8, 10)) {
      assert.ok(
        tailDifficulties.has(question.difficulty),
        `${question.id} must be advanced or interview difficulty`,
      );
    }
  }
});

test("level ten contains at least four grouped model questions", () => {
  const finalLevel = lbo.levels[9];
  assert.ok(finalLevel);
  assert.equal(finalLevel.id, "lbo-10");
  assert.ok(finalLevel.questions.filter((question) => question.kind === "model").length >= 4);
});

test("all question concepts belong to the LBO module", () => {
  const conceptIds = new Set(lbo.concepts.map((concept) => concept.id));
  assert.equal(conceptIds.size, lbo.concepts.length);
  for (const concept of lbo.concepts) assert.equal(concept.moduleId, "lbo");
  for (const level of lbo.levels) {
    assert.equal(level.moduleId, "lbo");
    for (const question of level.questions) {
      assert.ok(question.concepts.length > 0, `${question.id} needs a concept`);
      for (const conceptId of question.concepts) {
        assert.ok(conceptIds.has(conceptId), `${question.id} uses unknown concept ${conceptId}`);
      }
    }
  }
});

test("wrong options teach the specific misconception", () => {
  for (const level of lbo.levels) {
    for (const question of level.questions) {
      for (const option of wrongOptions(question)) {
        assert.ok(
          option.rebuttal && option.rebuttal.trim().length >= 35,
          `${question.id}.${option.id} needs a specific rebuttal`,
        );
      }
    }
  }
});

test("every explanation is substantive and authored copy contains no em dash", () => {
  for (const level of lbo.levels) {
    for (const question of level.questions) {
      assert.ok(
        question.explanation.trim().length >= 100,
        `${question.id} needs a substantive explanation`,
      );
    }
  }
  assert.equal(JSON.stringify(lbo).includes("\u2014"), false);
});

test("the module satisfies shared curriculum validation", () => {
  assert.deepEqual(validateCurriculum({ modules: [lbo] }, { expectedModules: 1 }), []);
});
