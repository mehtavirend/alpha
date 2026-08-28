import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { isModuleUnlocked } from "@/lib/plan";
import { getLevel, getModule } from "@/content";
import { SessionPlayer } from "@/components/session/SessionPlayer";

/**
 * Rendered per request, never prerendered.
 *
 * The entitlement check below reads the session and can redirect, which cannot
 * be resolved at build time: prerendering it would either bake in a redirect
 * for every locked module or serve paid content statically.
 */
export const dynamic = "force-dynamic";

export default async function SessionPage({
  params,
}: {
  params: Promise<{ levelId: string }>;
}) {
  const { levelId } = await params;
  const level = getLevel(levelId);
  if (!level) notFound();

  // The paywall is enforced here, not only in the UI that links here.
  const session = await auth();
  const plan = session?.user?.plan ?? "free";
  if (!isModuleUnlocked(plan, level.moduleId)) redirect("/pricing");

  const mod = getModule(level.moduleId);

  return (
    <SessionPlayer
      questions={level.questions}
      levelId={level.id}
      title={level.title}
      crumbs={[
        mod?.name ?? "Alpha",
        `Level ${String(level.index).padStart(2, "0")}`,
        level.title,
      ]}
      mode="level"
    />
  );
}
