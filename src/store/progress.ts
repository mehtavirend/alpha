"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Difficulty, Question } from "@/content/types";
import { DIFFICULTY_WEIGHT } from "@/content/types";
import { ALL_CONCEPTS } from "@/content";
import { applyAnswer, blankMastery, type ConceptMastery } from "@/lib/mastery";

export interface LevelProgress {
  levelId: string;
  /** How many times the level has been finished end to end. */
  completions: number;
  /** Best first-try accuracy across all attempts, 0..1. */
  bestAccuracy: number;
  lastAccuracy: number;
  /** 0-3, derived from best accuracy. Drives the node crown on the path. */
  stars: number;
  lastPlayed: number;
}

export interface AnswerRecord {
  questionId: string;
  levelId: string;
  correct: boolean;
  at: number;
}

/** Keep the answer log bounded so localStorage never becomes a problem. */
const ANSWER_LOG_LIMIT = 500;

export const XP_PER_CORRECT = 10;
export const XP_LEVEL_BONUS = 25;
export const XP_PERFECT_BONUS = 20;

export function starsFor(accuracy: number): number {
  if (accuracy >= 0.999) return 3;
  if (accuracy >= 0.8) return 2;
  if (accuracy >= 0.6) return 1;
  return 0;
}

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
  hydrated: boolean;

  recordAnswer: (question: Question, levelId: string, correct: boolean) => void;
  completeLevel: (levelId: string, accuracy: number) => { xpEarned: number; stars: number };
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

      recordAnswer: (question, levelId, correct) => {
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
          answerLog: [
            ...state.answerLog,
            { questionId: question.id, levelId, correct, at: now },
          ].slice(-ANSWER_LOG_LIMIT),
          ...(streak ?? {}),
        });
      },

      completeLevel: (levelId, accuracy) => {
        const now = Date.now();
        const state = get();
        const prior = state.levels[levelId];
        const stars = starsFor(accuracy);
        const bestAccuracy = Math.max(prior?.bestAccuracy ?? 0, accuracy);

        // Completion bonuses are only paid the first time, so replaying a level
        // for practice cannot be farmed for XP.
        const firstCompletion = !prior || prior.completions === 0;
        const xpEarned =
          (firstCompletion ? XP_LEVEL_BONUS : 0) + (accuracy >= 0.999 ? XP_PERFECT_BONUS : 0);

        set({
          xp: state.xp + xpEarned,
          levels: {
            ...state.levels,
            [levelId]: {
              levelId,
              completions: (prior?.completions ?? 0) + 1,
              bestAccuracy,
              lastAccuracy: accuracy,
              stars: Math.max(prior?.stars ?? 0, stars),
              lastPlayed: now,
            },
          },
        });

        return { xpEarned, stars };
      },

      setDailyGoal: (dailyGoal) => set({ dailyGoal }),

      resetProgress: () => set({ ...initialState, mastery: initialMastery() }),
    }),
    {
      name: "alpha-progress-v1",
      storage: createJSONStorage(() => localStorage),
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
