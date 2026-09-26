"use client";

import Link from "next/link";
import type { Level, Question } from "@/content/types";
import type { LevelFlowStep } from "@/content/levelFlow";
import { Check, Cross, Lock, cx } from "@/components/ui/primitives";

export type LevelQuestionState = "locked" | "current" | "correct" | "incorrect";

/** One rail card: a concept's read+quiz pair, a read-only concept, or the Interview pair. */
interface RailGroup {
  id: string;
  label: string;
  /** All step ids this card represents; a card is active/complete based on all of them. */
  stepIds: string[];
  /** Nested question rows, empty for a read-only card with no quiz following it. */
  questions: Question[];
}

function buildRailGroups(flow: LevelFlowStep[]): RailGroup[] {
  const groups: RailGroup[] = [];
  for (let i = 0; i < flow.length; i++) {
    const step = flow[i];
    if (step.kind === "read") {
      const next = flow[i + 1];
      if (next?.kind === "quiz" && next.concept.id === step.concept.id) {
        groups.push({ id: step.id, label: step.concept.name, stepIds: [step.id, next.id], questions: next.questions });
        i++;
      } else {
        groups.push({ id: step.id, label: step.concept.name, stepIds: [step.id], questions: [] });
      }
    } else if (step.kind === "interview-read") {
      groups.push({ id: step.id, label: "Interview applications", stepIds: [step.id], questions: [] });
    } else if (step.kind === "interview-quiz") {
      groups.push({ id: step.id, label: "Interview questions", stepIds: [step.id], questions: step.questions });
    }
  }
  return groups;
}

export function LevelShell({
  crumbs,
  moduleName,
  level,
  flow,
  activeStepId,
  lockedStepIds,
  completedStepIds,
  questionStates,
  onSelectStep,
  onSelectQuestion,
  feedbackOpen,
  children,
  footer,
}: {
  crumbs: string[];
  moduleName: string;
  level: Level;
  flow: LevelFlowStep[];
  activeStepId: string;
  /** Steps not reached yet. They render locked and inert. */
  lockedStepIds: Set<string>;
  /** Steps already passed, for the checkmark on the step number. */
  completedStepIds: Set<string>;
  questionStates: Record<string, LevelQuestionState>;
  onSelectStep: (stepId: string) => void;
  onSelectQuestion: (questionId: string) => void;
  feedbackOpen: boolean;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  const groups = buildRailGroups(flow);
  return (
    <div className="flex min-h-screen flex-col">
      <LevelHeader crumbs={crumbs} />
      <MobileStages groups={groups} activeStepId={activeStepId} completedStepIds={completedStepIds} />
      <main className={cx(
        "mx-auto flex w-full max-w-[1240px] flex-1 gap-10 px-5 pt-7 md:px-10 md:pt-10",
        feedbackOpen ? "pb-[420px]" : "pb-[150px]",
      )}>
        <LevelRail
          moduleName={moduleName} level={level} groups={groups} activeStepId={activeStepId}
          lockedStepIds={lockedStepIds} completedStepIds={completedStepIds} questionStates={questionStates}
          onSelectStep={onSelectStep} onSelectQuestion={onSelectQuestion}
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

function MobileStages({
  groups,
  activeStepId,
  completedStepIds,
}: {
  groups: RailGroup[];
  activeStepId: string;
  completedStepIds: Set<string>;
}) {
  return (
    <div className="border-b border-[var(--rule)] bg-[var(--sheet)] px-5 py-2.5 lg:hidden">
      <ol className="mx-auto flex max-w-[760px] items-center gap-2 overflow-x-auto">
        {groups.map((group, index) => {
          const active = group.stepIds.includes(activeStepId);
          const complete = group.stepIds.every((id) => completedStepIds.has(id));
          return (
            <li key={group.id} className={cx("flex min-w-0 flex-1 items-center gap-2 text-[11.5px]", active ? "font-medium text-[var(--navy)]" : "text-[var(--ink-3)]")}>
              <StepNumber value={index + 1} active={active} complete={complete} />
              <span className="truncate">{group.label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function LevelRail({
  moduleName,
  level,
  groups,
  activeStepId,
  lockedStepIds,
  completedStepIds,
  questionStates,
  onSelectStep,
  onSelectQuestion,
}: {
  moduleName: string;
  level: Level;
  groups: RailGroup[];
  activeStepId: string;
  lockedStepIds: Set<string>;
  completedStepIds: Set<string>;
  questionStates: Record<string, LevelQuestionState>;
  onSelectStep: (stepId: string) => void;
  onSelectQuestion: (questionId: string) => void;
}) {
  // The rail stops above the fixed action bar, so the last card's border is
  // never clipped by the scroll edge.
  return (
    <aside className="sticky top-[70px] hidden max-h-[calc(100vh-150px)] w-[282px] shrink-0 self-start overflow-y-auto pb-4 pr-3 lg:block">
      <div className="rounded-[10px] border border-[var(--rule)] px-3.5 py-3">
        <p className="mono text-[10.5px] text-[var(--ink-3)]">{moduleName}</p>
        <h1 className="serif mt-1.5 text-[20px] leading-[1.25]">{level.title}</h1>
      </div>
      <ol className="mt-3 space-y-2">
        {groups.map((group, index) => {
          const active = group.stepIds.includes(activeStepId);
          const complete = group.stepIds.every((id) => completedStepIds.has(id));
          const locked = lockedStepIds.has(group.stepIds[0]);
          const enabled = !locked;
          return (
            <li
              key={group.id}
              className={cx(
                // Bordered so each step reads as its own component, but on the
                // desk rather than filled white: the rail is an outline, not a
                // stack of sheets competing with the lesson beside it.
                "rounded-[10px] border transition-colors",
                active ? "border-[var(--navy)]" : "border-[var(--rule)]",
                locked && "border-dashed",
              )}
            >
              <button type="button" disabled={!enabled} onClick={() => enabled && onSelectStep(group.stepIds[0])} className={cx(
                "flex min-h-11 w-full items-center gap-3 px-3 py-2.5 text-left text-[13px] transition-colors",
                active ? "text-[var(--ink)]" : "text-[var(--ink-3)]",
                enabled && !active && "cursor-pointer hover:text-[var(--ink)]",
                !enabled && "cursor-default",
              )}>
                <StepNumber value={index + 1} active={active} complete={complete} locked={locked} />
                <span className="flex-1">{group.label}</span>
                {locked ? <Lock className="h-3.5 w-3.5" /> : null}
              </button>
              {group.questions.length > 0 ? (
                <ol className="mb-2.5 ml-8 border-l border-[var(--rule)] pl-3 pr-3">
                  {group.questions.map((question, questionIndex) => (
                    <QuestionRow
                      key={question.id}
                      label={`Question ${String(questionIndex + 1).padStart(2, "0")}`}
                      state={questionStates[question.id] ?? "locked"}
                      onSelect={() => onSelectQuestion(question.id)}
                    />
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

function QuestionRow({
  label,
  state,
  onSelect,
}: {
  label: string;
  state: LevelQuestionState;
  onSelect: () => void;
}) {
  const active = state === "current";
  const reviewable = state === "correct" || state === "incorrect" || state === "current";
  return (
    <li className="relative border-b border-[var(--rule)] last:border-b-0">
      {active ? <span aria-hidden className="absolute inset-y-1 left-0 w-0.5 rounded-full bg-[var(--navy)]" /> : null}
      <button
        type="button"
        disabled={!reviewable}
        onClick={onSelect}
        className={cx(
          "flex min-h-8 w-full items-center gap-2 py-1.5 pl-3 text-left text-[11.5px] transition-colors",
          active ? "font-medium text-[var(--ink)]" : "text-[var(--ink-3)]",
          reviewable && !active && "cursor-pointer hover:text-[var(--ink)]",
          !reviewable && "cursor-default",
        )}
      >
        <span className="min-w-0 flex-1 truncate">{label}</span>
        {state === "correct" ? <Check className="h-3 w-3 shrink-0 text-[var(--linked)]" /> : null}
        {state === "incorrect" ? <Cross className="h-3 w-3 shrink-0 text-[var(--flag)]" /> : null}
        {state === "locked" ? <Lock className="h-3 w-3 shrink-0" /> : null}
      </button>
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
