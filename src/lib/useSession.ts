"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Question } from "@/content/types";
import { DIFFICULTY_WEIGHT } from "@/content/types";
import { emptyAnswer, grade, isAnswerComplete, type AnswerValue, type GradeResult } from "@/lib/grade";
import { advanceOnePass } from "@/lib/sessionState";
import type { AnswerSource } from "@/lib/reviewQueue";
import { useProgress, XP_PER_CORRECT } from "@/store/progress";
import {
  isResumableDraft,
  sessionStateFromDraft,
  type SessionDraft,
} from "@/lib/sessionDraft";

export type SessionPhase = "answering" | "feedback" | "done";

interface SessionInternal {
  index: number;
  phase: SessionPhase;
  answer: AnswerValue;
  result?: GradeResult;
  /** questionId -> outcome from its single level or review attempt. */
  outcomes: Record<string, boolean>;
  /** questionId -> the answer submitted for it, archived for read-only review. */
  answers: Record<string, AnswerValue>;
  /** questionId -> the grade it received, archived for read-only review. */
  results: Record<string, GradeResult>;
  combo: number;
  bestCombo: number;
  xpEarned: number;
  /** XP just banked by the most recent submit, for the feedback sheet. */
  lastXpGain: number;
  /** questionId currently being reviewed read-only, independent of live progress. */
  reviewingId: string | null;
}

interface SessionPersistence {
  key: string;
  draft?: SessionDraft;
  ready: boolean;
}

export interface SessionApi {
  question: Question;
  phase: SessionPhase;
  answer: AnswerValue;
  result?: GradeResult;
  /** 0..1 through the queue, for the top progress bar. */
  progress: number;
  /** Index within the ORIGINAL question list, for the segmented bar. */
  segment: number;
  totalSegments: number;
  combo: number;
  bestCombo: number;
  xpEarned: number;
  /** XP just banked by the most recent submit, for the feedback sheet. */
  lastXpGain: number;
  /** First-try accuracy over the unique questions answered so far. */
  accuracy: number;
  answeredCount: number;
  canSubmit: boolean;
  /** Outcome per question id, for the session roster and permanent score. */
  outcomes: Record<string, boolean>;
  /** Archived answers/results per question id, for read-only review. */
  answers: Record<string, AnswerValue>;
  results: Record<string, GradeResult>;
  /** questionId currently being reviewed read-only, or null when not reviewing. */
  reviewingId: string | null;
  setAnswer: (answer: AnswerValue) => void;
  submit: () => void;
  advance: () => void;
  reviewQuestion: (questionId: string) => void;
  exitReview: () => void;
}

/**
 * Drives one run through a set of questions.
 *
 * Every supplied question appears once. Misses become persistent weakness work
 * through the progress store instead of being requeued inside the level.
 */
export function useSession(
  questions: Question[],
  levelId: string,
  source: AnswerSource = "level",
  sourceQuestionIds: Record<string, string> = {},
  persistence?: SessionPersistence,
): SessionApi {
  const recordAnswer = useProgress((s) => s.recordAnswer);
  const saveSessionDraft = useProgress((s) => s.saveSessionDraft);
  const clearSessionDraft = useProgress((s) => s.clearSessionDraft);
  const restored = useRef(false);
  const skipNextPersist = useRef(false);
  const cleared = useRef(false);

  const [state, setState] = useState<SessionInternal>(() => ({
    index: 0,
    phase: "answering",
    answer: emptyAnswer(questions[0]),
    outcomes: {},
    answers: {},
    results: {},
    combo: 0,
    bestCombo: 0,
    xpEarned: 0,
    lastXpGain: 0,
    reviewingId: null,
  }));

  const question = questions[Math.min(state.index, questions.length - 1)];

  useEffect(() => {
    if (!persistence?.ready || restored.current) return;
    restored.current = true;
    if (!isResumableDraft(persistence.draft, questions.map((item) => item.id))) return;
    skipNextPersist.current = true;
    setState({ ...sessionStateFromDraft(persistence.draft), reviewingId: null });
  }, [persistence?.draft, persistence?.ready, questions]);

  useEffect(() => {
    if (!persistence?.ready || !restored.current) return;
    if (skipNextPersist.current) {
      skipNextPersist.current = false;
      return;
    }
    const phase = state.phase;
    if (phase === "done") {
      if (!cleared.current) {
        cleared.current = true;
        clearSessionDraft(persistence.key);
      }
      return;
    }
    saveSessionDraft(persistence.key, {
      questionIds: questions.map((item) => item.id),
      index: state.index,
      phase,
      answer: state.answer,
      result: state.result,
      outcomes: state.outcomes,
      answers: state.answers,
      results: state.results,
      combo: state.combo,
      bestCombo: state.bestCombo,
      xpEarned: state.xpEarned,
      lastXpGain: state.lastXpGain,
      updatedAt: Date.now(),
    });
  }, [clearSessionDraft, persistence?.key, persistence?.ready, questions, saveSessionDraft, state]);

  const setAnswer = useCallback((answer: AnswerValue) => {
    setState((s) => (s.phase === "answering" ? { ...s, answer } : s));
  }, []);

  const submit = useCallback(() => {
    setState((s) => {
      if (s.phase !== "answering") return s;
      const current = questions[s.index];
      const result = grade(current, s.answer);
      queueMicrotask(() =>
        recordAnswer(current, levelId, result.correct, source, sourceQuestionIds[current.id] ?? current.id),
      );

      const combo = result.correct ? s.combo + 1 : 0;
      const xpGain =
        result.correct
          ? Math.round(XP_PER_CORRECT * DIFFICULTY_WEIGHT[current.difficulty])
          : 0;

      return {
        ...s,
        phase: "feedback",
        result,
        combo,
        bestCombo: Math.max(s.bestCombo, combo),
        xpEarned: s.xpEarned + xpGain,
        lastXpGain: xpGain,
        outcomes: { ...s.outcomes, [current.id]: result.correct },
        answers: { ...s.answers, [current.id]: s.answer },
        results: { ...s.results, [current.id]: result },
      };
    });
  }, [levelId, questions, recordAnswer, source, sourceQuestionIds]);

  const advance = useCallback(() => {
    setState((s) => {
      if (s.phase !== "feedback") return s;
      const next = advanceOnePass(s.index, questions.length);
      if (next.done) {
        return { ...s, index: next.index, phase: "done", result: undefined };
      }

      return {
        ...s,
        index: next.index,
        phase: "answering",
        result: undefined,
        answer: emptyAnswer(questions[next.index]),
      };
    });
  }, [questions]);

  /**
   * Reviewing is purely "what's currently displayed" — it never touches
   * index/phase/outcomes/combo/xpEarned, so it can't interfere with live
   * grading or the one-pass rule.
   */
  const reviewQuestion = useCallback((questionId: string) => {
    setState((s) => (s.outcomes[questionId] !== undefined || questions[s.index]?.id === questionId
      ? { ...s, reviewingId: questionId }
      : s));
  }, [questions]);

  const exitReview = useCallback(() => {
    setState((s) => (s.reviewingId === null ? s : { ...s, reviewingId: null }));
  }, []);

  const answeredCount = Object.keys(state.outcomes).length;
  const correctCount = Object.values(state.outcomes).filter(Boolean).length;

  const accuracy = answeredCount === 0 ? 0 : correctCount / answeredCount;
  const canSubmit = useMemo(
    () => state.phase === "answering" && isAnswerComplete(question, state.answer),
    [question, state.answer, state.phase],
  );

  return {
    question,
    phase: state.phase,
    answer: state.answer,
    result: state.result,
    progress: questions.length === 0 ? 0 : state.index / questions.length,
    segment: Math.min(answeredCount, questions.length - 1),
    totalSegments: questions.length,
    combo: state.combo,
    bestCombo: state.bestCombo,
    xpEarned: state.xpEarned,
    lastXpGain: state.lastXpGain,
    accuracy,
    answeredCount,
    canSubmit,
    outcomes: state.outcomes,
    answers: state.answers,
    results: state.results,
    reviewingId: state.reviewingId,
    setAnswer,
    submit,
    advance,
    reviewQuestion,
    exitReview,
  };
}
