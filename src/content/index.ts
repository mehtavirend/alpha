import type { Concept, Curriculum, Level, Module, ModuleId, Question } from "./types";
import { accounting } from "./modules/accounting";
import { valuation } from "./modules/valuation";
import { dcf } from "./modules/dcf";
import { ma } from "./modules/ma";
import { lbo } from "./modules/lbo";
import { restructuring } from "./modules/restructuring";
import { LEVEL_HINTS } from "./hints";

/**
 * Module order defines the recommended path through the curriculum. Accounting
 * first because every later module leans on it, then valuation and its
 * derivatives, then the transaction modules. Restructuring sits last because it
 * reads a capital structure that has already stopped working.
 */
const AUTHORED_MODULES: Module[] = [accounting, valuation, dcf, ma, lbo, restructuring];

/**
 * Attach the closing hint for each level.
 *
 * Modules author questions in different styles, some as literals and some
 * through factory helpers, so the hint is applied here where every level looks
 * the same. An authored hint on the question always wins.
 */
function withClosingHints(modules: Module[]): Module[] {
  return modules.map((mod) => ({
    ...mod,
    levels: mod.levels.map((level) => {
      const hint = LEVEL_HINTS[level.id];
      if (!hint) return level;

      const lastIndex = level.questions.length - 1;
      return {
        ...level,
        questions: level.questions.map((question, index) =>
          index === lastIndex && !question.hint ? { ...question, hint } : question,
        ),
      };
    }),
  }));
}

export const MODULES: Module[] = withClosingHints(AUTHORED_MODULES);

export const curriculum: Curriculum = { modules: MODULES };

const moduleById = new Map<string, Module>(MODULES.map((m) => [m.id, m]));
const levelById = new Map<string, Level>();
const conceptById = new Map<string, Concept>();
const questionById = new Map<string, Question>();

for (const mod of MODULES) {
  for (const concept of mod.concepts) conceptById.set(concept.id, concept);
  for (const level of mod.levels) {
    levelById.set(level.id, level);
    for (const question of level.questions) questionById.set(question.id, question);
  }
}

export const ALL_LEVELS: Level[] = MODULES.flatMap((m) => m.levels);
export const ALL_CONCEPTS: Concept[] = MODULES.flatMap((m) => m.concepts);
export const ALL_QUESTIONS: Question[] = ALL_LEVELS.flatMap((l) => l.questions);

export function getModule(id: string): Module | undefined {
  return moduleById.get(id);
}

export function getLevel(id: string): Level | undefined {
  return levelById.get(id);
}

export function getConcept(id: string): Concept | undefined {
  return conceptById.get(id);
}

export function getQuestion(id: string): Question | undefined {
  return questionById.get(id);
}

/** Levels in a module, ordered by their unlock index. */
export function levelsOf(moduleId: ModuleId): Level[] {
  return (moduleById.get(moduleId)?.levels ?? []).slice().sort((a, b) => a.index - b.index);
}

/**
 * The level immediately after `levelId` in curriculum order, crossing module
 * boundaries. Returns undefined at the end of the curriculum.
 */
export function nextLevelAfter(levelId: string): Level | undefined {
  const idx = ALL_LEVELS.findIndex((l) => l.id === levelId);
  if (idx === -1) return undefined;
  return ALL_LEVELS[idx + 1];
}

/** Every level that touches a given concept, used to build practice sessions. */
export function levelsForConcept(conceptId: string): Level[] {
  return ALL_LEVELS.filter((level) =>
    level.questions.some((q) => q.concepts.includes(conceptId)),
  );
}

export function questionsForConcept(conceptId: string): Question[] {
  return ALL_QUESTIONS.filter((q) => q.concepts.includes(conceptId));
}

export const TOTAL_LEVELS = ALL_LEVELS.length;
export const TOTAL_QUESTIONS = ALL_QUESTIONS.length;

export * from "./types";
export * from "./validate";
