"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { MODULES, getLevel, getModule } from "@/content";
import { recommendNext, weakConcepts } from "@/lib/adaptive";
import { confidence } from "@/lib/mastery";
import { useProgress } from "@/store/progress";
import { AppShell, Container } from "@/components/shell/AppShell";
import { ModuleRow } from "@/components/learn/ModuleRow";
import { LockedModule } from "@/components/learn/LockedModule";
import { UpNext } from "@/components/learn/UpNext";
import { unlockedModuleIds } from "@/lib/plan";
import { usePlan } from "@/components/auth/Providers";
import { Reveal } from "@/components/marketing/Reveal";
import {
  ArrowRight,
  Button,
  FootballField,
  Label,
  Meter,
  useHydrated,
} from "@/components/ui/primitives";

export default function LearnPage() {
  const hydrated = useHydrated();
  const levels = useProgress((s) => s.levels);
  const mastery = useProgress((s) => s.mastery);
  const reviewQueue = useProgress((s) => s.reviewQueue);
  const [selected, setSelected] = useState<string | null>(null);

  const plan = usePlan();
  const allowedModules = useMemo(
    () => unlockedModuleIds(plan, MODULES.map((m) => m.id)),
    [plan],
  );

  const recommendation = useMemo(
    () =>
      hydrated ? recommendNext({ mastery, levels, allowedModules }) : undefined,
    [hydrated, mastery, levels, allowedModules],
  );

  const weak = hydrated ? weakConcepts(mastery, 6, Date.now(), allowedModules) : [];
  const started = weak.length > 0;
  const unresolvedReviewCount = hydrated
    ? Object.values(reviewQueue).filter((item) => {
        const level = getLevel(item.levelId);
        return !!level && allowedModules.has(level.moduleId);
      }).length
    : 0;

  const nextModule = recommendation ? getModule(recommendation.level.moduleId) : undefined;

  return (
    <AppShell>
      {/* --------------------------------------------------- account */}
      <Container className="pt-8 md:pt-10">
        <UpNext
          recommendation={recommendation}
          nextModule={nextModule}
          started={started}
        />
      </Container>

      {/* ------------------------------------------------------ modules */}
      <Container className="mt-16">
        <h2 className="serif text-[27px] leading-[1.2] md:text-[34px]">Modules</h2>
        <p className="mt-2 text-[14.5px] leading-[1.6] text-[var(--ink-2)]">
          Levels open in sequence within each module.
        </p>
        {MODULES.map((mod, i) => (
          <Reveal key={mod.id} delay={i * 70}>
            {allowedModules.has(mod.id) ? (
              <ModuleRow
                module={mod}
                index={i}
                levels={levels}
                reviewQueue={reviewQueue}
                currentLevelId={recommendation?.level.id}
                selectedLevelId={selected}
                onSelect={setSelected}
              />
            ) : (
              <LockedModule module={mod} index={i} />
            )}
          </Reveal>
        ))}
      </Container>

      {/* -------------------------------------------------- your comps */}
      <Container className="mt-16">
        <div className="border-t border-[var(--rule)] pt-10">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between lg:gap-16">
            <div className="max-w-[400px]">
              <Label>Where you stand</Label>
              <h2 className="serif mt-4 text-[24px] leading-[1.25] md:text-[27px]">
                Your weakest concepts, and how confident the estimates are.
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.65] text-[var(--ink-2)]">
                Each row is a concept the model is tracking for you. The mark is its
                current estimate and the band shows how much evidence sits behind it, so
                a concept you have answered twice reads as a wide guess and one you have
                answered ten times reads as a settled number. Drills are assembled from
                the rows at the top of this list. Missed questions stay in your
                weakness review until you answer them correctly.
              </p>
              <Link href="/practice">
                <Button variant="outline" className="mt-6">
                  Review weaknesses{unresolvedReviewCount > 0 ? ` · ${unresolvedReviewCount}` : ""}
                  <ArrowRight />
                </Button>
              </Link>
            </div>

            <div className="min-w-0 flex-1 lg:max-w-[620px]">
              {started ? (
                <FootballField
                  rows={weak.map((w) => ({
                    id: w.concept.id,
                    label: w.concept.name,
                    value: w.strength,
                    confidence: confidence(w.mastery),
                    note: `${w.mastery.correct}/${w.mastery.attempts}`,
                  }))}
                />
              ) : (
                <div className="sheet px-6 py-10 text-center">
                  <p className="label">No signal yet</p>
                  <p className="mx-auto mt-3 max-w-[360px] text-[14px] leading-[1.6] text-[var(--ink-2)]">
                    Finish a level and this fills in, one row per concept, weakest first.
                    It is what the drills are assembled from, so it stays empty until
                    there is something to measure.
                  </p>
                  <Meter value={0} className="mx-auto mt-6 max-w-[240px]" />
                </div>
              )}
            </div>
          </div>
        </div>
      </Container>
    </AppShell>
  );
}
