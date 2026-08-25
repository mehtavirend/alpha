"use client";

import { useCallback, useMemo, useState } from "react";
import type { Question } from "@/content/types";
import { DIFFICULTY_WEIGHT } from "@/content/types";
import { emptyAnswer, grade, isAnswerComplete, type AnswerValue, type GradeResult } from "@/lib/grade";
import { useProgress, XP_PER_CORRECT } from "@/store/progress";

export type SessionPhase = "answering" | "feedback" | "done";

interface SessionInternal {
  queue: Question[];
  index: number;
  phase: SessionPhase;
  answer: AnswerValue;
  result?: GradeResult;
  /** questionId -> was it correct on the FIRST attempt. Drives accuracy and mastery. */
  outcomes: Record<string, boolean>;
  /** Questions already re-queued once, so a miss cannot loop forever. */
  retried: string[];
  combo: number;
  bestCombo: number;
  xpEarned: number;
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
  /** First-try accuracy over the unique questions answered so far. */
  accuracy: number;
  answeredCount: number;
  canSubmit: boolean;
  isRetry: boolean;
  setAnswer: (answer: AnswerValue) => void;
  submit: () => void;
  advance: () => void;
}

/**
 * Drives one run through a set of questions.
 *
 * Two rules make the loop feel like the mobile app: a missed question comes back
 * once at the end of the queue so the session ends on a success, and only the
 * FIRST attempt at a question counts toward accuracy and mastery — otherwise the
 * retry would quietly launder every mistake.
 */
export function useSession(questions: Question[], levelId: string): SessionApi {
  const recordAnswer = useProgress((s) => s.recordAnswer);

  const [state, setState] = useState<SessionInternal>(() => ({
    queue: questions,
    index: 0,
    phase: "answering",
    answer: emptyAnswer(questions[0]),
    outcomes: {},
    retried: [],
    combo: 0,
    bestCombo: 0,
    xpEarned: 0,
  }));

  const question = state.queue[Math.min(state.index, state.queue.length - 1)];

  const setAnswer = useCallback((answer: AnswerValue) => {
    setState((s) => (s.phase === "answering" ? { ...s, answer } : s));
  }, []);

  const submit = useCallback(() => {
    setState((s) => {
      if (s.phase !== "answering") return s;
      const current = s.queue[s.index];
      const result = grade(current, s.answer);
      const isFirstAttempt = !(current.id in s.outcomes);

      if (isFirstAttempt) {
        // Mastery is updated from first attempts only, outside of render.
        queueMicrotask(() => recordAnswer(current, levelId, result.correct));
      }

      const combo = result.correct ? s.combo + 1 : 0;
      const xpGain =
        result.correct && isFirstAttempt
          ? Math.round(XP_PER_CORRECT * DIFFICULTY_WEIGHT[current.difficulty])
          : 0;

      return {
        ...s,
        phase: "feedback",
        result,
        combo,
        bestCombo: Math.max(s.bestCombo, combo),
        xpEarned: s.xpEarned + xpGain,
        outcomes: isFirstAttempt
          ? { ...s.outcomes, [current.id]: result.correct }
          : s.outcomes,
      };
    });
  }, [levelId, recordAnswer]);

  const advance = useCallback(() => {
    setState((s) => {
      if (s.phase !== "feedback") return s;
      const current = s.queue[s.index];
      const missed = !s.result?.correct;
      const shouldRequeue = missed && !s.retried.includes(current.id);

      const queue = shouldRequeue ? [...s.queue, current] : s.queue;
      const retried = shouldRequeue ? [...s.retried, current.id] : s.retried;
      const index = s.index + 1;

      if (index >= queue.length) {
        return { ...s, queue, retried, index, phase: "done", result: undefined };
      }

      return {
        ...s,
        queue,
        retried,
        index,
        phase: "answering",
        result: undefined,
        answer: emptyAnswer(queue[index]),
      };
    });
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
    progress: state.queue.length === 0 ? 0 : state.index / state.queue.length,
    segment: Math.min(answeredCount, questions.length - 1),
    totalSegments: questions.length,
    combo: state.combo,
    bestCombo: state.bestCombo,
    xpEarned: state.xpEarned,
    accuracy,
    answeredCount,
    canSubmit,
    // True only for the requeued second pass — not the moment after submitting
    // a first attempt, which would otherwise remount the card mid-feedback.
    isRetry: question ? state.retried.includes(question.id) : false,
    setAnswer,
    submit,
    advance,
  };
}
