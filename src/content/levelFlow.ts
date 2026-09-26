import type { Concept, Level, Module, Question } from "./types";
import type { LessonConceptSection, LessonDiagram, LessonPage, LevelLesson } from "./lessons";
import { conceptsForLevel } from "./lessons";

/**
 * A level presented as a sequence of steps instead of two lesson pages
 * followed by one flat quiz: a concept's pre-read immediately followed by the
 * question(s) that test it, repeated per concept, then a distinct "Interview"
 * section of harder, non-multiple-choice-leaning questions at the end.
 *
 * The last two authored questions of every level are advanced/interview
 * difficulty by content-authoring contract (test-enforced), so they are used
 * as the Interview section's questions without inspecting difficulty here.
 */
export type LevelFlowStep =
  | {
      kind: "read";
      id: string;
      concept: Concept;
      section: LessonConceptSection;
      /** Only the level's first step carries this (opening level of a module). */
      diagram?: LessonDiagram;
    }
  | { kind: "quiz"; id: string; concept: Concept; questions: Question[] }
  | { kind: "interview-read"; id: "interview-read"; page: LessonPage; extraSections: LessonConceptSection[] }
  | { kind: "interview-quiz"; id: "interview-quiz"; questions: Question[] };

const INTERVIEW_TAIL_SIZE = 2;

/**
 * Every concept a core question touches (any position, not just primary)
 * gets a read step, in first-appearance order, so nothing already authored
 * ever stops rendering. A read step is followed by a quiz step only when a
 * core question is actually primary on that concept; otherwise the concept
 * is still taught, just without a quiz of its own right after it. Concepts
 * touched only by the interview-tail questions are appended to the
 * interview-read step instead of dropped.
 */
export function buildLevelFlow(level: Level, mod: Module, lesson: LevelLesson): LevelFlowStep[] {
  const fundamentalsPage = lesson.pages.find((page) => page.id === "fundamentals");
  const applicationsPage = lesson.pages.find((page) => page.id === "applications");
  const concepts = conceptsForLevel(level, mod);
  const sections = fundamentalsPage?.conceptSections ?? [];
  const sectionByConceptId = new Map(concepts.map((concept, index) => [concept.id, sections[index]]));

  const core = level.questions.slice(0, -INTERVIEW_TAIL_SIZE);
  const tail = level.questions.slice(-INTERVIEW_TAIL_SIZE);

  const orderedConceptIds: string[] = [];
  const seen = new Set<string>();
  for (const question of core) {
    for (const conceptId of question.concepts) {
      if (seen.has(conceptId) || !sectionByConceptId.has(conceptId)) continue;
      seen.add(conceptId);
      orderedConceptIds.push(conceptId);
    }
  }

  const steps: LevelFlowStep[] = [];
  for (const [index, conceptId] of orderedConceptIds.entries()) {
    const concept = concepts.find((c) => c.id === conceptId);
    const section = sectionByConceptId.get(conceptId);
    if (!concept || !section) continue;
    steps.push({
      kind: "read",
      id: `read:${conceptId}`,
      concept,
      section,
      diagram: index === 0 ? fundamentalsPage?.diagram : undefined,
    });

    const quizQuestions = core.filter((question) => question.concepts[0] === conceptId);
    if (quizQuestions.length > 0) {
      steps.push({ kind: "quiz", id: `quiz:${conceptId}`, concept, questions: quizQuestions });
    }
  }

  const extraSections = concepts
    .filter((concept) => !seen.has(concept.id))
    .map((concept) => sectionByConceptId.get(concept.id))
    .filter((section): section is LessonConceptSection => Boolean(section));

  if (applicationsPage) {
    steps.push({ kind: "interview-read", id: "interview-read", page: applicationsPage, extraSections });
  }
  steps.push({ kind: "interview-quiz", id: "interview-quiz", questions: tail });

  return steps;
}

/** The real question order fed to grading: concept-clustered, tail last. */
export function flattenFlowQuestions(flow: LevelFlowStep[]): Question[] {
  return flow.flatMap((step) =>
    step.kind === "quiz" || step.kind === "interview-quiz" ? step.questions : [],
  );
}

/** Which step a given question belongs to, for the review feature. */
export function stepForQuestion(
  flow: LevelFlowStep[],
  questionId: string,
): LevelFlowStep | undefined {
  return flow.find(
    (step) =>
      (step.kind === "quiz" || step.kind === "interview-quiz") &&
      step.questions.some((question) => question.id === questionId),
  );
}
