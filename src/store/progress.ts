"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Difficulty, Question } from "@/content/types";
import { DIFFICULTY_WEIGHT } from "@/content/types";
import { ALL_CONCEPTS } from "@/content";
import { applyAnswer, blankMastery, type ConceptMastery } from "@/lib/mastery";
import {
  completeLevelTransition,
  normalizeLevelProgress,
  type LevelProgress,
} from "@/lib/progressState";
import {
  applyReviewAnswer,
  migrateReviewQueue,
  type AnswerSource,
  type ReviewQueue,
} from "@/lib/reviewQueue";
import type { SessionDraft } from "@/lib/sessionDraft";

export type { LevelProgress } from "@/lib/progressState";
export { starsFor, XP_LEVEL_BONUS, XP_PERFECT_BONUS } from "@/lib/progressState";

export interface AnswerRecord {
  questionId: string;
  levelId: string;
  correct: boolean;
  at: number;
  source?: AnswerSource;
  sourceQuestionId?: string;
}

/** Keep the answer log bounded so localStorage never becomes a problem. */
const ANSWER_LOG_LIMIT = 500;

export const XP_PER_CORRECT = 10;

/**
 * XP is stored in points but shown in dollars, the unit the job keeps score in.
 * One point of XP is $10 of end-of-year bonus, so a correct fundamentals answer
 * banks $100 and a clean level run is worth a few hundred more.
 */
export const BONUS_PER_XP = 10;

function dayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

function daysBetween(a: string, b: string): number {
  const [ay, am, ad] = a.split("-").map(Number);
  const [by, bm, bd] = b.split("-").map(Number);
  return Math.round(
    (Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86_400_000,
  );
}

interface ProgressState {
  xp: number;
  streakDays: number;
  lastActiveDay: string | null;
  /** Day keys the student practiced on, newest last. Capped at a year. */
  activeDays: string[];
  dailyGoal: number;
  levels: Record<string, LevelProgress>;
  mastery: Record<string, ConceptMastery>;
  answerLog: AnswerRecord[];
  reviewQueue: ReviewQueue;
  sessionDrafts: Record<string, SessionDraft>;
  hydrated: boolean;

  recordAnswer: (
    question: Question,
    levelId: string,
    correct: boolean,
    source?: AnswerSource,
    sourceQuestionId?: string,
  ) => void;
  completeLevel: (levelId: string, accuracy: number) => { xpEarned: number; stars: number };
  saveSessionDraft: (key: string, draft: SessionDraft) => void;
  clearSessionDraft: (key: string) => void;
  setDailyGoal: (goal: number) => void;
  resetProgress: () => void;
}

const initialMastery = (): Record<string, ConceptMastery> =>
  Object.fromEntries(ALL_CONCEPTS.map((c) => [c.id, blankMastery(c.id)]));

const initialState = {
  xp: 0,
  streakDays: 0,
  lastActiveDay: null as string | null,
  activeDays: [] as string[],
  dailyGoal: 50,
  levels: {} as Record<string, LevelProgress>,
  mastery: initialMastery(),
  answerLog: [] as AnswerRecord[],
  reviewQueue: {} as ReviewQueue,
  sessionDrafts: {} as Record<string, SessionDraft>,
};

/** Advance the streak for activity at `now`, returning the streak fields. */
function touchStreak(state: {
  streakDays: number;
  lastActiveDay: string | null;
  activeDays: string[];
}, now: number) {
  const today = dayKey(now);
  if (state.lastActiveDay === today) return null;
  const gap = state.lastActiveDay ? daysBetween(state.lastActiveDay, today) : null;
  const streakDays = gap === 1 ? state.streakDays + 1 : 1;
  const activeDays = [...state.activeDays, today].slice(-365);
  return { streakDays, lastActiveDay: today, activeDays };
}

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => ({
      ...initialState,
      hydrated: false,

      recordAnswer: (question, levelId, correct, source = "level", sourceQuestionId = question.id) => {
        const now = Date.now();
        const state = get();

        const mastery = { ...state.mastery };
        for (const conceptId of question.concepts) {
          const current = mastery[conceptId] ?? blankMastery(conceptId);
          mastery[conceptId] = applyAnswer(current, correct, question.difficulty, now);
        }

        const xpGain = correct
          ? Math.round(XP_PER_CORRECT * DIFFICULTY_WEIGHT[question.difficulty as Difficulty])
          : 0;

        const streak = touchStreak(state, now);

        set({
          mastery,
          xp: state.xp + xpGain,
          reviewQueue: applyReviewAnswer(state.reviewQueue, {
            sourceQuestionId,
            servedQuestionId: question.id,
            levelId,
            conceptIds: question.concepts,
            correct,
            source,
            answeredAt: now,
          }),
          answerLog: [
            ...state.answerLog,
            { questionId: question.id, sourceQuestionId, levelId, correct, at: now, source },
          ].slice(-ANSWER_LOG_LIMIT),
          ...(streak ?? {}),
        });
      },

      completeLevel: (levelId, accuracy) => {
        const now = Date.now();
        const state = get();
        const transition = completeLevelTransition(state, levelId, accuracy, now);
        if (transition.levels !== state.levels) {
          set({ xp: transition.xp, levels: transition.levels });
        }
        return transition.result;
      },

      saveSessionDraft: (key, draft) =>
        set((state) => ({ sessionDrafts: { ...state.sessionDrafts, [key]: draft } })),

      clearSessionDraft: (key) =>
        set((state) => {
          if (!state.sessionDrafts[key]) return state;
          const sessionDrafts = { ...state.sessionDrafts };
          delete sessionDrafts[key];
          return { sessionDrafts };
        }),

      setDailyGoal: (dailyGoal) => set({ dailyGoal }),

      resetProgress: () => set({ ...initialState, mastery: initialMastery() }),
    }),
    {
      name: "alpha-progress-v2",
      version: 2,
      storage: createJSONStorage(() => localStorage),
      migrate: (persisted, version) => {
        const saved = persisted as Partial<ProgressState>;
        if (version < 2) {
          return {
            ...saved,
            reviewQueue: migrateReviewQueue(undefined, saved.answerLog ?? []),
            sessionDrafts: saved.sessionDrafts ?? {},
            levels: normalizeLevelProgress(saved.levels),
          } as ProgressState;
        }
        return persisted as ProgressState;
      },
      partialize: (state) => {
        // `hydrated` is a runtime-only flag; persisting it would make a reload
        // think it had already rehydrated.
        const { hydrated, ...rest } = state;
        void hydrated;
        return rest;
      },
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        // Backfill mastery entries for concepts added since the save was written.
        const mastery = { ...state.mastery };
        for (const concept of ALL_CONCEPTS) {
          if (!mastery[concept.id]) mastery[concept.id] = blankMastery(concept.id);
        }
        state.mastery = mastery;
        state.reviewQueue = migrateReviewQueue(state.reviewQueue, state.answerLog ?? []);
        state.sessionDrafts = state.sessionDrafts ?? {};
        state.levels = normalizeLevelProgress(state.levels);
        state.hydrated = true;
      },
    },
  ),
);

/** XP earned today, for the daily goal ring. */
export function xpToday(log: AnswerRecord[]): number {
  const today = dayKey(Date.now());
  return log
    .filter((r) => dayKey(r.at) === today && r.correct)
    .reduce((sum) => sum + XP_PER_CORRECT, 0);
}

export function answersToday(log: AnswerRecord[]): number {
  const today = dayKey(Date.now());
  return log.filter((r) => dayKey(r.at) === today).length;
}

export { dayKey };
