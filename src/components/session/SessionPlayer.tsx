"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import type { Question } from "@/content/types";
import { rebuttalFor } from "@/lib/grade";
import { useSession } from "@/lib/useSession";
import { useProgress, starsFor, BONUS_PER_XP } from "@/store/progress";
import type { ConceptMastery } from "@/lib/mastery";
import {
  ArrowRight,
  Button,
  Check,
  Cross,
  Lock,
  ProMark,
  bonus,
  cx,
  formatClock,
  useHydrated,
} from "@/components/ui/primitives";
import { QuestionCard, KIND_LABEL } from "./QuestionCard";
import { getConcept, getLevel } from "@/content";
import { SessionResults } from "./SessionResults";
import { usePlan } from "@/components/auth/Providers";
import { isModuleUnlocked, type Plan } from "@/lib/plan";

export function SessionPlayer({
  questions,
  levelId,
  title,
  crumbs,
  mode,
  sourceQuestionIds = {},
}: {
  questions: Question[];
  /** Used to tag the answer log and review items. */
  levelId: string;
  title: string;
  /** Breadcrumb trail, coarse to fine. */
  crumbs: string[];
  mode: "level" | "review";
  sourceQuestionIds?: Record<string, string>;
}) {
  const router = useRouter();
  const plan = usePlan();
  const session = useSession(questions, levelId, mode, sourceQuestionIds);
  const completeLevel = useProgress((s) => s.completeLevel);
  const hydrated = useHydrated();
  const priorCompletion = useProgress((s) => s.levels[levelId]?.completions ?? 0);
  const reviewQueue = useProgress((s) => s.reviewQueue);

  // Snapshot mastery at session start so the results screen can show movement.
  const beforeRef = useRef<Record<string, ConceptMastery>>(useProgress.getState().mastery);
  const committed = useRef(false);
  const [stars, setStars] = useState(0);
  const elapsed = useElapsed(session.phase !== "done");

  useEffect(() => {
    if (
      mode === "level" &&
      hydrated &&
      priorCompletion > 0 &&
      !committed.current
    ) {
      router.replace("/learn");
    }
  }, [hydrated, mode, priorCompletion, router]);

  useEffect(() => {
    if (session.phase !== "done" || committed.current) return;
    committed.current = true;
    if (mode === "level") {
      setStars(completeLevel(levelId, session.accuracy).stars);
    } else {
      setStars(starsFor(session.accuracy));
    }
  }, [session.phase, session.accuracy, mode, levelId, completeLevel]);

  // Desktop keyboard flow: letter or digit picks an option, Enter checks and continues.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (session.phase === "done") return;
      const target = e.target as HTMLElement | null;
      const typing = target?.tagName === "INPUT" || target?.tagName === "TEXTAREA";

      if (e.key === "Enter") {
        e.preventDefault();
        if (session.phase === "feedback") session.advance();
        else if (session.canSubmit) session.submit();
        return;
      }
      if (typing || session.phase !== "answering") return;

      const q = session.question;
      if (q.kind !== "choice" && q.kind !== "multi") return;

      const digit = Number(e.key);
      const letter = /^[a-zA-Z]$/.test(e.key)
        ? e.key.toLowerCase().charCodeAt(0) - 96
        : NaN;
      const nth = Number.isInteger(digit) && digit >= 1 ? digit : letter;
      const option = Number.isInteger(nth) ? q.options[nth - 1] : undefined;
      if (!option) return;

      if (q.kind === "choice") {
        session.setAnswer({ kind: "choice", optionId: option.id });
      } else if (session.answer.kind === "multi") {
        const picked = new Set(session.answer.optionIds);
        if (picked.has(option.id)) picked.delete(option.id);
        else picked.add(option.id);
        session.setAnswer({ kind: "multi", optionIds: [...picked] });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [session]);

  if (session.phase === "done") {
    return (
      <SessionResults
        title={title}
        crumbs={crumbs}
        questions={questions}
        accuracy={session.accuracy}
        xpEarned={session.xpEarned}
        stars={stars}
        elapsed={elapsed}
        outcomes={session.outcomes}
        unresolvedReviewCount={Object.values(reviewQueue).filter((item) => {
          const level = getLevel(item.levelId);
          return !!level && isModuleUnlocked(plan, level.moduleId);
        }).length}
        mode={{ kind: mode, before: beforeRef.current }}
      />
    );
  }

  const correct = session.result?.correct;
  const rebuttal = session.result ? rebuttalFor(session.question, session.answer) : undefined;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-[var(--rule)] bg-[var(--desk)]/92 backdrop-blur-md">
        <div className="mx-auto flex h-[58px] w-full max-w-[1180px] items-center gap-4 px-5 md:px-10">
          <Link
            href="/learn"
            aria-label="Leave session"
            className="-ml-1.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--ink-3)] transition-colors hover:bg-[var(--desk-2)] hover:text-[var(--ink)]"
          >
            <Cross />
          </Link>
          <Breadcrumb crumbs={crumbs} />
          <span className="mono ml-auto shrink-0 text-[11.5px] text-[var(--ink-3)]">
            {formatClock(elapsed)}
          </span>
        </div>
      </header>

      <div
        className={cx(
          "mx-auto flex w-full max-w-[1180px] flex-1 gap-10 px-5 pt-8 md:px-10 md:pt-12",
          session.phase === "feedback" ? "pb-[420px]" : "pb-[160px]",
        )}
      >
        <Roster
          questions={questions}
          currentId={session.question.id}
          outcomes={session.outcomes}
          title={title}
          earned={session.xpEarned}
        />

        <div className="min-w-0 flex-1">
          <div
            className={cx(
              "mx-auto w-full",
              session.question.kind === "model" ? "max-w-[980px]" : "max-w-[760px]",
            )}
          >
            {/*
              Keyed on the question itself, not on progress, so that submitting
              an answer reveals correctness in place rather than replaying the
              Entrance only, with no AnimatePresence: an exit animation would gate
              the next question on an animation frame, and a throttled tab (one in
              the background, or mid-screenshot) can stall those indefinitely,
              leaving the session looking frozen.
            */}
            <motion.div
              key={session.question.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <QuestionCard
                question={session.question}
                answer={session.answer}
                onChange={session.setAnswer}
                result={session.result}
              />
            </motion.div>
          </div>
        </div>
      </div>

      <footer className="fixed inset-x-0 bottom-0 z-30">
        {session.phase === "feedback" ? (
          <FeedbackSheet
            correct={!!correct}
            explanation={session.question.explanation}
            rebuttal={rebuttal}
            hint={session.question.hint}
            earned={session.xpEarned}
            plan={plan}
          />
        ) : null}

        <div className="border-t border-[var(--rule)] bg-[var(--desk)]/95 backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-[1180px] items-center gap-4 px-5 py-3.5 md:gap-8 md:px-10">
            <div className="flex min-w-0 flex-1 items-center gap-3 md:gap-5">
              <div className="h-[6px] min-w-0 flex-1 overflow-hidden rounded-full bg-[var(--rule)]">
                <div
                  className="h-full rounded-full bg-[var(--navy)] transition-[width] duration-500 ease-out"
                  style={{
                    width: `${(session.answeredCount / Math.max(1, questions.length)) * 100}%`,
                  }}
                />
              </div>
              <span className="mono shrink-0 text-[12px] text-[var(--ink-3)]">
                <span className="text-[var(--ink)]">
                  {String(Math.min(session.answeredCount + 1, questions.length)).padStart(2, "0")}
                </span>
                {" / "}
                {String(questions.length).padStart(2, "0")}
              </span>
            </div>

            <span className="mono hidden shrink-0 text-[11px] text-[var(--ink-3)] lg:block">
              enter to {session.phase === "feedback" ? "continue" : "check"}
            </span>

            {session.phase === "feedback" ? (
              <Button className="w-[132px] shrink-0 md:w-[176px]" onClick={session.advance} autoFocus>
                Continue
                <ArrowRight />
              </Button>
            ) : (
              <Button
                className="w-[132px] shrink-0 md:w-[176px]"
                disabled={!session.canSubmit}
                onClick={session.submit}
              >
                Check
              </Button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

function Breadcrumb({ crumbs }: { crumbs: string[] }) {
  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex min-w-0 items-center gap-2">
        {crumbs.map((crumb, i) => (
          <li key={crumb} className="flex min-w-0 items-center gap-2">
            {i > 0 ? (
              <span className="hidden text-[var(--rule-2)] sm:inline" aria-hidden>
                ›
              </span>
            ) : null}
            <span
              className={cx(
                "truncate text-[13px]",
                i === crumbs.length - 1
                  ? "text-[var(--ink)]"
                  : "hidden text-[var(--ink-3)] sm:inline",
              )}
            >
              {crumb}
            </span>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * The session roster records the single permanent pass through the level.
 */
function Roster({
  questions,
  currentId,
  outcomes,
  title,
  earned,
}: {
  questions: Question[];
  currentId: string;
  outcomes: Record<string, boolean>;
  title: string;
  earned: number;
}) {
  return (
    <aside className="sticky top-[74px] hidden w-[246px] shrink-0 self-start lg:block">
      <h2 className="serif text-[19px] leading-[1.3]">{title}</h2>
      <p className="mono mt-2 flex items-baseline gap-3 text-[11px] text-[var(--ink-3)]">
        <span>{questions.length} questions</span>
        <span className="h-3 w-px bg-[var(--rule-2)]" aria-hidden />
        <span className="text-[var(--brass)]">{bonus(earned * BONUS_PER_XP)} banked</span>
      </p>

      <ol className="mt-6 border-t border-[var(--rule)]">
        {questions.map((q, i) => {
          const answered = q.id in outcomes;
          const wasRight = outcomes[q.id];
          const isCurrent = q.id === currentId;
          return (
            <li key={q.id} className="border-b border-[var(--rule)]">
              <div
                className={cx(
                  "flex items-center gap-3 py-2.5 pr-1",
                  isCurrent && "-mx-3 rounded-[var(--radius-sm)] bg-[var(--sheet)] px-3",
                )}
              >
                <span
                  className={cx(
                    "mono flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[5px] text-[10.5px]",
                    answered && wasRight && "bg-[var(--linked-soft)] text-[var(--linked)]",
                    answered && !wasRight && "bg-[var(--flag-soft)] text-[var(--flag)]",
                    !answered && isCurrent && "bg-[var(--navy)] text-white",
                    !answered && !isCurrent && "text-[var(--ink-3)]",
                  )}
                >
                  {answered ? (
                    wasRight ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <Cross className="h-3 w-3" />
                    )
                  ) : (
                    String(i + 1).padStart(2, "0")
                  )}
                </span>
                <span
                  className={cx(
                    "min-w-0 flex-1 truncate text-[12.5px]",
                    isCurrent ? "text-[var(--ink)]" : "text-[var(--ink-3)]",
                  )}
                  title={KIND_LABEL[q.kind]}
                >
                  {getConcept(q.concepts[0])?.name ?? KIND_LABEL[q.kind]}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}

function FeedbackSheet({
  correct,
  explanation,
  rebuttal,
  hint,
  earned,
  plan,
}: {
  correct: boolean;
  explanation: string;
  rebuttal?: string;
  hint?: string;
  earned: number;
  plan: Plan;
}) {
  return (
    <div className="animate-sheet-up mx-auto w-full max-w-[1180px] px-5 pb-3 md:px-10">
      <div
        className={cx(
          "sheet overflow-hidden border-l-[3px] px-5 py-4 md:px-7 md:py-5",
          correct ? "border-l-[var(--linked)]" : "border-l-[var(--flag)]",
        )}
      >
        <div className="flex items-center gap-2.5">
          <span
            className={cx(
              correct ? "text-[var(--linked)] animate-draw" : "text-[var(--flag)]",
            )}
          >
            {correct ? <Check /> : <Cross />}
          </span>
          <h2
            className={cx(
              "text-[14px] font-semibold",
              correct ? "text-[var(--linked)]" : "text-[var(--flag)]",
            )}
          >
            {correct ? "Correct" : "Not quite"}
          </h2>
          {correct && earned > 0 ? (
            <span className="mono text-[11px] text-[var(--brass)]">
              {bonus(earned * BONUS_PER_XP)} banked
            </span>
          ) : null}
        </div>

        {plan === "pro" ? (
          <>
            {!correct && rebuttal ? (
              <p className="mt-3 max-w-[820px] text-[14px] leading-[1.6] text-[var(--flag)]">
                {rebuttal}
              </p>
            ) : null}

            <p className="mt-2.5 max-h-[168px] max-w-[820px] overflow-y-auto pr-2 text-[14.5px] leading-[1.65] text-[var(--ink-2)]">
              {explanation}
            </p>

            {!correct && hint ? (
              <p className="mono mt-2.5 text-[11.5px] text-[var(--ink-3)]">{hint}</p>
            ) : null}
          </>
        ) : (
          <div className="mt-3 flex flex-col gap-3 rounded-[var(--radius-sm)] border border-[var(--rule)] bg-[var(--sheet-2)] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-[13.5px] font-semibold text-[var(--ink)]">
                  Detailed explanation
                </h3>
                <ProMark
                  tone="solid"
                  className="mono rounded-[4px] bg-[var(--navy)] px-1.5 py-0.5 text-[9.5px]"
                />
              </div>
              <p className="mt-1 max-w-[680px] text-[13px] leading-[1.55] text-[var(--ink-2)]">
                Detailed explanations cover the reasoning, statement linkage, misconception, and hint behind every answer.
              </p>
            </div>
            <Link
              href="/pricing"
              className="inline-flex shrink-0 items-center gap-2 text-[13px] font-semibold text-[var(--navy)] underline decoration-[var(--rule-2)] underline-offset-4 hover:decoration-[var(--navy)]"
            >
              <Lock />
              See plans
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

/** Elapsed seconds since the run started. Shown, never enforced. */
function useElapsed(running: boolean): number {
  const start = useRef(Date.now());
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(
      () => setSeconds(Math.floor((Date.now() - start.current) / 1000)),
      1000,
    );
    return () => clearInterval(id);
  }, [running]);
  return seconds;
}
