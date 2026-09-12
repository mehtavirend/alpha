import type { Level, Module } from "@/content/types";
import { buildLevelLesson } from "@/content/lessons";
import { SessionPlayer } from "./SessionPlayer";

export function LevelExperience({
  level,
  mod,
  beginWithQuestions,
}: {
  level: Level;
  mod: Module;
  beginWithQuestions: boolean;
}) {
  const crumbs = [
    mod.name,
    `Level ${String(level.index).padStart(2, "0")}`,
    level.title,
  ];

  return (
    <SessionPlayer
      questions={level.questions}
      levelId={level.id}
      title={level.title}
      crumbs={crumbs}
      mode="level"
      lesson={buildLevelLesson(level, mod)}
      level={level}
      moduleName={mod.name}
      beginWithQuestions={beginWithQuestions}
    />
  );
}
