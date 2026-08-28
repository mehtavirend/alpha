import assert from "node:assert/strict";
import test from "node:test";
import type { Difficulty, Question } from "../../types";
import { valuation } from "./index";

const difficultyRank: Record<Difficulty, number> = {
  fundamentals: 0,
  core: 1,
  advanced: 2,
  interview: 3,
};

const wordCount = (value: string) => value.trim().split(/\s+/).length;

function wrongOptions(question: Question) {
  if (question.kind === "choice") {
    return question.options.filter((option) => option.id !== question.answerId);
  }
  if (question.kind === "multi") {
    return question.options.filter((option) => !question.answerIds.includes(option.id));
  }
  return [];
}

test("valuation supplies ten ordered levels with ten original questions each", () => {
  assert.equal(valuation.levels.length, 10);

  const questionIds = new Set<string>();
  const prompts = new Set<string>();
  valuation.levels.forEach((level, levelIndex) => {
    assert.equal(level.index, levelIndex + 1);
    assert.equal(level.questions.length, 10, level.id);
    level.questions.forEach((question, questionIndex) => {
      assert.match(question.id, new RegExp(`^${level.id}-q${questionIndex + 1}$`));
      assert.equal(questionIds.has(question.id), false, question.id);
      questionIds.add(question.id);

      const normalizedPrompt = question.prompt.trim().toLowerCase();
      assert.equal(prompts.has(normalizedPrompt), false, question.prompt);
      prompts.add(normalizedPrompt);
    });
  });

  assert.equal(questionIds.size, 100);
});

test("valuation difficulty rises within each level and across the module", () => {
  valuation.levels.forEach((level, levelIndex) => {
    if (levelIndex > 0) {
      assert.ok(
        difficultyRank[level.difficulty] >= difficultyRank[valuation.levels[levelIndex - 1].difficulty],
        level.id,
      );
    }

    level.questions.forEach((question, questionIndex) => {
      if (questionIndex > 0) {
        assert.ok(
          difficultyRank[question.difficulty] >= difficultyRank[level.questions[questionIndex - 1].difficulty],
          question.id,
        );
      }
    });

    for (const question of level.questions.slice(8)) {
      assert.ok(
        question.difficulty === "advanced" || question.difficulty === "interview",
        question.id,
      );
    }
  });
});

test("every level finishes with applied formats and level ten has grouped models", () => {
  for (const level of valuation.levels) {
    const appliedCount = level.questions
      .slice(6)
      .filter((question) => question.kind !== "choice").length;
    assert.ok(appliedCount >= 2, level.id);
  }

  const groupedModels = valuation.levels[9].questions.filter(
    (question): question is Extract<Question, { kind: "model" }> => question.kind === "model",
  );
  assert.ok(groupedModels.length >= 4);
  for (const question of groupedModels) {
    assert.ok(question.sections.length >= 2, question.id);
    assert.ok(question.sections.every((section) => section.lines.length >= 2), question.id);
    const lineIds = question.sections.flatMap((section) => section.lines.map((line) => line.id));
    assert.equal(new Set(lineIds).size, lineIds.length, question.id);
  }
});

test("valuation feedback is substantive and every incorrect option has a specific rebuttal", () => {
  for (const level of valuation.levels) {
    for (const question of level.questions) {
      assert.ok(wordCount(question.explanation) >= 14, `${question.id} explanation`);
      assert.match(question.explanation, /[.!?]$/, `${question.id} explanation punctuation`);

      const rebuttals = wrongOptions(question).map((option) => option.rebuttal?.trim() ?? "");
      for (const rebuttal of rebuttals) {
        assert.ok(wordCount(rebuttal) >= 8, `${question.id} rebuttal: ${rebuttal}`);
        assert.match(rebuttal, /[.!?]$/, `${question.id} rebuttal punctuation`);
      }
      assert.equal(new Set(rebuttals).size, rebuttals.length, `${question.id} rebuttal uniqueness`);
    }
  }
});

test("valuation content references declared concepts and contains no em dashes", () => {
  const conceptIds = new Set(valuation.concepts.map((concept) => concept.id));
  for (const level of valuation.levels) {
    for (const question of level.questions) {
      assert.ok(question.concepts.length > 0, question.id);
      for (const conceptId of question.concepts) {
        assert.ok(conceptIds.has(conceptId), `${question.id}: ${conceptId}`);
      }
    }
  }

  assert.equal(JSON.stringify(valuation).includes(String.fromCodePoint(0x2014)), false);
});
