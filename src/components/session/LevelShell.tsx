"use client";

import Link from "next/link";
import type { Level } from "@/content/types";
import { Check, Cross, Lock, cx } from "@/components/ui/primitives";

export type LevelStage = "fundamentals" | "applications" | "quiz";
export type LevelQuestionState = "locked" | "unanswered" | "current" | "correct" | "incorrect";

export function LevelShell({
  crumbs, moduleName, level, activeStage, completedStages, lockedStages, lessonStages, questionStates,
  canNavigateLessons, onSelectStage, feedbackOpen, children, footer,
}: {
  crumbs: string[];
  moduleName: string;
  level: Level;
  activeStage: LevelStage;
  completedStages: Set<LevelStage>;
  /** Stages the student has not reached yet. They render locked and inert. */
  lockedStages: Set<LevelStage>;
  lessonStages: Array<[LevelStage, string]>;
  questionStates: Record<string, LevelQuestionState>;
  canNavigateLessons: boolean;
  onSelectStage: (stage: LevelStage) => void;
  feedbackOpen: boolean;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <LevelHeader crumbs={crumbs} />
      <MobileStages activeStage={activeStage} completedStages={completedStages} lessonStages={lessonStages} />
      <main className={cx(
        "mx-auto flex w-full max-w-[1240px] flex-1 gap-10 px-5 pt-7 md:px-10 md:pt-10",
        feedbackOpen ? "pb-[420px]" : "pb-[150px]",
      )}>
        <LevelRail
          moduleName={moduleName} level={level} activeStage={activeStage}
          completedStages={completedStages} lockedStages={lockedStages}
          lessonStages={lessonStages} questionStates={questionStates}
          canNavigateLessons={canNavigateLessons} onSelectStage={onSelectStage}
        />
        <div className="min-w-0 flex-1">{children}</div>
      </main>
      {footer}
    </div>
  );
}

function LevelHeader({ crumbs }: { crumbs: string[] }) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--rule)] bg-[var(--desk)]/92 backdrop-blur-md">
      <div className="mx-auto flex h-[58px] w-full max-w-[1240px] items-center gap-4 px-5 md:px-10">
        <Link href="/learn" aria-label="Leave level" className="-ml-1.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--ink-3)] transition-colors hover:bg-[var(--desk-2)] hover:text-[var(--ink)]">
          <Cross />
        </Link>
        <nav aria-label="Breadcrumb" className="min-w-0">
          <ol className="flex min-w-0 items-center gap-2">
            {crumbs.map((crumb, index) => (
              <li key={crumb} className="flex min-w-0 items-center gap-2">
                {index > 0 ? <span className="hidden text-[var(--rule-2)] sm:inline">›</span> : null}
                <span className={cx("truncate text-[13px]", index === crumbs.length - 1 ? "text-[var(--ink)]" : "hidden text-[var(--ink-3)] sm:inline")}>{crumb}</span>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </header>
  );
}

function MobileStages({ activeStage, completedStages, lessonStages }: { activeStage: LevelStage; completedStages: Set<LevelStage>; lessonStages: Array<[LevelStage, string]> }) {
  const stages: Array<[LevelStage, string]> = [...lessonStages, ["quiz", "Quiz"]];
  return (
    <div className="border-b border-[var(--rule)] bg-[var(--sheet)] px-5 py-2.5 lg:hidden">
      <ol className="mx-auto flex max-w-[760px] items-center gap-2">
        {stages.map(([stage, label], index) => (
          <li key={stage} className={cx("flex min-w-0 flex-1 items-center gap-2 text-[11.5px]", stage === activeStage ? "font-medium text-[var(--navy)]" : "text-[var(--ink-3)]")}>
            <StepNumber value={index + 1} active={stage === activeStage} complete={completedStages.has(stage)} />
            <span className="truncate">{label}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function LevelRail({
  moduleName, level, activeStage, completedStages, lockedStages, lessonStages, questionStates, canNavigateLessons, onSelectStage,
}: {
  moduleName: string;
  level: Level;
  activeStage: LevelStage;
  completedStages: Set<LevelStage>;
  lockedStages: Set<LevelStage>;
  lessonStages: Array<[LevelStage, string]>;
  questionStates: Record<string, LevelQuestionState>;
  canNavigateLessons: boolean;
  onSelectStage: (stage: LevelStage) => void;
}) {
  const stages: Array<[LevelStage, string]> = [...lessonStages, ["quiz", "Quiz"]];
  // The rail stops above the fixed action bar, so the last card's border is
  // never clipped by the scroll edge.
  return (
    <aside className="sticky top-[70px] hidden max-h-[calc(100vh-150px)] w-[282px] shrink-0 self-start overflow-y-auto pb-4 pr-3 lg:block">
      <div className="rounded-[10px] border border-[var(--rule)] px-3.5 py-3">
        <p className="mono text-[10.5px] text-[var(--ink-3)]">{moduleName}</p>
        <h1 className="serif mt-1.5 text-[20px] leading-[1.25]">{level.title}</h1>
      </div>
      <ol className="mt-3 space-y-2">
        {stages.map(([stage, label], index) => {
          const active = stage === activeStage;
          const complete = completedStages.has(stage);
          const locked = lockedStages.has(stage);
          const enabled = !locked && (stage !== "quiz" ? canNavigateLessons : activeStage === "quiz");
          return (
            <li
              key={stage}
              className={cx(
                // Bordered so each stage reads as its own component, but on the
                // desk rather than filled white: the rail is an outline, not a
                // stack of sheets competing with the lesson beside it.
                "rounded-[10px] border transition-colors",
                active ? "border-[var(--navy)]" : "border-[var(--rule)]",
                locked && "border-dashed",
              )}
            >
              <button type="button" disabled={!enabled} onClick={() => enabled && onSelectStage(stage)} className={cx(
                "flex min-h-11 w-full items-center gap-3 px-3 py-2.5 text-left text-[13px] transition-colors",
                active ? "text-[var(--ink)]" : "text-[var(--ink-3)]",
                enabled && !active && "cursor-pointer hover:text-[var(--ink)]",
                !enabled && "cursor-default",
              )}>
                <StepNumber value={index + 1} active={active} complete={complete} locked={locked} />
                <span className="flex-1">{label}</span>
                {locked ? <Lock className="h-3.5 w-3.5" /> : null}
              </button>
              {stage === "quiz" ? (
                <ol className="mb-2.5 ml-8 border-l border-[var(--rule)] pl-3 pr-3">
                  {level.questions.map((question, questionIndex) => (
                    <QuestionRow key={question.id} label={`Question ${String(questionIndex + 1).padStart(2, "0")}`} state={questionStates[question.id] ?? "locked"} />
                  ))}
                </ol>
              ) : null}
            </li>
          );
        })}
      </ol>
    </aside>
  );
}

function QuestionRow({ label, state }: { label: string; state: LevelQuestionState }) {
  const active = state === "current";
  return (
    <li className={cx("relative flex min-h-8 items-center gap-2 border-b border-[var(--rule)] py-1.5 pl-3 text-[11.5px] last:border-b-0", active ? "font-medium text-[var(--ink)]" : "text-[var(--ink-3)]")}>
      {active ? <span aria-hidden className="absolute inset-y-1 left-0 w-0.5 rounded-full bg-[var(--navy)]" /> : null}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {state === "correct" ? <Check className="h-3 w-3 shrink-0 text-[var(--linked)]" /> : null}
      {state === "incorrect" ? <Cross className="h-3 w-3 shrink-0 text-[var(--flag)]" /> : null}
      {state === "locked" ? <Lock className="h-3 w-3 shrink-0" /> : null}
    </li>
  );
}

function StepNumber({ value, active, complete, locked }: { value: number; active: boolean; complete: boolean; locked?: boolean }) {
  return (
    <span className={cx(
      "mono flex h-6 w-6 shrink-0 items-center justify-center rounded-[5px] border text-[10px]",
      active && "border-[var(--navy)] bg-[var(--navy)] text-white",
      !active && complete && "border-[var(--linked)] bg-[var(--linked-soft)] text-[var(--linked)]",
      !active && !complete && !locked && "border-[var(--rule-2)] text-[var(--ink-3)]",
      !active && !complete && locked && "border-dashed border-[var(--rule-2)] text-[var(--ink-3)] opacity-70",
    )}>
      {String(value).padStart(2, "0")}
    </span>
  );
}
