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
  Meter,
  ScoreMarks,
  Tag,
  cx,
} from "@/components/ui/primitives";

const DIFFICULTY_LABEL: Record<string, string> = {
  fundamentals: "Fundamentals",
  core: "Core",
  advanced: "Advanced",
  interview: "Interview",
};

export function ModuleRow({
  module: mod,
  index,
  levels,
  currentLevelId,
  selectedLevelId,
  onSelect,
}: {
  module: Module;
  index: number;
  levels: Record<string, LevelProgress>;
  currentLevelId?: string;
  selectedLevelId: string | null;
  onSelect: (levelId: string | null) => void;
}) {
  const stats = moduleStats(mod, levels);
  const ordered = [...mod.levels].sort((a, b) => a.index - b.index);
  const selected = ordered.find((l) => l.id === selectedLevelId);

  return (
    <section className="border-t border-[var(--rule)] py-14">
      <div className="flex items-start justify-between gap-16">
        <div className="max-w-[520px]">
          <div className="mono mb-3 text-[11px] tracking-[0.13em] text-[var(--ink-4)]">
            {String(index + 1).padStart(2, "0")}
          </div>
          <h2 className="tight text-[27px] font-semibold">{mod.name}</h2>
          <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[var(--ink-2)]">
            {mod.description}
          </p>
        </div>

        <div className="w-[236px] shrink-0 pt-9">
          <div className="mono flex items-baseline justify-between text-[11.5px] text-[var(--ink-3)]">
            <span>
              <span className="text-[var(--ink)]">{stats.cleared}</span> / {stats.total} levels
            </span>
            <ScoreMarks count={Math.round((stats.stars / Math.max(1, stats.maxStars)) * 3)} />
          </div>
          <Meter value={stats.ratio} className="mt-3" />
          <div className="mono mt-3 text-[11px] text-[var(--ink-4)]">
            {mod.concepts.length} concepts ·{" "}
            {mod.levels.reduce((n, l) => n + l.questions.length, 0)} questions
          </div>
        </div>
      </div>

      <div className="mt-12">
        <LevelRail
          levels={ordered}
          progress={levels}
          currentLevelId={currentLevelId}
          selectedLevelId={selectedLevelId}
          onSelect={onSelect}
        />
      </div>

      <AnimatePresence initial={false}>
        {selected ? (
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <LevelDetail
              level={selected}
              progress={levels[selected.id]}
              status={levelStatus(selected, levels)}
              onClose={() => onSelect(null)}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

function LevelRail({
  levels,
  progress,
  currentLevelId,
  selectedLevelId,
  onSelect,
}: {
  levels: Level[];
  progress: Record<string, LevelProgress>;
  currentLevelId?: string;
  selectedLevelId: string | null;
  onSelect: (id: string | null) => void;
}) {
  return (
    <div className="relative">
      {/* Spine: one hairline running behind every marker. */}
      <div
        className="absolute left-0 right-0 top-[19px] h-px bg-[var(--rule)]"
        aria-hidden
      />
      <ol className="relative flex items-start">
        {levels.map((level) => {
          const status = levelStatus(level, progress);
          const p = progress[level.id];
          const isCurrent = level.id === currentLevelId;
          const isSelected = level.id === selectedLevelId;
          const locked = status === "locked";
          const cleared = status === "complete" || status === "perfect";

          return (
            <li key={level.id} className="min-w-0 flex-1">
              <button
                type="button"
                disabled={locked}
                onClick={() => onSelect(isSelected ? null : level.id)}
                aria-current={isCurrent ? "step" : undefined}
                className={cx(
                  "group flex w-full flex-col items-start gap-3 pr-6 text-left",
                  locked ? "cursor-default" : "cursor-pointer",
                )}
              >
                <span
                  className={cx(
                    "mono relative flex h-[38px] w-[38px] items-center justify-center rounded-[7px] text-[12.5px] transition-all duration-150",
                    cleared && "bg-[var(--accent)] text-white",
                    !cleared &&
                      !locked &&
                      "border bg-[var(--surface)] text-[var(--ink)] group-hover:border-[var(--ink)]",
                    !cleared && !locked && isCurrent
                      ? "border-[var(--ink)] font-medium"
                      : !cleared && !locked
                        ? "border-[var(--rule-strong)]"
                        : "",
                    locked &&
                      "border border-dashed border-[var(--rule-strong)] bg-[var(--paper)] text-[var(--ink-4)]",
                    // The expanded panel below already signals selection; the
                    // marker only needs to firm up, not grow a second outline.
                    isSelected && !cleared && !locked && "border-[var(--ink)]",
                    isSelected && cleared && "shadow-[0_0_0_3px_var(--accent-soft)]",
                  )}
                >
                  {cleared ? (
                    <CheckMark />
                  ) : locked ? (
                    <LockMark />
                  ) : (
                    String(level.index).padStart(2, "0")
                  )}
                </span>

                <span className="w-full pr-2">
                  <span
                    className={cx(
                      "block text-[13.5px] font-medium leading-[1.35] transition-colors",
                      locked
                        ? "text-[var(--ink-4)]"
                        : "text-[var(--ink)] group-hover:text-[var(--accent)]",
                    )}
                  >
                    {level.title}
                  </span>
                  <span
                    className={cx(
                      "mono mt-1.5 block text-[10.5px] uppercase tracking-[0.1em]",
                      isCurrent && !cleared
                        ? "text-[var(--accent)]"
                        : "text-[var(--ink-4)]",
                    )}
                  >
                    {isCurrent && !cleared
                      ? "Current"
                      : cleared
                        ? `${Math.round((p?.bestAccuracy ?? 0) * 100)}% best`
                        : locked
                          ? "Locked"
                          : DIFFICULTY_LABEL[level.difficulty]}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function LevelDetail({
  level,
  progress,
  status,
  onClose,
}: {
  level: Level;
  progress?: LevelProgress;
  status: LevelStatus;
  onClose: () => void;
}) {
  const router = useRouter();
  const played = (progress?.completions ?? 0) > 0;
  const concepts = [...new Set(level.questions.flatMap((q) => q.concepts))]
    .map((id) => getConcept(id))
    .filter(Boolean);

  return (
    <div className="mt-10 rounded-[var(--radius)] border border-[var(--rule)] bg-[var(--surface)]">
      <div className="flex items-start justify-between gap-14 px-8 py-7">
        <div className="max-w-[560px]">
          <div className="mono flex items-center gap-3 text-[11px] uppercase tracking-[0.12em] text-[var(--ink-3)]">
            <span>Level {String(level.index).padStart(2, "0")}</span>
            <span className="h-3 w-px bg-[var(--rule-strong)]" />
            <span>{DIFFICULTY_LABEL[level.difficulty]}</span>
            <span className="h-3 w-px bg-[var(--rule-strong)]" />
            <span>{level.questions.length} questions</span>
          </div>

          <h3 className="tight mt-3 text-[20px] font-semibold">{level.title}</h3>
          <p className="mt-2 text-[14.5px] leading-[1.6] text-[var(--ink-2)]">
            {level.summary}
          </p>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {concepts.map((c) =>
              c ? (
                <Tag key={c.id} tone="quiet">
                  {c.name}
                </Tag>
              ) : null,
            )}
          </div>
        </div>

        <div className="flex w-[220px] shrink-0 flex-col items-end gap-4">
          {played ? (
            <div className="w-full">
              <div className="mono flex items-baseline justify-between text-[11px] text-[var(--ink-3)]">
                <span>Best run</span>
                <span className="text-[var(--ink)]">
                  {Math.round((progress?.bestAccuracy ?? 0) * 100)}%
                </span>
              </div>
              <Meter value={progress?.bestAccuracy ?? 0} className="mt-2" />
              <div className="mono mt-3 flex items-center justify-between text-[11px] text-[var(--ink-4)]">
                <span>{progress?.completions} completions</span>
                <ScoreMarks count={progress?.stars ?? 0} />
              </div>
            </div>
          ) : (
            <p className="mono text-right text-[11px] leading-relaxed text-[var(--ink-4)]">
              {status === "available" ? "Not attempted" : "In progress"}
              <br />~{Math.max(2, Math.round(level.questions.length * 0.8))} min
            </p>
          )}

          <Button
            className="w-full pr-5"
            onClick={() => router.push(`/session/${level.id}`)}
          >
            {played ? "Practice again" : "Start level"}
            <ArrowRight />
          </Button>
          <button
            type="button"
            onClick={onClose}
            className="mono text-[11px] uppercase tracking-[0.11em] text-[var(--ink-4)] transition-colors hover:text-[var(--ink-2)]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function CheckMark() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M3.5 8.4l3 3 6-6.8"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LockMark() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden>
      <rect x="3.5" y="7" width="9" height="6" rx="1.4" stroke="currentColor" strokeWidth="1.3" />
      <path d="M5.8 7V5.4a2.2 2.2 0 014.4 0V7" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}
