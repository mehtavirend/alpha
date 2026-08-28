"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import type { Level, Module } from "@/content/types";
import { getConcept } from "@/content";
import { levelStatus, moduleStats, type LevelStatus } from "@/lib/progression";
import type { LevelProgress } from "@/store/progress";
import type { ReviewQueue } from "@/lib/reviewQueue";
import {
  ArrowRight,
  Button,
  Check,
  Grade,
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

export function ModuleRow({
  module: mod,
  index,
  levels,
  reviewQueue,
  currentLevelId,
  selectedLevelId,
  onSelect,
}: {
  module: Module;
  index: number;
  levels: Record<string, LevelProgress>;
  reviewQueue: ReviewQueue;
  currentLevelId?: string;
  selectedLevelId: string | null;
  onSelect: (levelId: string | null) => void;
}) {
  const stats = moduleStats(mod, levels);
  const ordered = [...mod.levels].sort((a, b) => a.index - b.index);
  const selected = ordered.find((l) => l.id === selectedLevelId);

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
          <div className="mono flex items-baseline justify-between text-[11.5px] text-[var(--ink-3)]">
            <span>
              <span className="text-[var(--ink)]">{stats.cleared}</span> / {stats.total} levels
            </span>
            <Grade count={Math.round((stats.stars / Math.max(1, stats.maxStars)) * 3)} />
          </div>
          <Meter value={stats.ratio} className="mt-2.5" color={mod.accent} />
          <div className="mono mt-2.5 text-[11px] text-[var(--ink-3)]">
            {mod.concepts.length} concepts ·{" "}
            {mod.levels.reduce((n, l) => n + l.questions.length, 0)} questions
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--rule)] bg-[var(--sheet-2)] px-5 py-5 md:px-8">
        <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:auto-rows-fr xl:grid-cols-4">
          {ordered.map((level) => (
            <LevelTile
              key={level.id}
              level={level}
              status={levelStatus(level, levels)}
              progress={levels[level.id]}
              isCurrent={level.id === currentLevelId}
              isSelected={level.id === selectedLevelId}
              accent={mod.accent}
              onSelect={onSelect}
            />
          ))}
        </ul>

        <AnimatePresence initial={false}>
          {selected ? (
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <LevelDetail
                level={selected}
                progress={levels[selected.id]}
                status={levelStatus(selected, levels)}
                reviewCount={Object.values(reviewQueue).filter(
                  (item) => item.levelId === selected.id,
                ).length}
                onClose={() => onSelect(null)}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </section>
  );
}

function LevelTile({
  level,
  status,
  progress,
  isCurrent,
  isSelected,
  accent,
  onSelect,
}: {
  level: Level;
  status: LevelStatus;
  progress?: LevelProgress;
  isCurrent: boolean;
  isSelected: boolean;
  accent: string;
  onSelect: (id: string | null) => void;
}) {
  const locked = status === "locked";
  const cleared = status === "complete" || status === "perfect";

  return (
    <li className="h-full">
      <button
        type="button"
        disabled={locked}
        onClick={() => onSelect(isSelected ? null : level.id)}
        aria-current={isCurrent ? "step" : undefined}
        aria-expanded={isSelected}
        className={cx(
          "group flex h-full w-full items-start gap-3 rounded-[var(--radius-sm)] border px-3.5 py-3 text-left transition-all duration-150",
          locked
            ? "cursor-default border-dashed border-[var(--rule-2)] bg-transparent"
            : "cursor-pointer border-[var(--rule)] bg-[var(--sheet)] hover:border-[var(--ink-3)]",
          isSelected && !locked && "border-[var(--navy)]",
          isCurrent && !isSelected && !locked && "border-[var(--navy)]",
        )}
      >
        <span
          className={cx(
            "mono mt-[1px] flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-[5px] text-[11px]",
            cleared && "text-white",
            !cleared && !locked && "border border-[var(--rule-2)] text-[var(--ink-2)]",
            locked && "text-[var(--ink-3)]",
          )}
          style={cleared ? { background: accent, color: "#0d1117" } : undefined}
        >
          {cleared ? <Check className="h-3.5 w-3.5" /> : locked ? <Lock /> : String(level.index).padStart(2, "0")}
        </span>

        <span className="min-w-0 flex-1">
          <span
            className={cx(
              "block text-[13.5px] font-medium leading-[1.35]",
              locked ? "text-[var(--ink-3)]" : "text-[var(--ink)]",
            )}
          >
            {level.title}
          </span>
          <span className="mono mt-1 block text-[10.5px] text-[var(--ink-3)]">
            {isCurrent && !cleared
              ? "Current"
              : cleared
                ? `${Math.round((progress?.bestAccuracy ?? 0) * 100)}% best`
                : locked
                  ? "Locked"
                  : DIFFICULTY_LABEL[level.difficulty]}
            {" · "}
            {level.questions.length} questions
          </span>
        </span>
      </button>
    </li>
  );
}

function LevelDetail({
  level,
  progress,
  status,
  reviewCount,
  onClose,
}: {
  level: Level;
  progress?: LevelProgress;
  status: LevelStatus;
  reviewCount: number;
  onClose: () => void;
}) {
  const router = useRouter();
  const played = (progress?.completions ?? 0) > 0;
  const concepts = [...new Set(level.questions.flatMap((q) => q.concepts))]
    .map((id) => getConcept(id))
    .filter(Boolean);

  return (
    <div className="sheet mt-4 px-5 py-5 md:px-7 md:py-6">
      <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between md:gap-12">
        <div className="max-w-[600px]">
          <div className="mono flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--ink-3)]">
            <span>Level {String(level.index).padStart(2, "0")}</span>
            <span className="h-3 w-px bg-[var(--rule-2)]" aria-hidden />
            <span>{DIFFICULTY_LABEL[level.difficulty]}</span>
            <span className="h-3 w-px bg-[var(--rule-2)]" aria-hidden />
            <span>{level.questions.length} questions</span>
          </div>

          <h3 className="serif mt-2.5 text-[21px]">{level.title}</h3>
          <p className="mt-2 text-[14.5px] leading-[1.6] text-[var(--ink-2)]">
            {level.summary}
          </p>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {concepts.map((c) =>
              c ? (
                <Tag key={c.id} tone="quiet">
                  {c.name}
                </Tag>
              ) : null,
            )}
          </div>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-4 md:w-[212px]">
          {played ? (
            <div className="w-full">
              <div className="mono flex items-baseline justify-between text-[11px] text-[var(--ink-3)]">
                <span>First result</span>
                <span className="text-[var(--ink)]">
                  {Math.round((progress?.bestAccuracy ?? 0) * 100)}%
                </span>
              </div>
              <Meter value={progress?.bestAccuracy ?? 0} className="mt-2" />
              <div className="mono mt-2.5 flex items-center justify-between text-[11px] text-[var(--ink-3)]">
                <span>
                  Completed
                </span>
                <Grade count={progress?.stars ?? 0} />
              </div>
            </div>
          ) : (
            <p className="mono text-[11px] leading-relaxed text-[var(--ink-3)]">
              {status === "available" ? "Not attempted" : "In progress"} · about{" "}
              {Math.max(2, Math.round(level.questions.length * 0.8))} min
            </p>
          )}

          {played ? (
            <>
              <div className="flex h-10 w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--linked)] bg-[var(--linked-soft)] text-[13px] font-semibold text-[var(--linked)]">
                <Check className="h-3.5 w-3.5" />
                Completed
              </div>
              {reviewCount > 0 ? (
                <Link href="/practice" className="w-full">
                  <Button variant="outline" className="w-full">
                    Weakness review · {reviewCount}
                    <ArrowRight />
                  </Button>
                </Link>
              ) : null}
            </>
          ) : (
            <Button
              className="w-full"
              onClick={() => router.push(`/session/${level.id}`)}
            >
              Start level
              <ArrowRight />
            </Button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="mono cursor-pointer text-[11px] text-[var(--ink-3)] transition-colors hover:text-[var(--ink)]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
