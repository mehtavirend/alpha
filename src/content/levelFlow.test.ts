import assert from "node:assert/strict";
import test from "node:test";
import { MODULES } from "./index";
import { buildLevelLesson, conceptsForLevel } from "./lessons";
import { buildLevelFlow, flattenFlowQuestions, stepForQuestion } from "./levelFlow";

test("the flow never drops a concept the level already teaches", () => {
  for (const mod of MODULES) {
    for (const level of mod.levels) {
      const lesson = buildLevelLesson(level, mod);
      const flow = buildLevelFlow(level, mod, lesson);
      // extraSections don't carry a concept id (only the section itself), so
      // concepts are matched by name throughout this check.
      const taughtNames = new Set(conceptsForLevel(level, mod).map((concept) => concept.name));
      const coveredNames = new Set<string>(
        flow.flatMap((step) => {
          if (step.kind === "read") return [step.concept.name];
          if (step.kind === "interview-read") {
            return step.extraSections.map((section) => section.term.term);
          }
          return [];
        }),
      );
      assert.equal(coveredNames.size, taughtNames.size, level.id);
      for (const name of taughtNames) assert.ok(coveredNames.has(name), `${level.id}: ${name}`);
    }
  }
});

test("the flow's flattened questions are exactly the level's questions, reordered", () => {
  for (const mod of MODULES) {
    for (const level of mod.levels) {
      const lesson = buildLevelLesson(level, mod);
      const flow = buildLevelFlow(level, mod, lesson);
      const flattened = flattenFlowQuestions(flow);
      assert.deepEqual(
        [...flattened.map((q) => q.id)].sort(),
        [...level.questions.map((q) => q.id)].sort(),
        level.id,
      );
      assert.equal(flattened.length, level.questions.length, level.id);
    }
  }
});

test("the interview-quiz step is always the level's last two authored questions", () => {
  for (const mod of MODULES) {
    for (const level of mod.levels) {
      const lesson = buildLevelLesson(level, mod);
      const flow = buildLevelFlow(level, mod, lesson);
      const interviewQuiz = flow.find((step) => step.kind === "interview-quiz");
      assert.ok(interviewQuiz, level.id);
      if (interviewQuiz?.kind === "interview-quiz") {
        assert.deepEqual(
          interviewQuiz.questions.map((q) => q.id),
          level.questions.slice(-2).map((q) => q.id),
          level.id,
        );
      }
    }
  }
});

test("stepForQuestion finds the quiz step owning a given question", () => {
  const mod = MODULES[0];
  const level = mod.levels[0];
  const lesson = buildLevelLesson(level, mod);
  const flow = buildLevelFlow(level, mod, lesson);
  const someQuestion = level.questions[0];
  const step = stepForQuestion(flow, someQuestion.id);
  assert.ok(step);
  assert.ok(step?.kind === "quiz" || step?.kind === "interview-quiz");
});
