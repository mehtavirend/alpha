"use client";

import { useMemo, useState } from "react";
import { MODULES, TOTAL_LEVELS, TOTAL_QUESTIONS } from "@/content";
import { conceptSignals } from "@/lib/adaptive";
import { BAND_LABEL } from "@/lib/mastery";
import { isCleared, levelStatus, moduleStats } from "@/lib/progression";
import { useProgress } from "@/store/progress";
import { AppShell, Container } from "@/components/shell/AppShell";
import {
  Button,
  Eyebrow,
  Meter,
  ScoreMarks,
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

  const signals = useMemo(() => (hydrated ? conceptSignals(mastery) : []), [hydrated, mastery]);
  const attempted = signals.filter((s) => s.mastery.attempts > 0);
  const overall =
    attempted.length === 0
      ? 0
      : attempted.reduce((sum, s) => sum + s.strength, 0) / attempted.length;

  const cleared = hydrated
    ? MODULES.flatMap((m) => m.levels).filter((l) => isCleared(levelStatus(l, levels))).length
    : 0;
  const seen = hydrated ? new Set(answerLog.map((r) => r.questionId)).size : 0;

  return (
    <AppShell>
      <Container className="pt-20">
        <Eyebrow>Progress</Eyebrow>
        <h1 className="display mt-6 max-w-[620px] text-[46px] font-semibold">
          Where you stand, module by module.
        </h1>

        <div className="mt-14 grid grid-cols-4 border-y border-[var(--rule)]">
          <Stat label="Concept mastery" value={attempted.length ? `${Math.round(overall * 100)}%` : "—"} sub={`${attempted.length} concepts seen`} />
          <Stat label="Levels cleared" value={`${cleared}`} sub={`of ${TOTAL_LEVELS}`} bordered />
          <Stat label="Questions seen" value={`${seen}`} sub={`of ${TOTAL_QUESTIONS}`} bordered />
          <Stat
            label="Total XP"
            value={hydrated ? xp.toLocaleString() : "0"}
            sub={`${hydrated ? streak : 0} day streak`}
            bordered
          />
        </div>
      </Container>

      <Container>
        {MODULES.map((mod, i) => {
          const stats = moduleStats(mod, levels);
          const moduleSignals = signals.filter((s) => s.concept.moduleId === mod.id);
          return (
            <section key={mod.id} className="border-b border-[var(--rule)] py-12">
              <div className="flex items-baseline justify-between gap-10">
                <div className="flex items-baseline gap-5">
                  <span className="mono text-[11px] text-[var(--ink-4)]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h2 className="tight text-[22px] font-semibold">{mod.name}</h2>
                </div>
                <div className="flex items-center gap-6">
                  <ScoreMarks
                    count={Math.round((stats.stars / Math.max(1, stats.maxStars)) * 3)}
                  />
                  <span className="mono text-[11.5px] text-[var(--ink-3)]">
                    <span className="text-[var(--ink)]">{stats.cleared}</span> / {stats.total}{" "}
                    levels
                  </span>
                </div>
              </div>

              <Meter value={stats.ratio} className="mt-5" />

              <div className="mt-9 grid grid-cols-2 gap-x-16">
                <div>
                  <Eyebrow>Levels</Eyebrow>
                  <ul className="mt-4">
                    {mod.levels.map((level) => {
                      const status = levelStatus(level, levels);
                      const p = levels[level.id];
                      return (
                        <li
                          key={level.id}
                          className="flex items-center gap-4 border-b border-[var(--rule)] py-2.5"
                        >
                          <span className="mono w-6 shrink-0 text-[11px] text-[var(--ink-4)]">
                            {String(level.index).padStart(2, "0")}
                          </span>
                          <span
                            className={cx(
                              "flex-1 truncate text-[13.5px]",
                              status === "locked" ? "text-[var(--ink-4)]" : "text-[var(--ink)]",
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
                  <Eyebrow>Concepts</Eyebrow>
                  <ul className="mt-4">
                    {moduleSignals.map(({ concept, strength, band, mastery: m }) => (
                      <li
                        key={concept.id}
                        className="flex items-center gap-4 border-b border-[var(--rule)] py-2.5"
                      >
                        <span className="w-[150px] shrink-0 truncate text-[13.5px]">
                          {concept.name}
                        </span>
                        <Meter value={m.attempts === 0 ? 0 : strength} className="flex-1" />
                        <span className="mono w-[70px] shrink-0 text-right text-[11px] text-[var(--ink-4)]">
                          {BAND_LABEL[band]}
                        </span>
                        <span className="mono w-9 shrink-0 text-right text-[11.5px]">
                          {m.attempts === 0 ? "—" : `${Math.round(strength * 100)}%`}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          );
        })}
      </Container>

      <Container className="mt-14">
        <div className="flex items-center justify-between gap-10">
          <div className="max-w-[440px]">
            <Eyebrow>Reset</Eyebrow>
            <p className="mt-3 text-[14px] leading-[1.6] text-[var(--ink-2)]">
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
                className="bg-[var(--danger)] hover:bg-[#8f231b]"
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
  bordered,
}: {
  label: string;
  value: string;
  sub: string;
  bordered?: boolean;
}) {
  return (
    <div className={cx("py-7 pr-8", bordered && "border-l border-[var(--rule)] pl-8")}>
      <div className="mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-3)]">
        {label}
      </div>
      <div className="tnum mt-3 text-[34px] font-semibold leading-none tracking-[-0.03em]">
        {value}
      </div>
      <div className="mono mt-2 text-[11px] text-[var(--ink-4)]">{sub}</div>
    </div>
  );
}
