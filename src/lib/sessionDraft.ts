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
  combo: number;
  bestCombo: number;
  xpEarned: number;
  updatedAt: number;
}

export interface RestoredSessionState {
  index: number;
  phase: PersistedSessionPhase;
  answer: AnswerValue;
  result?: GradeResult;
  outcomes: Record<string, boolean>;
  combo: number;
  bestCombo: number;
  xpEarned: number;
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
    combo: draft.combo,
    bestCombo: draft.bestCombo,
    xpEarned: draft.xpEarned,
  };
}
