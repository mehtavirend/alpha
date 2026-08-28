import type { ModelLine, ModelQuestion } from "@/content/types";

export function flattenModelLines(question: ModelQuestion): ModelLine[] {
  return question.sections.flatMap((section) => section.lines);
}

export function modelLineIdsAreUnique(question: ModelQuestion): boolean {
  const ids = flattenModelLines(question).map((line) => line.id);
  return new Set(ids).size === ids.length;
}
