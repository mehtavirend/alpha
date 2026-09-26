import type { AnswerValue, GradeResult } from "@/lib/grade";

export type PersistedSessionPhase = "answering" | "feedback";

/** A serializable snapshot of an unfinished one-pass session. */
export interface SessionDraft {
  questionIds: string[];
  index: number;
  phase: PersistedSessionPhase;
  answer: AnswerValue;
  result?: GradeResult;
  outcomes: Record<string, boolean>;
  /**
   * Archived per-question answers/results, for read-only review after
   * resume. Optional because a draft saved before this field existed won't
   * have it on disk; `sessionStateFromDraft` fills in a default.
   */
  answers?: Record<string, AnswerValue>;
  results?: Record<string, GradeResult>;
  combo: number;
  bestCombo: number;
  xpEarned: number;
  lastXpGain?: number;
  updatedAt: number;
}

export interface RestoredSessionState {
  index: number;
  phase: PersistedSessionPhase;
  answer: AnswerValue;
  result?: GradeResult;
  outcomes: Record<string, boolean>;
  answers: Record<string, AnswerValue>;
  results: Record<string, GradeResult>;
  combo: number;
  bestCombo: number;
  xpEarned: number;
  lastXpGain: number;
}

export function draftKey(levelId: string): string {
  return `level:${levelId}`;
}

/** Drafts are safe only while their exact deterministic queue still exists. */
export function isResumableDraft(
  draft: SessionDraft | undefined,
  questionIds: string[],
): draft is SessionDraft {
  if (!draft || draft.index < 0 || draft.index >= questionIds.length) return false;
  return (
    draft.questionIds.length === questionIds.length &&
    draft.questionIds.every((id, index) => id === questionIds[index])
  );
}

/** Restoring state is deliberately pure and never records an answer. */
export function sessionStateFromDraft(draft: SessionDraft): RestoredSessionState {
  return {
    index: draft.index,
    phase: draft.phase,
    answer: draft.answer,
    result: draft.result,
    outcomes: draft.outcomes,
    // Older saved drafts predate these fields; default them rather than
    // carrying `undefined` into state that now types them as required.
    answers: draft.answers ?? {},
    results: draft.results ?? {},
    combo: draft.combo,
    bestCombo: draft.bestCombo,
    xpEarned: draft.xpEarned,
    lastXpGain: draft.lastXpGain ?? 0,
  };
}
