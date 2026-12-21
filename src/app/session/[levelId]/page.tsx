import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { isModuleUnlocked } from "@/lib/plan";
import { getLevel, getModule } from "@/content";
import { LevelExperience } from "@/components/session/LevelExperience";
import { cookies } from "next/headers";
import {
  REVIEW_ACCESS_COOKIE,
  resolveEffectivePlan,
  reviewAccessEnabled,
} from "@/lib/review-access";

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
  searchParams,
}: {
  params: Promise<{ levelId: string }>;
  searchParams: Promise<{ phase?: string }>;
}) {
  const { levelId } = await params;
  const { phase } = await searchParams;
  const level = getLevel(levelId);
  if (!level) notFound();

  // The paywall is enforced here, not only in the UI that links here.
  const session = await auth();
  if (!session?.user?.email) redirect("/signin");
  const cookieStore = await cookies();
  const plan = resolveEffectivePlan(
    session?.user?.plan ?? "free",
    cookieStore.get(REVIEW_ACCESS_COOKIE)?.value === "1",
    reviewAccessEnabled(process.env.NODE_ENV, process.env.ENABLE_REVIEW_ACCESS),
  );
  if (!isModuleUnlocked(plan, level.moduleId)) redirect("/pricing");

  const mod = getModule(level.moduleId);
  if (!mod) notFound();

  return (
    <LevelExperience level={level} mod={mod} beginWithQuestions={phase === "questions"} />
  );
}
