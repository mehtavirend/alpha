import assert from "node:assert/strict";
import test from "node:test";
import type { Question } from "../../types";
import { ma } from "./index";

const finalQuestionDifficulties = new Set(["advanced", "interview"]);

function wordCount(value: string) {
  return value.trim().split(/\s+/).length;
}

test("M&A curriculum has ten progressive ten-question levels", () => {
  assert.equal(ma.levels.length, 10);

  for (const [levelOffset, level] of ma.levels.entries()) {
    const levelNumber = levelOffset + 1;
    assert.equal(level.id, `ma-${levelNumber}`);
    assert.equal(level.index, levelNumber);
    assert.equal(level.questions.length, 10, level.id);

    for (const [questionOffset, question] of level.questions.entries()) {
      assert.equal(question.id, `ma-${levelNumber}-q${questionOffset + 1}`);
    }
  }
});

test("each M&A level ends with varied, interview-weighted questions", () => {
  for (const level of ma.levels) {
    const finalFour = level.questions.slice(6);
    assert.ok(
      finalFour.filter((question) => question.kind !== "choice").length >= 2,
      `${level.id} needs at least two non-choice questions among q7-q10`,
    );
    assert.ok(finalQuestionDifficulties.has(level.questions[8].difficulty), `${level.id} q9 difficulty`);
    assert.ok(finalQuestionDifficulties.has(level.questions[9].difficulty), `${level.id} q10 difficulty`);
  }
});

test("level ten contains at least four grouped model questions", () => {
  assert.ok(ma.levels[9].questions.filter((question) => question.kind === "model").length >= 4);
});

test("M&A questions use local concepts and carry substantive teaching content", () => {
  const conceptIds = new Set(ma.concepts.map((concept) => concept.id));

  for (const level of ma.levels) {
    for (const question of level.questions) {
      assert.ok(question.concepts.length > 0, `${question.id} concepts`);
      assert.ok(question.concepts.every((conceptId) => conceptIds.has(conceptId)), `${question.id} concept locality`);
      assert.ok(wordCount(question.explanation) >= 24, `${question.id} explanation depth`);
      assert.equal(JSON.stringify(question).includes(String.fromCodePoint(0x2014)), false, `${question.id} em dash`);
    }
  }
});

test("every incorrect selectable M&A option has a specific rebuttal", () => {
  for (const level of ma.levels) {
    for (const question of level.questions) {
      if (question.kind !== "choice" && question.kind !== "multi") continue;
      const answerIds = new Set(
        question.kind === "choice" ? [question.answerId] : question.answerIds,
      );

      for (const option of question.options) {
        if (answerIds.has(option.id)) continue;
        assert.ok(option.rebuttal && wordCount(option.rebuttal) >= 8, `${question.id}:${option.id} rebuttal`);
      }
    }
  }
});

test("grouped model questions use unique line identifiers", () => {
  for (const question of ma.levels.flatMap((level) => level.questions)) {
    if (question.kind !== "model") continue;
    const lineIds = question.sections.flatMap((section) => section.lines.map((line) => line.id));
    assert.equal(new Set(lineIds).size, lineIds.length, question.id);
  }
});

void (null as Question | null);
