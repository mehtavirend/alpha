export interface SessionConceptResult {
  conceptId: string;
  attempted: number;
  correct: number;
}

/**
 * Summarise only first-attempt outcomes from the session that just ended.
 * Mastery counters are lifetime values and must never be presented as the
 * question count for one level.
 */
export function conceptResultsForSession(
  questions: ReadonlyArray<{ id: string; concepts: readonly string[] }>,
  outcomes: Readonly<Record<string, boolean>>,
): SessionConceptResult[] {
  const results = new Map<string, SessionConceptResult>();

  for (const question of questions) {
    const correct = outcomes[question.id];
    if (correct === undefined) continue;

    for (const conceptId of new Set(question.concepts)) {
      const result = results.get(conceptId) ?? {
        conceptId,
        attempted: 0,
        correct: 0,
      };
      result.attempted += 1;
      if (correct) result.correct += 1;
      results.set(conceptId, result);
    }
  }

  return [...results.values()];
}
