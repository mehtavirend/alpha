"use client";

import { useMemo, useState } from "react";
import { MODULES, getModule } from "@/content";
import { recommendNext } from "@/lib/adaptive";
import { useProgress } from "@/store/progress";
import { AppShell, Container } from "@/components/shell/AppShell";
import { ModuleRow } from "@/components/learn/ModuleRow";
import { LockedModule } from "@/components/learn/LockedModule";
import { UpNext } from "@/components/learn/UpNext";
import { unlockedModuleIds } from "@/lib/plan";
import { usePlan, useReviewAccess } from "@/components/auth/Providers";
import { Reveal } from "@/components/marketing/Reveal";
import { useHydrated } from "@/components/ui/primitives";

export default function LearnPage() {
  const hydrated = useHydrated();
  const levels = useProgress((s) => s.levels);
  const mastery = useProgress((s) => s.mastery);
  const [selected, setSelected] = useState<string | null>(null);

  const plan = usePlan();
  const reviewAccess = useReviewAccess();
  const allowedModules = useMemo(
    () => unlockedModuleIds(plan, MODULES.map((m) => m.id)),
    [plan],
  );

  const recommendation = useMemo(
    () =>
      hydrated ? recommendNext({ mastery, levels, allowedModules }) : undefined,
    [hydrated, mastery, levels, allowedModules],
  );

  // "Start here" until the account has answered anything at all.
  const started = hydrated && Object.values(mastery).some((entry) => entry.attempts > 0);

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
      <Container className="mt-12">
        <h2 className="serif text-[27px] leading-[1.2] md:text-[34px]">Modules</h2>
        {MODULES.map((mod, i) => (
          <Reveal key={mod.id} delay={i * 70}>
            {allowedModules.has(mod.id) ? (
              <ModuleRow
                module={mod}
                index={i}
                levels={levels}
                currentLevelId={recommendation?.level.id}
                selectedLevelId={selected}
                onSelect={setSelected}
                allLevelsUnlocked={reviewAccess}
              />
            ) : (
              <LockedModule module={mod} index={i} />
            )}
          </Reveal>
        ))}
      </Container>

    </AppShell>
  );
}
