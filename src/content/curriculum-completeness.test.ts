import assert from "node:assert/strict";
import test from "node:test";
import { ALL_LEVELS, ALL_QUESTIONS, MODULES, curriculum } from ".";
import { validateCurriculum } from "./validate";

test("the production curriculum meets the six-module contract", () => {
  assert.deepEqual(
    MODULES.map((entry) => entry.id),
    ["accounting", "valuation", "dcf", "ma", "lbo", "restructuring"],
  );
  assert.equal(ALL_LEVELS.length, 60);
  assert.equal(ALL_QUESTIONS.length, 600);
  assert.deepEqual(validateCurriculum(curriculum), []);
});

test("every level becomes more applied and difficult toward the finish", () => {
  for (const level of ALL_LEVELS) {
    assert.equal(level.questions.length, 10, level.id);
    assert.ok(
      level.questions.slice(6).filter((question) => question.kind !== "choice").length >= 2,
      `${level.id} needs two applied questions in its final four`,
    );
    assert.ok(
      level.questions.slice(8).every((question) =>
        question.difficulty === "advanced" || question.difficulty === "interview"),
      `${level.id} must finish at advanced or interview difficulty`,
    );
  }
});

test("every module closes with four grouped model questions", () => {
  for (const entry of MODULES) {
    const finalLevel = entry.levels.at(-1);
    assert.ok(finalLevel, `${entry.id} needs a final level`);
    assert.ok(
      finalLevel.questions.filter((question) => question.kind === "model").length >= 4,
      `${entry.id} needs four grouped models in its final level`,
    );
  }
});

test("every explanation is substantive", () => {
  for (const question of ALL_QUESTIONS) {
    assert.ok(
      question.explanation.trim().length >= 80,
      `${question.id} needs a fuller explanation`,
    );
  }
});
