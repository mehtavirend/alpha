import { DIFFICULTY_WEIGHT, type Difficulty } from "@/content/types";

/**
 * Per-concept mastery state.
 *
 * `strength` is an exponentially-weighted estimate of the probability the
 * student answers a question on this concept correctly. It is deliberately not
 * raw accuracy: recent answers matter more than old ones, and the difficulty of
 * the question shifts how far a single answer moves the estimate.
 */
export interface ConceptMastery {
  conceptId: string;
  strength: number;
  attempts: number;
  correct: number;
  /** Epoch ms of the most recent attempt. Drives forgetting decay. */
  lastSeen: number;
}

/** Starting estimate for a concept the student has never touched. */
export const INITIAL_STRENGTH = 0.3;

/** Days for the forgetting curve to pull an unpracticed concept most of the way to the floor. */
const DECAY_TIME_CONSTANT_DAYS = 30;

/** Decayed strength never falls below this — you do not forget everything. */
const DECAY_FLOOR = 0.4;

export function blankMastery(conceptId: string): ConceptMastery {
  return {
    conceptId,
    strength: INITIAL_STRENGTH,
    attempts: 0,
    correct: 0,
    lastSeen: 0,
  };
}

/**
 * How far a single answer pulls the estimate. Early answers are informative and
 * move it a lot; once there is history, each answer is a smaller correction.
 */
function learningRate(attempts: number): number {
  return Math.max(0.18, 0.45 / (1 + attempts * 0.18));
}

/**
 * The value a single answer argues for. Getting an interview-level question
 * right is strong evidence of mastery; missing a fundamentals question is
 * strong evidence against it.
 */
function targetFor(correct: boolean, difficulty: Difficulty): number {
  const w = DIFFICULTY_WEIGHT[difficulty]; // 1.0 (fundamentals) .. 1.6 (interview)
  const hardness = (w - 1) / 0.6; // 0 .. 1
  return correct ? 0.85 + 0.15 * hardness : 0.35 * hardness;
}

export function applyAnswer(
  mastery: ConceptMastery,
  correct: boolean,
  difficulty: Difficulty,
  now: number = Date.now(),
): ConceptMastery {
  const alpha = learningRate(mastery.attempts);
  const target = targetFor(correct, difficulty);
  const strength = mastery.strength + alpha * (target - mastery.strength);
  return {
    conceptId: mastery.conceptId,
    strength: Math.min(1, Math.max(0, strength)),
    attempts: mastery.attempts + 1,
    correct: mastery.correct + (correct ? 1 : 0),
    lastSeen: now,
  };
}

/**
 * Strength adjusted for time since last practice. Stored strength is never
 * mutated by decay — the decay is applied at read time so that a student who
 * comes back after a month sees honest numbers without their history being
 * rewritten.
 */
export function effectiveStrength(mastery: ConceptMastery, now: number = Date.now()): number {
  if (mastery.attempts === 0 || mastery.lastSeen === 0) return mastery.strength;
  if (mastery.strength <= DECAY_FLOOR) return mastery.strength;
  const days = (now - mastery.lastSeen) / 86_400_000;
  const retention = Math.exp(-days / DECAY_TIME_CONSTANT_DAYS);
  return DECAY_FLOOR + (mastery.strength - DECAY_FLOOR) * retention;
}

/**
 * How much to trust the strength estimate, 0..1. Two attempts is a guess; six
 * is a reasonable read. Used to fade mastery rings for thinly-sampled concepts.
 */
export function confidence(mastery: ConceptMastery): number {
  return 1 - Math.exp(-mastery.attempts / 3);
}

export type MasteryBand = "unseen" | "shaky" | "developing" | "solid" | "mastered";

export function band(mastery: ConceptMastery, now: number = Date.now()): MasteryBand {
  if (mastery.attempts === 0) return "unseen";
  const s = effectiveStrength(mastery, now);
  if (s < 0.45) return "shaky";
  if (s < 0.65) return "developing";
  if (s < 0.85) return "solid";
  return "mastered";
}

export const BAND_LABEL: Record<MasteryBand, string> = {
  unseen: "Not started",
  shaky: "Shaky",
  developing: "Developing",
  solid: "Solid",
  mastered: "Mastered",
};

export const BAND_COLOR: Record<MasteryBand, string> = {
  unseen: "#3f4652",
  shaky: "#f87171",
  developing: "#fbbf24",
  solid: "#4ade80",
  mastered: "#34d399",
};
