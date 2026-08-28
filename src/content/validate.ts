import type { Curriculum, Difficulty, Question } from "./types";

export interface CurriculumIssue {
  code:
    | "module-count"
    | "level-count"
    | "question-count"
    | "duplicate-id"
    | "missing-concept"
    | "empty-content"
    | "invalid-answer"
    | "missing-rebuttal"
    | "invalid-tolerance"
    | "difficulty-regression"
    | "duplicate-prompt"
    | "em-dash";
  path: string;
  message: string;
}

export interface ValidateCurriculumOptions {
  expectedModules?: number;
}

const DEFAULT_EXPECTED_MODULES = 6;
const EM_DASH = String.fromCodePoint(0x2014);
const DIFFICULTY_RANK: Record<Difficulty, number> = {
  fundamentals: 0,
  core: 1,
  advanced: 2,
  interview: 3,
};

type IssueCode = CurriculumIssue["code"];

function addIssue(
  issues: CurriculumIssue[],
  code: IssueCode,
  path: string,
  message: string,
) {
  issues.push({ code, path, message });
}

function validateText(
  value: string | undefined,
  path: string,
  issues: CurriculumIssue[],
  required = true,
) {
  if (value === undefined && !required) return;

  if (!value?.trim()) {
    addIssue(issues, "empty-content", path, "User-visible content must not be empty.");
    return;
  }

  if (value.includes(EM_DASH)) {
    addIssue(issues, "em-dash", path, "User-visible content must not contain an em dash.");
  }
}

function normalizePrompt(prompt: string) {
  return prompt.trim().toLowerCase().replace(/\s+/g, " ");
}

function trackId(
  seen: Map<string, string>,
  id: string,
  path: string,
  issues: CurriculumIssue[],
) {
  const firstPath = seen.get(id);
  if (firstPath) {
    addIssue(issues, "duplicate-id", path, `Identifier "${id}" first appears at ${firstPath}.`);
    return;
  }
  seen.set(id, path);
}

function validateQuestion(
  question: Question,
  path: string,
  knownConceptIds: Set<string>,
  seenQuestionIds: Map<string, string>,
  seenPrompts: Map<string, string>,
  issues: CurriculumIssue[],
) {
  trackId(seenQuestionIds, question.id, `${path}.id`, issues);
  validateText(question.prompt, `${path}.prompt`, issues);
  validateText(question.context, `${path}.context`, issues, false);
  validateText(question.explanation, `${path}.explanation`, issues);
  validateText(question.hint, `${path}.hint`, issues, false);

  if (question.concepts.length === 0) {
    addIssue(issues, "missing-concept", `${path}.concepts`, "Questions must reference a concept.");
  }
  question.concepts.forEach((conceptId, conceptIndex) => {
    if (!knownConceptIds.has(conceptId)) {
      addIssue(
        issues,
        "missing-concept",
        `${path}.concepts[${conceptIndex}]`,
        `Unknown concept "${conceptId}".`,
      );
    }
  });

  const normalizedPrompt = normalizePrompt(question.prompt);
  if (normalizedPrompt) {
    const firstPath = seenPrompts.get(normalizedPrompt);
    if (firstPath) {
      addIssue(issues, "duplicate-prompt", `${path}.prompt`, `Prompt first appears at ${firstPath}.`);
    } else {
      seenPrompts.set(normalizedPrompt, `${path}.prompt`);
    }
  }

  switch (question.kind) {
    case "choice": {
      const seenOptionIds = new Map<string, string>();
      question.options.forEach((option, optionIndex) => {
        const optionPath = `${path}.options[${optionIndex}]`;
        trackId(seenOptionIds, option.id, `${optionPath}.id`, issues);
        validateText(option.text, `${optionPath}.text`, issues);
        validateText(option.rebuttal, `${optionPath}.rebuttal`, issues, false);
      });

      const answerMatches = question.options.filter((option) => option.id === question.answerId);
      if (answerMatches.length !== 1) {
        addIssue(issues, "invalid-answer", `${path}.answerId`, "Choice answers must reference exactly one option.");
      }

      question.options.forEach((option, optionIndex) => {
        if (option.id !== question.answerId && !option.rebuttal?.trim()) {
          addIssue(
            issues,
            "missing-rebuttal",
            `${path}.options[${optionIndex}].rebuttal`,
            "Incorrect choice options must include a rebuttal.",
          );
        }
      });
      break;
    }
    case "multi": {
      const seenOptionIds = new Map<string, string>();
      question.options.forEach((option, optionIndex) => {
        const optionPath = `${path}.options[${optionIndex}]`;
        trackId(seenOptionIds, option.id, `${optionPath}.id`, issues);
        validateText(option.text, `${optionPath}.text`, issues);
        validateText(option.rebuttal, `${optionPath}.rebuttal`, issues, false);
      });

      const answerIdsAreUnique = new Set(question.answerIds).size === question.answerIds.length;
      const everyAnswerMatchesOneOption = question.answerIds.every(
        (answerId) => question.options.filter((option) => option.id === answerId).length === 1,
      );
      if (question.answerIds.length === 0 || !answerIdsAreUnique || !everyAnswerMatchesOneOption) {
        addIssue(issues, "invalid-answer", `${path}.answerIds`, "Multi-select answers must reference unique options.");
      }
      break;
    }
    case "numeric": {
      if (!Number.isFinite(question.answer)) {
        addIssue(issues, "invalid-answer", `${path}.answer`, "Numeric answers must be finite.");
      }
      if (question.tolerance !== undefined && (!Number.isFinite(question.tolerance) || question.tolerance < 0)) {
        addIssue(issues, "invalid-tolerance", `${path}.tolerance`, "Numeric tolerances must be finite and non-negative.");
      }
      validateText(question.unit, `${path}.unit`, issues, false);
      validateText(question.format, `${path}.format`, issues, false);
      break;
    }
    case "order": {
      if (question.steps.length === 0) {
        addIssue(issues, "invalid-answer", `${path}.steps`, "Order questions must include steps.");
      }
      const seenStepIds = new Map<string, string>();
      question.steps.forEach((step, stepIndex) => {
        const stepPath = `${path}.steps[${stepIndex}]`;
        trackId(seenStepIds, step.id, `${stepPath}.id`, issues);
        validateText(step.text, `${stepPath}.text`, issues);
      });
      break;
    }
    case "impact": {
      if (question.lines.length === 0) {
        addIssue(issues, "invalid-answer", `${path}.lines`, "Impact questions must include lines.");
      }
      const seenLineIds = new Map<string, string>();
      question.lines.forEach((line, lineIndex) => {
        const linePath = `${path}.lines[${lineIndex}]`;
        trackId(seenLineIds, line.id, `${linePath}.id`, issues);
        validateText(line.label, `${linePath}.label`, issues);
        const validDirectionAnswer = question.mode !== "direction" || [-1, 0, 1].includes(line.answer);
        if (!Number.isFinite(line.answer) || !validDirectionAnswer) {
          addIssue(
            issues,
            "invalid-answer",
            `${linePath}.answer`,
            "Impact answers must be finite. Direction-mode answers must be negative one, zero, or one.",
          );
        }
        if (line.tolerance !== undefined && (!Number.isFinite(line.tolerance) || line.tolerance < 0)) {
          addIssue(
            issues,
            "invalid-tolerance",
            `${linePath}.tolerance`,
            "Impact tolerances must be finite and non-negative.",
          );
        }
      });
      validateText(question.unit, `${path}.unit`, issues, false);
      break;
    }
    case "model": {
      if (question.sections.length === 0) {
        addIssue(issues, "invalid-answer", `${path}.sections`, "Model questions must include sections.");
      }
      const seenSectionIds = new Map<string, string>();
      const seenLineIds = new Map<string, string>();
      question.sections.forEach((section, sectionIndex) => {
        const sectionPath = `${path}.sections[${sectionIndex}]`;
        trackId(seenSectionIds, section.id, `${sectionPath}.id`, issues);
        validateText(section.title, `${sectionPath}.title`, issues);
        validateText(section.note, `${sectionPath}.note`, issues, false);
        if (section.lines.length === 0) {
          addIssue(issues, "invalid-answer", `${sectionPath}.lines`, "Model sections must include lines.");
        }
        section.lines.forEach((line, lineIndex) => {
          const linePath = `${sectionPath}.lines[${lineIndex}]`;
          trackId(seenLineIds, line.id, `${linePath}.id`, issues);
          validateText(line.label, `${linePath}.label`, issues);
          validateText(line.unit, `${linePath}.unit`, issues, false);
          const validDirection = line.response !== "direction" || [-1, 0, 1].includes(line.answer);
          if (!Number.isFinite(line.answer) || !validDirection) {
            addIssue(
              issues,
              "invalid-answer",
              `${linePath}.answer`,
              "Model answers must be finite. Direction responses must be negative one, zero, or one.",
            );
          }
          if (line.tolerance !== undefined && (!Number.isFinite(line.tolerance) || line.tolerance < 0)) {
            addIssue(
              issues,
              "invalid-tolerance",
              `${linePath}.tolerance`,
              "Model tolerances must be finite and non-negative.",
            );
          }
        });
      });
      validateText(question.unit, `${path}.unit`, issues, false);
      break;
    }
  }
}

/**
 * Audits authored curriculum without importing it into production code. During
 * staged authoring, modules are replaced one at a time and are intentionally
 * incomplete until the dedicated full-curriculum test runs this validator.
 */
export function validateCurriculum(
  curriculum: Curriculum,
  options: ValidateCurriculumOptions = {},
): CurriculumIssue[] {
  const issues: CurriculumIssue[] = [];
  const expectedModules = options.expectedModules ?? DEFAULT_EXPECTED_MODULES;
  const seenModuleIds = new Map<string, string>();
  const seenConceptIds = new Map<string, string>();
  const seenLevelIds = new Map<string, string>();
  const seenQuestionIds = new Map<string, string>();
  const seenPrompts = new Map<string, string>();
  const knownConceptIds = new Set(curriculum.modules.flatMap((module) => module.concepts.map((concept) => concept.id)));

  if (curriculum.modules.length !== expectedModules) {
    addIssue(
      issues,
      "module-count",
      "modules",
      `Expected ${expectedModules} modules but found ${curriculum.modules.length}.`,
    );
  }

  curriculum.modules.forEach((module, moduleIndex) => {
    const modulePath = `modules[${moduleIndex}]`;
    trackId(seenModuleIds, module.id, `${modulePath}.id`, issues);
    validateText(module.name, `${modulePath}.name`, issues);
    validateText(module.tagline, `${modulePath}.tagline`, issues);
    validateText(module.description, `${modulePath}.description`, issues);
    validateText(module.icon, `${modulePath}.icon`, issues);

    module.concepts.forEach((concept, conceptIndex) => {
      const conceptPath = `${modulePath}.concepts[${conceptIndex}]`;
      trackId(seenConceptIds, concept.id, `${conceptPath}.id`, issues);
      validateText(concept.name, `${conceptPath}.name`, issues);
      validateText(concept.blurb, `${conceptPath}.blurb`, issues);
    });

    if (module.levels.length !== 10) {
      addIssue(
        issues,
        "level-count",
        `${modulePath}.levels`,
        `Expected 10 levels but found ${module.levels.length}.`,
      );
    }

    module.levels.forEach((level, levelIndex) => {
      const levelPath = `${modulePath}.levels[${levelIndex}]`;
      trackId(seenLevelIds, level.id, `${levelPath}.id`, issues);
      validateText(level.title, `${levelPath}.title`, issues);
      validateText(level.summary, `${levelPath}.summary`, issues);

      if (level.questions.length !== 10) {
        addIssue(
          issues,
          "question-count",
          `${levelPath}.questions`,
          `Expected 10 questions but found ${level.questions.length}.`,
        );
      }

      level.questions.forEach((question, questionIndex) => {
        validateQuestion(
          question,
          `${levelPath}.questions[${questionIndex}]`,
          knownConceptIds,
          seenQuestionIds,
          seenPrompts,
          issues,
        );
      });

      const firstDifficultyRank = level.questions[0] && DIFFICULTY_RANK[level.questions[0].difficulty];
      if (firstDifficultyRank !== undefined) {
        level.questions.slice(-2).forEach((question, offset) => {
          if (DIFFICULTY_RANK[question.difficulty] < firstDifficultyRank) {
            addIssue(
              issues,
              "difficulty-regression",
              `${levelPath}.questions[${level.questions.length - 2 + offset}].difficulty`,
              "The final two questions cannot be easier than the first question.",
            );
          }
        });
      }
    });
  });

  return issues;
}

export function assertValidCurriculum(
  curriculum: Curriculum,
  options: ValidateCurriculumOptions = {},
): void {
  const issues = validateCurriculum(curriculum, options);
  if (issues.length > 0) {
    const details = issues.map((issue) => `${issue.code} at ${issue.path}: ${issue.message}`).join("\n");
    throw new Error(`Curriculum validation failed:\n${details}`);
  }
}
