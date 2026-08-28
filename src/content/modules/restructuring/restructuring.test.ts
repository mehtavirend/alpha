import assert from "node:assert/strict";
import test from "node:test";
import type { ModelQuestion, Question } from "../../types";
import { RESTRUCTURING_CONCEPTS } from "./concepts";
import { restructuring } from "./index";

const selectableCorrectIds = (question: Question): Set<string> => {
  if (question.kind === "choice") return new Set([question.answerId]);
  if (question.kind === "multi") return new Set(question.answerIds);
  return new Set();
};

test("restructuring ships the complete progressive interview curriculum", () => {
  assert.equal(restructuring.id, "restructuring");
  assert.equal(restructuring.concepts, RESTRUCTURING_CONCEPTS);
  assert.equal(restructuring.levels.length, 10);

  const conceptIds = new Set(RESTRUCTURING_CONCEPTS.map((concept) => concept.id));
  const questionIds = new Set<string>();

  restructuring.levels.forEach((level, levelOffset) => {
    const levelNumber = levelOffset + 1;
    assert.equal(level.id, `rx-${levelNumber}`);
    assert.equal(level.index, levelNumber);
    assert.equal(level.moduleId, "restructuring");
    assert.equal(level.questions.length, 10, `${level.id} must contain ten questions`);

    level.questions.forEach((question, questionOffset) => {
      const questionNumber = questionOffset + 1;
      assert.equal(question.id, `rx-${levelNumber}-q${questionNumber}`);
      assert.equal(questionIds.has(question.id), false, `${question.id} must be unique`);
      questionIds.add(question.id);
      assert.ok(question.explanation.trim().length >= 100, `${question.id} needs a substantive explanation`);
      assert.ok(question.concepts.length > 0, `${question.id} needs at least one concept`);
      question.concepts.forEach((conceptId) => {
        assert.ok(conceptIds.has(conceptId), `${question.id} uses unknown concept ${conceptId}`);
      });

      if (question.kind === "choice" || question.kind === "multi") {
        const correctIds = selectableCorrectIds(question);
        question.options.forEach((option) => {
          if (!correctIds.has(option.id)) {
            assert.ok(option.rebuttal?.trim(), `${question.id}/${option.id} needs a specific rebuttal`);
          }
        });
      }
    });

    const closingQuestions = level.questions.slice(6);
    assert.ok(
      closingQuestions.filter((question) => question.kind !== "choice").length >= 2,
      `${level.id} needs at least two non-choice questions among q7-q10`,
    );
    level.questions.slice(8).forEach((question) => {
      assert.ok(
        question.difficulty === "advanced" || question.difficulty === "interview",
        `${question.id} must be advanced or interview difficulty`,
      );
    });
  });

  assert.equal(questionIds.size, 100);
  assert.ok(
    restructuring.levels[9].questions.filter((question) => question.kind === "model").length >= 4,
    "level 10 needs at least four grouped model questions",
  );
});

test("restructuring copy and grouped models satisfy authoring rules", () => {
  const copy: string[] = [
    restructuring.name,
    restructuring.tagline,
    restructuring.description,
    ...restructuring.levels.flatMap((level) => [
      level.title,
      level.summary,
      ...level.questions.flatMap((question) => {
        const fields = [question.prompt, question.context ?? "", question.explanation, question.hint ?? ""];
        if (question.kind === "choice" || question.kind === "multi") {
          fields.push(...question.options.flatMap((option) => [option.text, option.rebuttal ?? ""]));
        }
        return fields;
      }),
    ]),
  ];

  assert.equal(
    copy.some((value) => value.includes(String.fromCodePoint(0x2014))),
    false,
    "copy must not contain em dashes",
  );
  assert.equal(copy.some((value) => /\bchapter\b|source guide/i.test(value)), false);

  restructuring.levels[9].questions
    .filter((question): question is ModelQuestion => question.kind === "model")
    .forEach((question) => {
      assert.ok(question.sections.length >= 2, `${question.id} must group multiple model sections`);
      const lineIds = question.sections.flatMap((section) => section.lines.map((line) => line.id));
      assert.equal(new Set(lineIds).size, lineIds.length, `${question.id} line ids must be unique`);
    });
});
