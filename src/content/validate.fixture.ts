import type { Curriculum, Module, Question } from "./types";

const moduleId = (index: number) => `module-${index}` as Module["id"];

function makeQuestion(moduleIndex: number, levelIndex: number, questionIndex: number): Question {
  const id = `question-${moduleIndex}-${levelIndex}-${questionIndex}`;
  const conceptId = `concept-${moduleIndex}-0`;

  return {
    id,
    kind: "choice",
    concepts: [conceptId],
    difficulty: "core",
    prompt: `Question ${moduleIndex}-${levelIndex}-${questionIndex}?`,
    context: "Use the supplied assumptions.",
    explanation: "The answer follows from the stated assumptions.",
    hint: "Start with the primary driver.",
    options: [
      { id: `${id}-correct`, text: "Correct answer" },
      { id: `${id}-wrong-a`, text: "Wrong answer A", rebuttal: "This ignores the primary driver." },
      { id: `${id}-wrong-b`, text: "Wrong answer B", rebuttal: "This reverses the relationship." },
    ],
    answerId: `${id}-correct`,
  };
}

function makeModule(moduleIndex: number): Module {
  const id = moduleId(moduleIndex);

  return {
    id,
    name: `Module ${moduleIndex}`,
    tagline: `Tagline ${moduleIndex}`,
    description: `Description ${moduleIndex}`,
    accent: "#123456",
    icon: "M",
    concepts: Array.from({ length: 10 }, (_, conceptIndex) => ({
      id: `concept-${moduleIndex}-${conceptIndex}`,
      moduleId: id,
      name: `Concept ${moduleIndex}-${conceptIndex}`,
      blurb: `Concept blurb ${moduleIndex}-${conceptIndex}`,
    })),
    levels: Array.from({ length: 10 }, (_, levelIndex) => ({
      id: `level-${moduleIndex}-${levelIndex}`,
      moduleId: id,
      index: levelIndex + 1,
      title: `Level ${moduleIndex}-${levelIndex}`,
      summary: `Level summary ${moduleIndex}-${levelIndex}`,
      difficulty: "core",
      questions: Array.from({ length: 10 }, (_, questionIndex) =>
        makeQuestion(moduleIndex, levelIndex, questionIndex),
      ),
    })),
  };
}

export function makeValidCurriculum(): Curriculum {
  return { modules: Array.from({ length: 6 }, (_, moduleIndex) => makeModule(moduleIndex)) };
}
