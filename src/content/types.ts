/**
 * Core content schema for Alpha.
 *
 * Hierarchy: Module -> Level -> Question. Every question is tagged with the
 * concepts it exercises, which is what the mastery model and the adaptive
 * recommender read from. Content is authored as typed TS so that mistakes in
 * the curriculum are compile errors rather than runtime surprises.
 */

export type ModuleId = "accounting" | "valuation" | "dcf" | "ma" | "lbo" | "restructuring";

/** A single testable idea. Mastery is tracked per concept, not per question. */
export interface Concept {
  id: string;
  moduleId: ModuleId;
  name: string;
  /** One-line description used in the weak-areas rail and practice sessions. */
  blurb: string;
}

/**
 * Difficulty ladder. `fundamentals` questions are recall-level, `interview`
 * questions are the kind that actually get asked in a superday.
 */
export type Difficulty = "fundamentals" | "core" | "advanced" | "interview";

export const DIFFICULTY_WEIGHT: Record<Difficulty, number> = {
  fundamentals: 1,
  core: 1.15,
  advanced: 1.35,
  interview: 1.6,
};

interface QuestionBase {
  id: string;
  /** Concepts this question exercises. First entry is the primary concept. */
  concepts: string[];
  difficulty: Difficulty;
  prompt: string;
  /** Optional framing shown above the prompt, e.g. a mini case setup. */
  context?: string;
  /** Shown after the answer is submitted, right or wrong. */
  explanation: string;
  /** Optional extra nudge shown if the student gets it wrong. */
  hint?: string;
}

export interface ChoiceOption {
  id: string;
  text: string;
  /** Shown when this specific wrong option is picked. Teaches the misconception. */
  rebuttal?: string;
}

/** Single correct answer out of 3-5 options. */
export interface ChoiceQuestion extends QuestionBase {
  kind: "choice";
  options: ChoiceOption[];
  answerId: string;
}

/** Select-all-that-apply. Partial credit is not given; all-or-nothing. */
export interface MultiQuestion extends QuestionBase {
  kind: "multi";
  options: ChoiceOption[];
  answerIds: string[];
}

/** Numeric entry with tolerance, for the "walk me through the math" questions. */
export interface NumericQuestion extends QuestionBase {
  kind: "numeric";
  answer: number;
  /** Absolute tolerance. Defaults to 0.01 when omitted. */
  tolerance?: number;
  unit?: string;
  /** Placeholder / format hint, e.g. "$ in millions". */
  format?: string;
}

/** Put the steps in the right order, used for process questions (DCF, LBO). */
export interface OrderQuestion extends QuestionBase {
  kind: "order";
  /** Authored in the CORRECT order; the session shuffles for display. */
  steps: { id: string; text: string }[];
}

/**
 * Multi-line grid question, the "what happens to the three statements" format.
 *
 * `mode` controls the input affordance:
 *  - `delta`     direction toggle plus a magnitude field (default)
 *  - `direction` direction toggle only; answers are -1 / 0 / 1
 *  - `value`     plain signed numeric entry per line
 */
export interface ImpactQuestion extends QuestionBase {
  kind: "impact";
  mode?: "delta" | "direction" | "value";
  /** e.g. "A company writes down $100 of inventory. Tax rate 25%." */
  lines: {
    id: string;
    label: string;
    /** Signed change. 0 means no change. */
    answer: number;
    /** Absolute tolerance for `value` mode. Defaults to 0.01. */
    tolerance?: number;
    /** Overrides the question unit when one line is a percentage or a multiple. */
    unit?: string;
  }[];
  unit?: string;
}

export interface ModelLine {
  id: string;
  label: string;
  response: "direction" | "delta" | "value";
  answer: number;
  tolerance?: number;
  unit?: string;
}

export interface ModelSection {
  id: string;
  title: string;
  note?: string;
  lines: ModelLine[];
}

/** Grouped workbook question for linked statements and transaction models. */
export interface ModelQuestion extends QuestionBase {
  kind: "model";
  unit?: string;
  sections: ModelSection[];
}

export type Question =
  | ChoiceQuestion
  | MultiQuestion
  | NumericQuestion
  | OrderQuestion
  | ImpactQuestion
  | ModelQuestion;

export type QuestionKind = Question["kind"];

export interface Level {
  id: string;
  moduleId: ModuleId;
  /** 1-indexed position within its module. Controls unlock order. */
  index: number;
  title: string;
  /** Shown on the level node tooltip and the pre-session screen. */
  summary: string;
  difficulty: Difficulty;
  questions: Question[];
}

export interface Module {
  id: ModuleId;
  name: string;
  /** Short tagline for the path header. */
  tagline: string;
  /** Why this matters in recruiting, shown on the module header. */
  description: string;
  /** Tailwind-friendly accent, used for the track color. */
  accent: string;
  icon: string;
  concepts: Concept[];
  levels: Level[];
}

export interface Curriculum {
  modules: Module[];
}
