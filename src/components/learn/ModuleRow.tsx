"use client";

import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import type { Level, Module } from "@/content/types";
import { getConcept } from "@/content";
import { levelStatus, moduleStats, type LevelStatus } from "@/lib/progression";
import type { LevelProgress } from "@/store/progress";
import {
  ArrowRight,
  Button,
  Check,
  Lock,
  Meter,
  Tag,
  cx,
} from "@/components/ui/primitives";

const DIFFICULTY_LABEL: Record<string, string> = {
  fundamentals: "Fundamentals",
  core: "Core",
  advanced: "Analytical",
  interview: "Interview",
};

/**
 * Difficulty climbs green to blue to brass to filled navy, the same ladder the
 * question card uses, so a level and the questions inside it agree on colour.
 */
function accentTag(accent: string): React.CSSProperties {
  return {
    borderColor: `color-mix(in srgb, ${accent} 42%, var(--rule-2))`,
    background: `color-mix(in srgb, ${accent} 8%, white)`,
    color: `color-mix(in srgb, ${accent} 72%, var(--ink))`,
  };
}

const DIFFICULTY_TONE = {
  fundamentals: "linked",
  core: "input",
  advanced: "brass",
  interview: "solid",
} as const;

export function ModuleRow({
  module: mod,
  index,
  levels,
  currentLevelId,
  selectedLevelId,
  onSelect,
  allLevelsUnlocked = false,
}: {
  module: Module;
  index: number;
  levels: Record<string, LevelProgress>;
  currentLevelId?: string;
  selectedLevelId: string | null;
  onSelect: (levelId: string | null) => void;
  allLevelsUnlocked?: boolean;
}) {
  const stats = moduleStats(mod, levels);
  const ordered = [...mod.levels].sort((a, b) => a.index - b.index);

  return (
    <section className="sheet mt-5 overflow-hidden">
      {/* The module's own colour, finally doing a job: it identifies the track. */}
      <div className="h-[3px] w-full" style={{ background: mod.accent }} aria-hidden />

      <div className="flex flex-col gap-5 px-5 py-6 md:flex-row md:items-start md:justify-between md:gap-14 md:px-8 md:py-7">
        <div className="max-w-[560px]">
          <div className="flex items-center gap-3">
            <span className="mono text-[11px] text-[var(--ink-3)]">
              {String(index + 1).padStart(2, "0")}
            </span>
            <h2 className="serif text-[23px] font-medium md:text-[26px]">{mod.name}</h2>
          </div>
          <p className="mt-2 text-[14.5px] leading-[1.6] text-[var(--ink-2)]">
            {mod.description}
          </p>
        </div>

        <div className="w-full shrink-0 md:w-[228px]">
          <div className="flex items-baseline justify-between gap-3 text-[13px]">
            <span className="font-medium text-[var(--ink)]">
              {stats.cleared} of {stats.total} levels
            </span>
            <span className="text-[var(--ink-3)]">
              {Math.round(stats.ratio * 100)}% complete
            </span>
          </div>
          <Meter value={stats.ratio} className="mt-2.5" color={mod.accent} />
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <Tag tone="navy" font="sans">{mod.concepts.length} concepts</Tag>
            <Tag tone="input" font="sans">
              {mod.levels.reduce((n, l) => n + l.questions.length, 0)} questions
            </Tag>
          </div>
        </div>
      </div>

      {/* Levels run down the page, not across it. Ten of them read as a course
          with a beginning and an end; four across a grid read as a widget. */}
      <div className="border-t border-[var(--rule)] bg-[var(--sheet-2)] px-4 py-5 md:px-7">
        <ol className="relative">
          {ordered.map((level, position) => {
            const status = levelStatus(level, levels);
            const resolved = allLevelsUnlocked && status === "locked" ? "available" : status;
            return (
              <li key={level.id}>
                <LevelRow
                  level={level}
                  status={resolved}
                  progress={levels[level.id]}
                  isCurrent={level.id === currentLevelId}
                  isSelected={level.id === selectedLevelId}
                  isLast={position === ordered.length - 1}
                  accent={mod.accent}
                  onSelect={onSelect}
                />
                <AnimatePresence initial={false}>
                  {selectedLevelId === level.id ? (
                    <motion.div
                      key={level.id}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <LevelDetail
                        level={level}
                        progress={levels[level.id]}
                        onClose={() => onSelect(null)}
                      />
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function LevelRow({
  level,
  status,
  progress,
  isCurrent,
  isSelected,
  isLast,
  accent,
  onSelect,
}: {
  level: Level;
  status: LevelStatus;
  progress?: LevelProgress;
  isCurrent: boolean;
  isSelected: boolean;
  isLast: boolean;
  accent: string;
  onSelect: (id: string | null) => void;
}) {
  const locked = status === "locked";
  const cleared = status === "complete" || status === "perfect";

  return (
    <div className="relative flex gap-4">
      {/* The connector is what makes ten rows read as one sequence. */}
      <div className="relative flex w-7 shrink-0 flex-col items-center pt-4">
        <span
          className={cx(
            "mono z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[10.5px]",
            cleared && "border-transparent",
            !cleared && !locked && "border-[var(--rule-2)] bg-[var(--sheet)] text-[var(--ink-2)]",
            locked && "border-dashed border-[var(--rule-2)] bg-[var(--sheet-2)] text-[var(--ink-3)]",
            isCurrent && !cleared && !locked && "border-[var(--navy)] text-[var(--navy)]",
          )}
          style={cleared ? { background: accent, color: "#0d1117" } : undefined}
        >
          {cleared ? <Check className="h-3.5 w-3.5" /> : locked ? <Lock /> : String(level.index).padStart(2, "0")}
        </span>
        {!isLast ? (
          <span
            aria-hidden
            className="absolute bottom-0 top-11 w-px bg-[var(--rule-2)]"
            style={cleared ? { background: accent, opacity: 0.45 } : undefined}
          />
        ) : null}
      </div>

      <button
        type="button"
        disabled={locked}
        onClick={() => onSelect(isSelected ? null : level.id)}
        aria-current={isCurrent ? "step" : undefined}
        aria-expanded={isSelected}
        className={cx(
          "group my-1 flex min-w-0 flex-1 items-center gap-4 rounded-[var(--radius-sm)] border px-4 py-3.5 text-left transition-colors duration-150",
          locked
            ? "cursor-default border-dashed border-[var(--rule-2)] bg-transparent"
            : "cursor-pointer border-[var(--rule)] bg-[var(--sheet)] hover:border-[var(--ink-3)]",
          isSelected && !locked && "border-[var(--navy)]",
          isCurrent && !isSelected && !locked && "border-[var(--navy)]",
        )}
      >
        <span className="min-w-0 flex-1">
          <span
            className={cx(
              "block text-[15px] font-medium leading-[1.35]",
              locked ? "text-[var(--ink-3)]" : "text-[var(--ink)]",
            )}
          >
            {level.title}
          </span>
          <span className="mt-2 flex flex-wrap items-center gap-1.5">
            {/* The level pill carries the module's own colour, so a row is
                identifiable as accounting or LBO at a glance. */}
            <Tag tone="neutral" font="sans" style={accentTag(accent)}>
              Level {String(level.index).padStart(2, "0")}
            </Tag>
            <Tag tone={DIFFICULTY_TONE[level.difficulty]} font="sans">
              {DIFFICULTY_LABEL[level.difficulty]}
            </Tag>
            <Tag tone="neutral" font="sans">{level.questions.length} questions</Tag>
          </span>
        </span>

        <span className="hidden shrink-0 sm:block">
          {cleared ? (
            <ScoreBadge accuracy={progress?.bestAccuracy ?? 0} />
          ) : (
            <span
              className={cx(
                "inline-flex items-center rounded-[5px] border px-2.5 py-1 text-[12px] font-medium",
                isCurrent
                  ? "border-[#c3cfe2] bg-[var(--navy-soft)] text-[var(--navy)]"
                  : "border-[var(--rule)] text-[var(--ink-3)]",
              )}
            >
              {isCurrent ? "Current" : locked ? "Locked" : "Not started"}
            </span>
          )}
        </span>

        {!locked ? (
          <Chevron
            className={cx(
              "shrink-0 text-[var(--ink-3)] transition-transform duration-200",
              isSelected && "rotate-180",
            )}
          />
        ) : null}
      </button>
    </div>
  );
}

/**
 * A best score, graded the way the student will be graded: under 60 is a
 * problem, the sixties and seventies are work in progress, ninety and above is
 * a result. The band is the point, so the badge carries it in colour.
 */
function ScoreBadge({ accuracy }: { accuracy: number }) {
  const percent = Math.round(accuracy * 100);
  const tone =
    percent < 60
      ? "border-[var(--flag-line)] bg-[var(--flag-soft)] text-[var(--flag)]"
      : percent < 90
        ? "border-[var(--brass-line)] bg-[var(--brass-soft)] text-[var(--brass)]"
        : "border-[var(--linked-line)] bg-[var(--linked-soft)] text-[var(--linked)]";

  return (
    <span
      className={cx(
        "inline-flex items-center rounded-[5px] border px-2.5 py-1 text-[12px] font-medium",
        tone,
      )}
    >
      {percent}% best
    </span>
  );
}

function Chevron({ className }: { className?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden className={className}>
      <path d="M3.5 5.25 7 8.75l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LevelDetail({
  level,
  progress,
  onClose,
}: {
  level: Level;
  progress?: LevelProgress;
  onClose: () => void;
}) {
  const router = useRouter();
  const played = (progress?.completions ?? 0) > 0;
  const concepts = [...new Set(level.questions.flatMap((q) => q.concepts))]
    .map((id) => getConcept(id))
    .filter(Boolean);

  return (
    <div className="sheet ml-11 mb-2 mt-1 px-5 py-5 md:px-7 md:py-6">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between md:gap-12">
        {/* No pill row here: the row that opened this panel is directly above
            it showing the identical three pills. */}
        <div className="max-w-[600px]">
          <h3 className="serif text-[21px]">{level.title}</h3>
          <p className="mt-2 text-[14.5px] leading-[1.6] text-[var(--ink-2)]">
            {level.summary}
          </p>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {concepts.map((c) =>
              c ? (
                <Tag key={c.id} tone="neutral" font="sans">
                  {c.name}
                </Tag>
              ) : null,
            )}
          </div>
        </div>

        <div className="flex w-full shrink-0 flex-col items-center justify-center gap-4 md:w-[212px]">
          {played ? (
            <div className="w-full">
              <div className="flex items-baseline justify-between gap-3 text-[13px]">
                <span className="text-[var(--ink-3)]">Best result</span>
                <span className="font-medium text-[var(--ink)]">
                  {Math.round((progress?.bestAccuracy ?? 0) * 100)}%
                </span>
              </div>
              <Meter value={progress?.bestAccuracy ?? 0} className="mt-2" />
              <p className="mt-2.5 flex items-center gap-1.5 text-[12.5px] text-[var(--linked)]">
                <Check className="h-3 w-3" />
                Completed {progress?.completions ?? 1}{" "}
                {(progress?.completions ?? 1) === 1 ? "time" : "times"}
              </p>
            </div>
          ) : null}

          {/* A level can always be run again. Practice that can only happen once
              is not practice, and the record keeps the best attempt. */}
          <Button
            className="w-full"
            onClick={() => router.push(`/session/${level.id}`)}
          >
            {played ? "Retake level" : "Start level"}
            <ArrowRight />
          </Button>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer text-[13px] text-[var(--ink-3)] underline decoration-[var(--rule-2)] underline-offset-4 transition-colors hover:text-[var(--ink)] hover:decoration-[var(--ink)]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
