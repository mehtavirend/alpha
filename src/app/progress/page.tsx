"use client";

import { useMemo, useState } from "react";
import { MODULES } from "@/content";
import { conceptSignals } from "@/lib/adaptive";
import { BAND_LABEL, confidence } from "@/lib/mastery";
import { isCleared, levelStatus, moduleStats } from "@/lib/progression";
import { useProgress, BONUS_PER_XP } from "@/store/progress";
import { unlockedModuleIds } from "@/lib/plan";
import { usePlan } from "@/components/auth/Providers";
import { AppShell, Container } from "@/components/shell/AppShell";
import {
  Button,
  Check,
  FootballField,
  Grade,
  Label,
  Lock,
  Meter,
  bonus,
  cx,
  useHydrated,
} from "@/components/ui/primitives";

export default function ProgressPage() {
  const hydrated = useHydrated();
  const levels = useProgress((s) => s.levels);
  const mastery = useProgress((s) => s.mastery);
  const xp = useProgress((s) => s.xp);
  const streak = useProgress((s) => s.streakDays);
  const answerLog = useProgress((s) => s.answerLog);
  const resetProgress = useProgress((s) => s.resetProgress);
  const [confirmReset, setConfirmReset] = useState(false);

  const plan = usePlan();
  const allowedModules = useMemo(
    () => unlockedModuleIds(plan, MODULES.map((m) => m.id)),
    [plan],
  );
  const openModules = useMemo(
    () => MODULES.filter((m) => allowedModules.has(m.id)),
    [allowedModules],
  );

  const signals = useMemo(
    () => (hydrated ? conceptSignals(mastery, Date.now(), allowedModules) : []),
    [hydrated, mastery, allowedModules],
  );
  const attempted = signals.filter((s) => s.mastery.attempts > 0);
  const overall =
    attempted.length === 0
      ? 0
      : attempted.reduce((sum, s) => sum + s.strength, 0) / attempted.length;

  const cleared = hydrated
    ? openModules.flatMap((m) => m.levels).filter((l) => isCleared(levelStatus(l, levels)))
        .length
    : 0;
  const openLevels = openModules.reduce((n, m) => n + m.levels.length, 0);
  const openQuestions = openModules.reduce(
    (n, m) => n + m.levels.reduce((q, l) => q + l.questions.length, 0),
    0,
  );
  const seen = hydrated ? new Set(answerLog.map((r) => r.questionId)).size : 0;

  return (
    <AppShell>
      <Container className="pt-8 md:pt-12">
        <Label>Record</Label>
        <h1 className="serif mt-3.5 max-w-[640px] text-[30px] leading-[1.2] md:text-[38px]">
          Where you stand, module by module.
        </h1>

        <div className="sheet mt-8 grid grid-cols-2 [&>div]:border-[var(--rule)] [&>div:nth-child(n+3)]:border-t [&>div:nth-child(2n)]:border-l md:grid-cols-4 md:[&>div:nth-child(n+2)]:border-l md:[&>div:nth-child(n+3)]:border-t-0">
          <Stat
            label="Concept mastery"
            value={attempted.length ? `${Math.round(overall * 100)}%` : "–"}
            sub={`${attempted.length} of ${signals.length} concepts seen`}
          />
          <Stat label="Levels cleared" value={`${cleared}`} sub={`of ${openLevels}`} />
          <Stat label="Questions seen" value={`${seen}`} sub={`of ${openQuestions}`} />
          <Stat
            label="Bonus banked"
            value={bonus(hydrated ? xp * BONUS_PER_XP : 0)}
            sub={`${hydrated ? streak : 0} day streak`}
            accent
          />
        </div>
      </Container>

      <Container className="mt-12">
        {openModules.map((mod, i) => {
          const stats = moduleStats(mod, levels);
          const moduleSignals = signals.filter((s) => s.concept.moduleId === mod.id);
          return (
            <section key={mod.id} className="sheet mt-5 overflow-hidden">
              <div className="h-[3px] w-full" style={{ background: mod.accent }} aria-hidden />

              <div className="flex flex-wrap items-baseline justify-between gap-4 px-5 py-5 md:px-8">
                <div className="flex items-baseline gap-4">
                  <span className="mono text-[11px] text-[var(--ink-3)]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h2 className="serif text-[21px] font-medium">{mod.name}</h2>
                </div>
                <div className="flex items-center gap-5">
                  <Grade count={Math.round((stats.stars / Math.max(1, stats.maxStars)) * 3)} />
                  <span className="mono text-[11.5px] text-[var(--ink-3)]">
                    <span className="text-[var(--ink)]">{stats.cleared}</span> / {stats.total}{" "}
                    levels
                  </span>
                </div>
              </div>

              <Meter value={stats.ratio} className="rounded-none" color={mod.accent} height={3} />

              <div className="grid grid-cols-1 gap-x-14 gap-y-8 px-5 py-6 md:px-8 lg:grid-cols-2">
                <div>
                  <Label>Levels</Label>
                  <ul className="mt-3.5">
                    {mod.levels.map((level) => {
                      const status = levelStatus(level, levels);
                      const p = levels[level.id];
                      const done = isCleared(status);
                      return (
                        <li
                          key={level.id}
                          className="flex items-center gap-3.5 border-b border-[var(--rule)] py-2.5 last:border-b-0"
                        >
                          <span
                            className={cx(
                              "mono flex w-6 shrink-0 justify-center text-[11px]",
                              done ? "text-[var(--linked)]" : "text-[var(--ink-3)]",
                            )}
                          >
                            {done ? (
                              <Check className="h-3.5 w-3.5" />
                            ) : status === "locked" ? (
                              <Lock />
                            ) : (
                              String(level.index).padStart(2, "0")
                            )}
                          </span>
                          <span
                            className={cx(
                              "min-w-0 flex-1 truncate text-[13.5px]",
                              status === "locked" ? "text-[var(--ink-3)]" : "text-[var(--ink)]",
                            )}
                          >
                            {level.title}
                          </span>
                          <span className="mono shrink-0 text-[11px] text-[var(--ink-3)]">
                            {p
                              ? `${Math.round(p.bestAccuracy * 100)}%`
                              : status === "locked"
                                ? "locked"
                                : "new"}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div>
                  <Label>Concepts</Label>
                  <div className="mt-3.5">
                    <FootballField
                      rows={moduleSignals.map((s) => ({
                        id: s.concept.id,
                        label: s.concept.name,
                        value: s.mastery.attempts === 0 ? 0.3 : s.strength,
                        confidence: confidence(s.mastery),
                        note: BAND_LABEL[s.band],
                      }))}
                    />
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </Container>

      <Container className="mt-14">
        <div className="flex flex-col gap-5 border-t border-[var(--rule)] pt-8 sm:flex-row sm:items-center sm:justify-between sm:gap-10">
          <div className="max-w-[460px]">
            <Label>Reset</Label>
            <p className="mt-2.5 text-[14px] leading-[1.6] text-[var(--ink-2)]">
              Clears every level, streak, and mastery estimate stored on this device. This
              cannot be undone.
            </p>
          </div>
          {confirmReset ? (
            <div className="flex shrink-0 gap-2">
              <Button variant="ghost" size="sm" onClick={() => setConfirmReset(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                className="bg-[var(--flag)] hover:bg-[#8f231b]"
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                }}
              >
                Erase everything
              </Button>
            </div>
          ) : (
            <Button variant="outline" size="sm" onClick={() => setConfirmReset(true)}>
              Reset progress
            </Button>
          )}
        </div>
      </Container>
    </AppShell>
  );
}

function Stat({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  accent?: boolean;
}) {
  return (
    <div className="px-5 py-5">
      <div className="label">{label}</div>
      <div
        className={cx(
          "mono mt-2.5 text-[24px] font-medium leading-none tracking-[-0.02em] md:text-[27px]",
          accent && "text-[var(--brass)]",
        )}
      >
        {value}
      </div>
      <div className="mono mt-2 text-[11px] text-[var(--ink-3)]">{sub}</div>
    </div>
  );
}
