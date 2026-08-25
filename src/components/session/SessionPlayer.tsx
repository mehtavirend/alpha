"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import type { Question } from "@/content/types";
import { rebuttalFor } from "@/lib/grade";
import { useSession } from "@/lib/useSession";
import { useProgress, starsFor } from "@/store/progress";
import type { ConceptMastery } from "@/lib/mastery";
import { ArrowRight, Button, cx } from "@/components/ui/primitives";
import { QuestionCard } from "./QuestionCard";
import { SessionResults } from "./SessionResults";

export function SessionPlayer({
  questions,
  levelId,
  title,
  subtitle,
  mode,
}: {
  questions: Question[];
  /** Used to tag the answer log. Practice runs use the literal "practice". */
  levelId: string;
  title: string;
  subtitle: string;
  mode: "level" | "practice";
}) {
  const session = useSession(questions, levelId);
  const completeLevel = useProgress((s) => s.completeLevel);

  // Snapshot mastery at session start so the results screen can show movement.
  const beforeRef = useRef<Record<string, ConceptMastery>>(useProgress.getState().mastery);
  const committed = useRef(false);
  const [stars, setStars] = useState(0);

  useEffect(() => {
    if (session.phase !== "done" || committed.current) return;
    committed.current = true;
    if (mode === "level") {
      setStars(completeLevel(levelId, session.accuracy).stars);
    } else {
      setStars(starsFor(session.accuracy));
    }
  }, [session.phase, session.accuracy, mode, levelId, completeLevel]);

  // Desktop keyboard flow: digits pick an option, Enter checks and continues.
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

      const digit = Number(e.key);
      if (!Number.isInteger(digit) || digit < 1) return;
      const q = session.question;
      if (q.kind === "choice" && q.options[digit - 1]) {
        session.setAnswer({ kind: "choice", optionId: q.options[digit - 1].id });
      } else if (q.kind === "multi" && q.options[digit - 1] && session.answer.kind === "multi") {
        const id = q.options[digit - 1].id;
        const picked = new Set(session.answer.optionIds);
        if (picked.has(id)) picked.delete(id);
        else picked.add(id);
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
        questions={questions}
        accuracy={session.accuracy}
        xpEarned={session.xpEarned}
        bestCombo={session.bestCombo}
        stars={stars}
        mode={{ kind: mode, before: beforeRef.current }}
      />
    );
  }

  const correct = session.result?.correct;
  const rebuttal = session.result ? rebuttalFor(session.question, session.answer) : undefined;

  return (
    <div className="flex min-h-screen flex-col">
      <SessionHeader
        subtitle={subtitle}
        answered={session.answeredCount}
        segment={session.segment}
        total={session.totalSegments}
        combo={session.combo}
      />

      <div className="mx-auto w-full max-w-[1140px] flex-1 px-10 pb-[260px] pt-16">
        <div className="w-full max-w-[720px]">
          {/*
            Keyed on the question itself — not on progress — so that submitting
            an answer reveals correctness in place rather than replaying the
            card's entrance. A requeued question gets its own key.

            Entrance only, with no AnimatePresence: an exit animation would gate
            the next question on an animation frame, and a throttled tab (one in
            the background, or mid-screenshot) can stall those indefinitely,
            leaving the session looking frozen.
          */}
          <motion.div
            key={`${session.question.id}${session.isRetry ? "-retry" : ""}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <QuestionCard
              question={session.question}
              answer={session.answer}
              onChange={session.setAnswer}
              result={session.result}
              isRetry={session.isRetry}
            />
          </motion.div>
        </div>
      </div>

      <FeedbackBar
        phase={session.phase}
        correct={correct}
        explanation={session.question.explanation}
        rebuttal={rebuttal}
        hint={session.question.hint}
        canSubmit={session.canSubmit}
        onSubmit={session.submit}
        onAdvance={session.advance}
        xpEarned={session.xpEarned}
        combo={session.combo}
      />
    </div>
  );
}

function SessionHeader({
  subtitle,
  answered,
  segment,
  total,
  combo,
}: {
  subtitle: string;
  answered: number;
  segment: number;
  total: number;
  combo: number;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--rule)] bg-[var(--paper)]/90 backdrop-blur-md">
      <div className="mx-auto flex h-[64px] w-full max-w-[1140px] items-center gap-8 px-10">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <Link
            href="/"
            aria-label="Leave session"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--ink-3)] transition-colors hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden>
              <path
                d="M4 4l8 8M12 4l-8 8"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </Link>
          <span className="mono truncate text-[11px] uppercase tracking-[0.12em] text-[var(--ink-3)]">
            {subtitle}
          </span>
        </div>

        <div className="flex w-[300px] shrink-0 items-center gap-1.5" aria-hidden>
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className="h-[3px] flex-1 overflow-hidden bg-[var(--rule)]">
              <span
                className="block h-full transition-all duration-500 ease-out"
                style={{
                  width: i < answered ? "100%" : i === segment ? "40%" : "0%",
                  // Progress is neutral; accent is reserved for correctness.
                  background: "var(--ink)",
                }}
              />
            </span>
          ))}
        </div>

        <div className="flex flex-1 items-center justify-end gap-4">
          <AnimatePresence>
            {combo >= 3 ? (
              <motion.span
                key="combo"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mono rounded-full border border-[var(--accent-line)] bg-[var(--accent-soft)] px-2.5 py-1 text-[10.5px] uppercase tracking-[0.1em] text-[var(--accent)]"
              >
                {combo} in a row
              </motion.span>
            ) : null}
          </AnimatePresence>
          <span className="mono text-[11.5px] text-[var(--ink-3)]">
            <span className="text-[var(--ink)]">{String(Math.min(answered + 1, total)).padStart(2, "0")}</span>
            {" / "}
            {String(total).padStart(2, "0")}
          </span>
        </div>
      </div>
    </header>
  );
}

function FeedbackBar({
  phase,
  correct,
  explanation,
  rebuttal,
  hint,
  canSubmit,
  onSubmit,
  onAdvance,
  xpEarned,
  combo,
}: {
  phase: "answering" | "feedback";
  correct?: boolean;
  explanation: string;
  rebuttal?: string;
  hint?: string;
  canSubmit: boolean;
  onSubmit: () => void;
  onAdvance: () => void;
  xpEarned: number;
  combo: number;
}) {
  const showing = phase === "feedback";

  return (
    <footer
      className={cx(
        "fixed inset-x-0 bottom-0 z-30 border-t transition-colors duration-200",
        !showing && "border-[var(--rule)] bg-[var(--paper)]/92 backdrop-blur-md",
        showing && correct && "border-[var(--accent-line)] bg-[var(--accent-soft)]",
        showing && correct === false && "border-[var(--danger-line)] bg-[var(--danger-soft)]",
      )}
    >
      {showing ? (
        <span
          className={cx(
            "animate-sweep absolute inset-x-0 top-0 block h-[2px]",
            correct ? "bg-[var(--accent)]" : "bg-[var(--danger)]",
          )}
          aria-hidden
        />
      ) : null}

      <div className="mx-auto flex w-full max-w-[1140px] items-start gap-12 px-10 py-6">
        <div className="min-w-0 flex-1">
          {/*
            No exit animation here: the bar's tint flips instantly on submit, so
            an outgoing "press enter to check" would linger against the wrong
            background.
          */}
          {showing ? (
              <motion.div
                key="feedback"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cx(
                      correct ? "text-[var(--accent)]" : "text-[var(--danger)]",
                      correct && "animate-draw",
                    )}
                  >
                    {correct ? (
                      <svg width="17" height="17" viewBox="0 0 16 16" fill="none" aria-hidden>
                        <path
                          d="M2.5 8.4l3.6 3.5L13.5 4.4"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                        <path
                          d="M4 4l8 8M12 4l-8 8"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </svg>
                    )}
                  </span>
                  <h2
                    className={cx(
                      "tight text-[16px] font-semibold",
                      correct ? "text-[var(--accent)]" : "text-[var(--danger)]",
                    )}
                  >
                    {correct ? praise(combo) : "Not quite"}
                  </h2>
                  {correct && xpEarned > 0 ? (
                    <motion.span
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mono text-[11px] uppercase tracking-[0.1em] text-[var(--ink-3)]"
                    >
                      +{xpEarned} xp
                    </motion.span>
                  ) : null}
                </div>

                {!correct && rebuttal ? (
                  <p className="mt-3 max-w-[720px] text-[14px] leading-[1.6] text-[var(--danger)]">
                    {rebuttal}
                  </p>
                ) : null}

                <p className="mt-3 max-h-[132px] max-w-[760px] overflow-y-auto pr-4 text-[14.5px] leading-[1.65] text-[var(--ink-2)]">
                  {explanation}
                </p>

                {!correct && hint ? (
                  <p className="mono mt-2.5 text-[11.5px] text-[var(--ink-3)]">{hint}</p>
                ) : null}
              </motion.div>
          ) : (
            <p className="mono py-3 text-[11.5px] text-[var(--ink-4)]">
              Not timed. Press{" "}
              <span className="rounded-[3px] border border-[var(--rule-strong)] px-1.5 py-0.5 text-[10.5px] text-[var(--ink-3)]">
                enter
              </span>{" "}
              to check.
            </p>
          )}
        </div>

        <div className="w-[200px] shrink-0 pt-1">
          {showing ? (
            <Button size="lg" className="w-full pr-5" onClick={onAdvance} autoFocus>
              Continue
              <ArrowRight />
            </Button>
          ) : (
            <Button size="lg" className="w-full" disabled={!canSubmit} onClick={onSubmit}>
              Check
            </Button>
          )}
        </div>
      </div>
    </footer>
  );
}

const PRAISE = ["Correct", "Correct", "Exactly", "That's it", "Clean"];

function praise(combo: number): string {
  if (combo >= 5) return "Five straight";
  return PRAISE[Math.min(combo, PRAISE.length - 1)];
}
