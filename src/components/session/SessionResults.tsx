"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import type { Question } from "@/content/types";
import { getConcept } from "@/content";
import { recommendNext } from "@/lib/adaptive";
import { effectiveStrength, type ConceptMastery } from "@/lib/mastery";
import { useProgress } from "@/store/progress";
import {
  ArrowRight,
  Button,
  Eyebrow,
  ScoreMarks,
  cx,
} from "@/components/ui/primitives";

export function SessionResults({
  title,
  questions,
  accuracy,
  xpEarned,
  bestCombo,
  stars,
  mode,
}: {
  title: string;
  questions: Question[];
  accuracy: number;
  xpEarned: number;
  bestCombo: number;
  stars: number;
  /** Mastery snapshot taken when the session started, for the movement list. */
  mode:
    | { kind: "level"; before: Record<string, ConceptMastery> }
    | { kind: "practice"; before: Record<string, ConceptMastery> };
}) {
  const router = useRouter();
  const mastery = useProgress((s) => s.mastery);
  const levels = useProgress((s) => s.levels);
  const next = recommendNext({ mastery, levels });

  const touched = [...new Set(questions.flatMap((q) => q.concepts))];

  return (
    <div className="mx-auto w-full max-w-[760px] px-10 pb-28 pt-24">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        <Eyebrow>{mode.kind === "level" ? "Level complete" : "Practice complete"}</Eyebrow>
        <h1 className="display mt-6 text-[46px] font-semibold">{headline(accuracy)}</h1>
        <p className="mt-4 text-[15.5px] text-[var(--ink-2)]">{title}</p>

        {mode.kind === "level" ? (
          <div className="mt-7 flex items-center gap-3">
            <ScoreMarks count={stars} size={8} gap={5} />
            <span className="mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-3)]">
              {stars} of 3
            </span>
          </div>
        ) : null}

        <div className="mt-12 grid grid-cols-3 border-y border-[var(--rule)]">
          <Stat label="First-try accuracy" value={`${Math.round(accuracy * 100)}%`} />
          <Stat label="XP earned" value={`+${xpEarned}`} bordered />
          <Stat label="Longest streak" value={`${bestCombo}`} bordered />
        </div>

        {touched.length > 0 ? (
          <section className="mt-14">
            <Eyebrow>What this changed</Eyebrow>
            <ul className="mt-5">
              {touched.map((id, i) => {
                const concept = getConcept(id);
                const after = mastery[id];
                const before = mode.before[id];
                if (!concept || !after) return null;
                const now = effectiveStrength(after);
                const then = before ? effectiveStrength(before) : 0;
                const delta = now - then;
                return (
                  <li
                    key={id}
                    className="flex items-center gap-6 border-b border-[var(--rule)] py-3.5 first:border-t"
                  >
                    <span className="w-[210px] shrink-0 truncate text-[14px]">
                      {concept.name}
                    </span>
                    <span className="h-[2px] flex-1 bg-[var(--rule)]">
                      <motion.span
                        className="block h-full bg-[var(--accent)]"
                        initial={{ width: `${then * 100}%` }}
                        animate={{ width: `${now * 100}%` }}
                        transition={{ delay: 0.35 + i * 0.06, duration: 0.7, ease: "easeOut" }}
                      />
                    </span>
                    <span
                      className={cx(
                        "mono w-[74px] shrink-0 text-right text-[12px]",
                        delta > 0.001
                          ? "text-[var(--accent)]"
                          : delta < -0.001
                            ? "text-[var(--danger)]"
                            : "text-[var(--ink-4)]",
                      )}
                    >
                      {delta > 0.001 ? "+" : ""}
                      {Math.round(delta * 100)} pts
                    </span>
                    <span className="mono w-[38px] shrink-0 text-right text-[12px]">
                      {Math.round(now * 100)}%
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        <div className="mt-14 flex items-center gap-4">
          {next ? (
            <Button size="lg" className="pr-5" onClick={() => router.push(`/session/${next.level.id}`)}>
              Next: {next.level.title}
              <ArrowRight />
            </Button>
          ) : null}
          <Link href="/">
            <Button variant="outline" size="lg">
              Back to path
            </Button>
          </Link>
        </div>

        {next ? (
          <p className="mono mt-5 text-[11.5px] text-[var(--ink-4)]">
            Level {String(next.level.index).padStart(2, "0")} · {next.reason}
          </p>
        ) : null}
      </motion.div>
    </div>
  );
}

function headline(accuracy: number): string {
  if (accuracy >= 0.999) return "Flawless.";
  if (accuracy >= 0.8) return "Strong run.";
  if (accuracy >= 0.6) return "Solid work.";
  return "Worth a rerun.";
}

function Stat({
  label,
  value,
  bordered,
}: {
  label: string;
  value: string;
  bordered?: boolean;
}) {
  return (
    <div className={cx("py-7 pr-8", bordered && "border-l border-[var(--rule)] pl-8")}>
      <div className="mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-3)]">
        {label}
      </div>
      <div className="tnum mt-3 text-[36px] font-semibold leading-none tracking-[-0.03em]">
        {value}
      </div>
    </div>
  );
}
