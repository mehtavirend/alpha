import type { Level, Module } from "@/content/types";
import { buildLevelLesson } from "@/content/lessons";
import { buildLevelFlow, flattenFlowQuestions } from "@/content/levelFlow";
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

  const lesson = buildLevelLesson(level, mod);
  const flow = buildLevelFlow(level, mod, lesson);

  return (
    <SessionPlayer
      questions={flattenFlowQuestions(flow)}
      levelId={level.id}
      title={level.title}
      crumbs={crumbs}
      mode="level"
      lesson={lesson}
      flow={flow}
      level={level}
      moduleName={mod.name}
      beginWithQuestions={beginWithQuestions}
    />
  );
}
