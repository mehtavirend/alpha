import type { LessonTerm } from "@/content/lessons";

export interface LessonTextToken {
  text: string;
  term?: LessonTerm;
}

/**
 * Mark only the first use of each term in one chapter. The seen set is local
 * to this pure transformation, so React renders never alter shared content.
 */
export function annotateFirstTerms(
  textBlocks: string[],
  terms: LessonTerm[],
): LessonTextToken[][] {
  const sorted = [...terms].sort((a, b) => b.term.length - a.term.length);
  if (!sorted.length) return textBlocks.map((text) => [{ text }]);
  // Whole words only. Without the boundaries, a short term such as EBIT splits
  // the middle out of EBITDA and the sentence comes apart around it.
  const pattern = new RegExp(
    `(?<![A-Za-z0-9])(${sorted.map((term) => escapeRegExp(term.term)).join("|")})(?![A-Za-z0-9])`,
    "gi",
  );
  const seen = new Set<string>();

  return textBlocks.map((text) =>
    text.split(pattern).filter(Boolean).map((part) => {
      const term = sorted.find((candidate) => candidate.term.toLowerCase() === part.toLowerCase());
      if (!term) return { text: part };
      const key = term.term.toLowerCase();
      if (seen.has(key)) return { text: part };
      seen.add(key);
      return { text: part, term };
    }),
  );
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
