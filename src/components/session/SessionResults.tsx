"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import type { Question } from "@/content/types";
import { getConcept, MODULES } from "@/content";
import { recommendNext } from "@/lib/adaptive";
import { unlockedModuleIds } from "@/lib/plan";
import { usePlan } from "@/components/auth/Providers";
import { band, BAND_LABEL, effectiveStrength } from "@/lib/mastery";
import { conceptResultsForSession } from "@/lib/sessionResults";
import { useProgress, BONUS_PER_XP } from "@/store/progress";
import {
  ArrowRight,
  Button,
  Meter,
  bonus,
  cx,
  formatClock,
} from "@/components/ui/primitives";

export function SessionResults({
  title,
  crumbs,
  questions,
  accuracy,
  xpEarned,
  elapsed,
  outcomes,
}: {
  title: string;
  crumbs: string[];
  questions: Question[];
  accuracy: number;
  xpEarned: number;
  elapsed: number;
  outcomes: Record<string, boolean>;
}) {
  const router = useRouter();
  const plan = usePlan();
  const mastery = useProgress((s) => s.mastery);
  const levels = useProgress((s) => s.levels);
  const allowedModules = unlockedModuleIds(plan, MODULES.map((module) => module.id));
  const next = recommendNext({ mastery, levels, allowedModules });
  const missed = Object.values(outcomes).filter((correct) => !correct).length;

  const rows = conceptResultsForSession(questions, outcomes)
    .map((result) => {
      const concept = getConcept(result.conceptId);
      const after = mastery[result.conceptId];
      if (!concept || !after) return null;
      return {
        id: result.conceptId,
        label: concept.name,
        value: effectiveStrength(after),
        bandLabel: BAND_LABEL[band(after)],
        attempted: result.attempted,
        correct: result.correct,
      };
    })
    .filter((r): r is NonNullable<typeof r> => r !== null)
    .sort((a, b) => a.value - b.value);

  return (
    <div className="mx-auto w-full max-w-[860px] px-5 pb-28 pt-16 md:px-10 md:pt-20">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="mono flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-[var(--ink-3)]">
          {crumbs.map((crumb, i) => (
            <span key={crumb} className="flex items-center gap-3">
              {i > 0 ? <span className="h-3 w-px bg-[var(--rule-2)]" aria-hidden /> : null}
              {crumb}
            </span>
          ))}
        </div>
        <h1 className="serif mt-4 text-[38px] leading-[1.15] md:text-[48px]">
          {headline(accuracy)}
        </h1>
        <p className="mt-3 text-[15px] text-[var(--ink-2)]">{title}</p>

        <div className="sheet mt-10 grid grid-cols-2 [&>div]:border-[var(--rule)] [&>div:nth-child(n+3)]:border-t [&>div:nth-child(2n)]:border-l md:grid-cols-4 md:[&>div:nth-child(n+2)]:border-l md:[&>div:nth-child(n+3)]:border-t-0">
          <Stat label="First-try" value={`${Math.round(accuracy * 100)}%`} />
          <Stat label="Added to review" value={`${missed}`} flag={missed > 0} />
          <Stat label="Banked" value={bonus(xpEarned * BONUS_PER_XP)} accent />
          <Stat label="Time" value={formatClock(elapsed)} />
        </div>

        {rows.length > 0 ? (
          <section className="mt-14">
            <h2 className="serif text-[25px] leading-[1.2] md:text-[28px]">
              Concept performance from this level
            </h2>

            <div className="sheet mt-6 overflow-hidden">
              <div className="meta hidden grid-cols-[minmax(0,1fr)_120px_minmax(190px,0.85fr)] gap-6 border-b border-[var(--rule)] bg-[var(--sheet-2)] px-6 py-3 sm:grid">
                <span>Concept</span>
                <span className="text-right">This level</span>
                <span>Mastery estimate</span>
              </div>
              <ul>
                {rows.map((row) => {
                  const tone =
                    row.value < 0.45
                      ? "var(--flag)"
                      : row.value < 0.65
                        ? "var(--brass)"
                        : "var(--linked)";
                  // Green only for a clean sweep, red only for a blank. A
                  // partial score is neither, and colouring it red reads as
                  // "you got none of these".
                  const scoreColor =
                    row.correct === row.attempted
                      ? "var(--linked)"
                      : row.correct === 0
                        ? "var(--flag)"
                        : "var(--ink)";
                  return (
                    <li
                      key={row.id}
                      className="grid gap-3 border-b border-[var(--rule)] px-6 py-5 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_120px_minmax(190px,0.85fr)] sm:items-center sm:gap-6"
                    >
                      <div className="min-w-0">
                        <p className="text-[15px] font-medium leading-tight">{row.label}</p>
                        <p className="meta mt-1.5">{row.bandLabel}</p>
                      </div>

                      <div className="flex items-baseline gap-1.5 sm:justify-end">
                        <span
                          className="mono text-[17px] leading-none"
                          style={{ color: scoreColor }}
                        >
                          {row.correct}
                        </span>
                        <span className="mono text-[12px] text-[var(--ink-3)]">
                          / {row.attempted}
                        </span>
                      </div>

                      <span className="flex items-center gap-3">
                        <Meter value={row.value} color={tone} height={6} />
                        <span className="mono w-[40px] shrink-0 text-right text-[12.5px]">
                          {Math.round(row.value * 100)}%
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        ) : null}

        <div className="mt-14 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          {next ? (
            <Button
              size="lg"
              onClick={() => router.push(`/session/${next.level.id}`)}
            >
              Next: {next.level.title}
              <ArrowRight />
            </Button>
          ) : null}
          <Link href="/learn">
            <Button variant="outline" size="lg" className="w-full sm:w-auto">
              Back to path
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

function headline(accuracy: number): string {
  if (accuracy >= 0.999) return "Clean sheet.";
  if (accuracy >= 0.8) return "Strong run.";
  if (accuracy >= 0.6) return "Solid work.";
  return "Added to your review.";
}

function Stat({
  label,
  value,
  accent,
  flag,
}: {
  label: string;
  value: string;
  accent?: boolean;
  flag?: boolean;
}) {
  return (
    <div className="px-5 py-5">
      <div className="label">{label}</div>
      <div
        className={cx(
          "mono mt-2.5 text-[26px] font-medium leading-none tracking-[-0.02em]",
          accent && "text-[var(--brass)]",
          flag && "text-[var(--flag)]",
        )}
      >
        {value}
      </div>
    </div>
  );
}
