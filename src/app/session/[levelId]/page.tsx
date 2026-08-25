import { notFound } from "next/navigation";
import { ALL_LEVELS, getLevel, getModule } from "@/content";
import { SessionPlayer } from "@/components/session/SessionPlayer";

export function generateStaticParams() {
  return ALL_LEVELS.map((level) => ({ levelId: level.id }));
}

export default async function SessionPage({
  params,
}: {
  params: Promise<{ levelId: string }>;
}) {
  const { levelId } = await params;
  const level = getLevel(levelId);
  if (!level) notFound();

  const mod = getModule(level.moduleId);

  return (
    <SessionPlayer
      questions={level.questions}
      levelId={level.id}
      title={`${mod?.name ?? ""} · ${level.title}`}
      subtitle={`${mod?.name ?? ""} — Level ${String(level.index).padStart(2, "0")}`}
      mode="level"
    />
  );
}
