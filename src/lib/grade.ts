import type { Question } from "@/content/types";

/** The shape of a student's in-progress answer, discriminated by question kind. */
export type AnswerValue =
  | { kind: "choice"; optionId: string | null }
  | { kind: "multi"; optionIds: string[] }
  | { kind: "numeric"; value: number | null }
  | { kind: "order"; stepIds: string[] }
  | { kind: "impact"; lines: Record<string, number | null> }
  | { kind: "model"; lines: Record<string, number | null> };

export interface GradeResult {
  correct: boolean;
  /** Per-part correctness, used to highlight exactly what went wrong. */
  parts?: Record<string, boolean>;
}

const DEFAULT_TOLERANCE = 0.01;

function numberMatches(value: number | null, answer: number, tolerance?: number): boolean {
  if (value === null || Number.isNaN(value)) return false;
  return Math.abs(value - answer) <= (tolerance ?? DEFAULT_TOLERANCE);
}

/** Blank answer for a question, what the session starts each card with. */
export function emptyAnswer(question: Question): AnswerValue {
  switch (question.kind) {
    case "choice":
      return { kind: "choice", optionId: null };
    case "multi":
      return { kind: "multi", optionIds: [] };
    case "numeric":
      return { kind: "numeric", value: null };
    case "order":
      return { kind: "order", stepIds: [] };
    case "impact":
      return {
        kind: "impact",
        lines: Object.fromEntries(question.lines.map((l) => [l.id, null])),
      };
    case "model":
      return {
        kind: "model",
        lines: Object.fromEntries(
          question.sections.flatMap((section) => section.lines.map((line) => [line.id, null])),
        ),
      };
  }
}

/** Whether the student has supplied enough to submit. */
export function isAnswerComplete(question: Question, answer: AnswerValue): boolean {
  switch (question.kind) {
    case "choice":
      return answer.kind === "choice" && answer.optionId !== null;
    case "multi":
      return answer.kind === "multi" && answer.optionIds.length > 0;
    case "numeric":
      return answer.kind === "numeric" && answer.value !== null && !Number.isNaN(answer.value);
    case "order":
      return answer.kind === "order" && answer.stepIds.length === question.steps.length;
    case "impact":
      return (
        answer.kind === "impact" &&
        question.lines.every((l) => {
          const v = answer.lines[l.id];
          return v !== null && v !== undefined && !Number.isNaN(v);
        })
      );
    case "model":
      return (
        answer.kind === "model" &&
        question.sections.every((section) =>
          section.lines.every((line) => {
            const value = answer.lines[line.id];
            return value !== null && value !== undefined && Number.isFinite(value);
          }),
        )
      );
  }
}

export function grade(question: Question, answer: AnswerValue): GradeResult {
  switch (question.kind) {
    case "choice": {
      if (answer.kind !== "choice") return { correct: false };
      return { correct: answer.optionId === question.answerId };
    }
    case "multi": {
      if (answer.kind !== "multi") return { correct: false };
      const picked = new Set(answer.optionIds);
      const expected = new Set(question.answerIds);
      const parts: Record<string, boolean> = {};
      for (const option of question.options) {
        // A selection is "right" when picking it matches whether it belongs.
        parts[option.id] = picked.has(option.id) === expected.has(option.id);
      }
      const correct =
        picked.size === expected.size && [...picked].every((id) => expected.has(id));
      return { correct, parts };
    }
    case "numeric": {
      if (answer.kind !== "numeric") return { correct: false };
      return { correct: numberMatches(answer.value, question.answer, question.tolerance) };
    }
    case "order": {
      if (answer.kind !== "order") return { correct: false };
      const parts: Record<string, boolean> = {};
      question.steps.forEach((step, i) => {
        parts[step.id] = answer.stepIds[i] === step.id;
      });
      const correct = question.steps.every((step, i) => answer.stepIds[i] === step.id);
      return { correct, parts };
    }
    case "impact": {
      if (answer.kind !== "impact") return { correct: false };
      const parts: Record<string, boolean> = {};
      for (const line of question.lines) {
        parts[line.id] = numberMatches(answer.lines[line.id] ?? null, line.answer, line.tolerance);
      }
      return { correct: Object.values(parts).every(Boolean), parts };
    }
    case "model": {
      if (answer.kind !== "model") return { correct: false };
      const parts: Record<string, boolean> = {};
      for (const section of question.sections) {
        for (const line of section.lines) {
          parts[line.id] = numberMatches(answer.lines[line.id] ?? null, line.answer, line.tolerance);
        }
      }
      return { correct: Object.values(parts).every(Boolean), parts };
    }
  }
}

/** The rebuttal text for a wrong choice, when the author supplied one. */
export function rebuttalFor(question: Question, answer: AnswerValue): string | undefined {
  if (question.kind === "choice" && answer.kind === "choice") {
    return question.options.find((o) => o.id === answer.optionId)?.rebuttal;
  }
  if (question.kind === "multi" && answer.kind === "multi") {
    const wrongPick = question.options.find(
      (o) => answer.optionIds.includes(o.id) && !question.answerIds.includes(o.id),
    );
    return wrongPick?.rebuttal;
  }
  return undefined;
}
