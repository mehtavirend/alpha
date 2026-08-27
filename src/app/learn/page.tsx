"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { MODULES, TOTAL_LEVELS, TOTAL_QUESTIONS, getModule } from "@/content";
import { recommendNext, weakConcepts } from "@/lib/adaptive";
import { isCleared, levelStatus } from "@/lib/progression";
import { useProgress } from "@/store/progress";
import { AppShell, Container } from "@/components/shell/AppShell";
import { ModuleRow } from "@/components/learn/ModuleRow";
import {
  ArrowRight,
  Button,
  Eyebrow,
  Meter,
  cx,
  useHydrated,
} from "@/components/ui/primitives";

export default function LearnPage() {
  const hydrated = useHydrated();
  const router = useRouter();
  const levels = useProgress((s) => s.levels);
  const mastery = useProgress((s) => s.mastery);
  const streak = useProgress((s) => s.streakDays);
  const answerLog = useProgress((s) => s.answerLog);
  const [selected, setSelected] = useState<string | null>(null);

  const recommendation = useMemo(
    () => (hydrated ? recommendNext({ mastery, levels }) : undefined),
    [hydrated, mastery, levels],
  );

  const cleared = useMemo(
    () =>
      hydrated
        ? MODULES.flatMap((m) => m.levels).filter((l) => isCleared(levelStatus(l, levels))).length
        : 0,
    [hydrated, levels],
  );

  const seen = hydrated ? new Set(answerLog.map((r) => r.questionId)).size : 0;
  const weak = hydrated ? weakConcepts(mastery, 6) : [];
  const attempted = weak.length > 0;
  const overall =
    weak.length === 0
      ? 0
      : Object.values(mastery)
          .filter((m) => m.attempts > 0)
          .reduce((sum, m, _, arr) => sum + m.strength / arr.length, 0);

  const nextModule = recommendation ? getModule(recommendation.level.moduleId) : undefined;

  return (
    <AppShell>
      {/* ---------------------------------------------------------- hero */}
      <Container className="pt-20 pb-16">
        <div className="flex items-start justify-between gap-16">
          <div className="max-w-[700px]">
            <Eyebrow>Learning path</Eyebrow>
            <h1 className="display mt-6 text-[50px] font-semibold">
              Interview technicals,
              <br />
              in the order they get asked.
            </h1>
            <p className="mt-7 max-w-[500px] text-[16px] leading-[1.65] text-[var(--ink-2)]">
              Five modules, {TOTAL_LEVELS} levels, {TOTAL_QUESTIONS} questions. Work through a
              level at a time — Alpha tracks which concepts hold up under pressure and pulls
              you back to the ones that do not.
            </p>
          </div>

          <div className="w-[318px] shrink-0 border-l border-[var(--rule)] pl-9">
            <Eyebrow>Up next</Eyebrow>
            {recommendation && nextModule ? (
              <div className="animate-rise mt-5">
                <div className="mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-3)]">
                  {nextModule.name} · Level{" "}
                  {String(recommendation.level.index).padStart(2, "0")}
                </div>
                <h2 className="tight mt-2.5 text-[21px] font-semibold leading-[1.25]">
                  {recommendation.level.title}
                </h2>
                <p className="mt-2.5 text-[13.5px] leading-[1.55] text-[var(--ink-2)]">
                  {recommendation.reason}.
                </p>
                <Button
                  className="mt-6 w-full pr-5"
                  onClick={() => router.push(`/session/${recommendation.level.id}`)}
                >
                  Start · {recommendation.level.questions.length} questions
                  <ArrowRight />
                </Button>
              </div>
            ) : (
              <div className="mt-5 space-y-2.5">
                <div className="h-3 w-28 bg-[var(--rule)]" />
                <div className="h-5 w-52 bg-[var(--rule)]" />
                <div className="h-10 w-full bg-[var(--rule)]" />
              </div>
            )}
          </div>
        </div>
      </Container>

      {/* --------------------------------------------------------- stats */}
      <Container>
        <div className="grid grid-cols-4 border-y border-[var(--rule)]">
          <Stat label="Levels cleared" value={`${cleared}`} sub={`of ${TOTAL_LEVELS}`} />
          <Stat label="Questions seen" value={`${seen}`} sub={`of ${TOTAL_QUESTIONS}`} bordered />
          <Stat
            label="Concept mastery"
            value={attempted ? `${Math.round(overall * 100)}%` : "—"}
            sub={attempted ? "weighted, decayed" : "no data yet"}
            bordered
          />
          <Stat
            label="Day streak"
            value={`${hydrated ? streak : 0}`}
            sub={streak === 1 ? "day" : "days"}
            bordered
          />
        </div>
      </Container>

      {/* ------------------------------------------------------- modules */}
      <Container className="mt-4">
        {MODULES.map((mod, i) => (
          <ModuleRow
            key={mod.id}
            module={mod}
            index={i}
            levels={levels}
            currentLevelId={recommendation?.level.id}
            selectedLevelId={selected}
            onSelect={setSelected}
          />
        ))}
      </Container>

      {/* ------------------------------------------------------ tracking */}
      <Container className="mt-8">
        <div className="border-t border-[var(--rule)] pt-14">
          <div className="flex items-start justify-between gap-20">
            <div className="max-w-[420px]">
              <Eyebrow>Adaptive model</Eyebrow>
              <h2 className="tight mt-5 text-[27px] font-semibold">
                What Alpha thinks you actually know.
              </h2>
              <p className="mt-3.5 text-[14.5px] leading-[1.65] text-[var(--ink-2)]">
                Every answer updates a per-concept estimate, weighted by question difficulty
                and decayed over time. Practice drills are assembled from the bottom of this
                list.
              </p>
              <Link href="/practice">
                <Button variant="outline" className="mt-7 pr-5">
                  Drill weakest concepts
                  <ArrowRight />
                </Button>
              </Link>
            </div>

            <div className="w-[560px] shrink-0">
              {attempted ? (
                <ul>
                  {weak.map(({ concept, strength, mastery: m }) => (
                    <li
                      key={concept.id}
                      className="flex items-center gap-6 border-b border-[var(--rule)] py-3.5 first:border-t"
                    >
                      <span className="w-[176px] shrink-0 truncate text-[14px]">
                        {concept.name}
                      </span>
                      <span className="mono w-[86px] shrink-0 text-[11px] text-[var(--ink-4)]">
                        {m.correct}/{m.attempts} correct
                      </span>
                      <Meter value={strength} className="flex-1" />
                      <span className="mono w-[38px] shrink-0 text-right text-[12px]">
                        {Math.round(strength * 100)}%
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="border-y border-[var(--rule)] py-12 text-center">
                  <p className="mono text-[11.5px] uppercase tracking-[0.12em] text-[var(--ink-4)]">
                    No signal yet
                  </p>
                  <p className="mx-auto mt-3 max-w-[340px] text-[14px] leading-[1.6] text-[var(--ink-2)]">
                    Finish a level and this fills in — one row per concept, weakest first.
                  </p>
                </div>
              )}
            </div>
          </div>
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
