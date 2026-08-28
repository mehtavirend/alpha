import assert from "node:assert/strict";
import test from "node:test";

import type { Question } from "../../types";
import { dcf } from "./index";

function wrongOptions(question: Question) {
  if (question.kind === "choice") {
    return question.options.filter((option) => option.id !== question.answerId);
  }

  if (question.kind === "multi") {
    return question.options.filter((option) => !question.answerIds.includes(option.id));
  }

  return [];
}

test("DCF curriculum satisfies the ten-level interview-prep contract", () => {
  assert.equal(dcf.levels.length, 10);
  assert.deepEqual(
    dcf.levels.map((level) => level.index),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  );

  const conceptIds = new Set(dcf.concepts.map((concept) => concept.id));
  assert.equal(conceptIds.size, dcf.concepts.length);
  for (const concept of dcf.concepts) {
    assert.equal(concept.moduleId, "dcf");
    assert.match(concept.id, /^dcf-/);
    assert.ok(concept.name.trim().length >= 3);
    assert.ok(concept.blurb.trim().length >= 35);
  }

  const questionIds = new Set<string>();
  for (const level of dcf.levels) {
    assert.equal(level.id, `dcf-${level.index}`);
    assert.equal(level.moduleId, "dcf");
    assert.equal(level.questions.length, 10, `${level.id} must contain ten questions`);

    const closingQuestions = level.questions.slice(6, 10);
    assert.ok(
      closingQuestions.filter((question) => question.kind !== "choice").length >= 2,
      `${level.id} needs at least two non-choice questions among q7-q10`,
    );
    for (const question of level.questions.slice(8, 10)) {
      assert.ok(
        question.difficulty === "advanced" || question.difficulty === "interview",
        `${question.id} must be advanced or interview difficulty`,
      );
    }

    level.questions.forEach((question, questionIndex) => {
      assert.equal(question.id, `dcf-${level.index}-q${questionIndex + 1}`);
      assert.ok(!questionIds.has(question.id), `${question.id} must be unique`);
      questionIds.add(question.id);

      assert.ok(question.prompt.trim().length >= 25, `${question.id} needs a substantive prompt`);
      assert.ok(
        question.explanation.trim().length >= 120,
        `${question.id} needs a substantive explanation`,
      );
      assert.ok(question.concepts.length > 0, `${question.id} needs a concept`);
      for (const conceptId of question.concepts) {
        assert.ok(conceptIds.has(conceptId), `${question.id} references unknown ${conceptId}`);
      }

      for (const option of wrongOptions(question)) {
        assert.ok(
          option.rebuttal && option.rebuttal.trim().length >= 45,
          `${question.id} option ${option.id} needs a specific rebuttal`,
        );
      }
    });
  }

  assert.equal(questionIds.size, 100);
  assert.ok(
    dcf.levels[9].questions.filter((question) => question.kind === "model").length >= 4,
    "Level 10 needs at least four grouped model questions",
  );
  assert.ok(!JSON.stringify(dcf).includes("\u2014"), "DCF copy must not contain em dashes");
});
