import assert from "node:assert/strict";
import test from "node:test";
import type { ModelQuestion } from "@/content/types";
import { emptyAnswer, grade, isAnswerComplete } from "./grade";
import { flattenModelLines, modelLineIdsAreUnique } from "./modelQuestion";

const question: ModelQuestion = {
  id: "acc-10-q10",
  kind: "model",
  concepts: ["acc-linkages"],
  difficulty: "interview",
  prompt: "Complete the three-statement effect.",
  explanation: "The statements reconcile through net income and cash.",
  sections: [
    {
      id: "is",
      title: "Income Statement",
      lines: [{ id: "ni", label: "Net income", response: "delta", answer: -12 }],
    },
    {
      id: "bs",
      title: "Balance Sheet",
      lines: [{ id: "cash", label: "Cash", response: "delta", answer: 8 }],
    },
  ],
};

test("model answers begin blank and require every line", () => {
  assert.deepEqual(emptyAnswer(question), { kind: "model", lines: { ni: null, cash: null } });
  assert.equal(isAnswerComplete(question, { kind: "model", lines: { ni: -12, cash: null } }), false);
  assert.equal(isAnswerComplete(question, { kind: "model", lines: { ni: -12, cash: 8 } }), true);
});

test("model grading reports correctness by line", () => {
  assert.deepEqual(grade(question, { kind: "model", lines: { ni: -12, cash: 7 } }), {
    correct: false,
    parts: { ni: true, cash: false },
  });
});

test("model helpers flatten sections and detect duplicate line ids", () => {
  assert.deepEqual(flattenModelLines(question).map((line) => line.id), ["ni", "cash"]);
  assert.equal(modelLineIdsAreUnique(question), true);
  const duplicate: ModelQuestion = {
    ...question,
    sections: question.sections.map((section) => ({
      ...section,
      lines: section.lines.map((line) => ({ ...line, id: "same" })),
    })),
  };
  assert.equal(modelLineIdsAreUnique(duplicate), false);
});
