"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import type { Level, Question } from "@/content/types";
import type { LevelLesson } from "@/content/lessons";
import type { LevelFlowStep } from "@/content/levelFlow";
import { stepForQuestion } from "@/content/levelFlow";
import { rebuttalFor } from "@/lib/grade";
import { useSession } from "@/lib/useSession";
import { useProgress, BONUS_PER_XP } from "@/store/progress";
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
import { getConcept } from "@/content";
import { hintFor } from "@/content/hints";
import { SessionResults } from "./SessionResults";
import { usePlan } from "@/components/auth/Providers";
import { type Plan } from "@/lib/plan";
import { FlowStepArticle, annotateFlow } from "./LessonReader";
import { LevelShell, type LevelQuestionState } from "./LevelShell";
import { draftKey, isResumableDraft } from "@/lib/sessionDraft";
import { ReviewOverlay } from "./ReviewOverlay";

export function SessionPlayer({
  questions,
  levelId,
  title,
  crumbs,
  mode,
  sourceQuestionIds = {},
  lesson,
  flow = [],
  level,
  moduleName,
  beginWithQuestions = false,
}: {
  questions: Question[];
  /** Used to tag the answer log and review items. */
  levelId: string;
  title: string;
  /** Breadcrumb trail, coarse to fine. */
  crumbs: string[];
  mode: "level" | "review";
  sourceQuestionIds?: Record<string, string>;
  lesson?: LevelLesson;
  /** The level's interleaved read/quiz sequence. Empty for review sessions. */
  flow?: LevelFlowStep[];
  level?: Level;
  moduleName?: string;
  beginWithQuestions?: boolean;
}) {
  const plan = usePlan();
  const hydrated = useHydrated();
  const sessionKey = draftKey(levelId);
  const persistedDraft = useProgress((s) => s.sessionDrafts[sessionKey]);
  const resumableDraft =
    mode === "level" &&
    hydrated &&
    isResumableDraft(persistedDraft, questions.map((question) => question.id));
  const completeLevel = useProgress((s) => s.completeLevel);

  const committed = useRef(false);
  const initialStepId = useMemo(() => {
    if (mode !== "level" || flow.length === 0) return "";
    if (!beginWithQuestions) return flow[0].id;
    return stepForQuestion(flow, questions[0]?.id)?.id ?? flow[0].id;
    // Computed once for the initial state only; intentionally not reactive.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [activeStepId, setActiveStepId] = useState<string>(initialStepId);
  // The furthest point the student has actually reached. Steps beyond it are
  // locked, so the rail reads as a sequence rather than a menu.
  const [reachedStepId, setReachedStepId] = useState<string>(initialStepId);
  const activeIndex = flow.findIndex((step) => step.id === activeStepId);
  const activeStep = activeIndex === -1 ? undefined : flow[activeIndex];
  const activeIsQuizKind = activeStep?.kind === "quiz" || activeStep?.kind === "interview-quiz";
  const quizActive = mode === "review" || activeIsQuizKind;
  const session = useSession(questions, levelId, mode, sourceQuestionIds, mode === "level" ? {
    key: sessionKey,
    draft: resumableDraft ? persistedDraft : undefined,
    ready: hydrated && quizActive,
  } : undefined);
  const elapsed = useElapsed(quizActive && session.phase !== "done");

  // Quiz steps the student has actually opened (via "Start quiz" or a rail
  // click), as opposed to merely owning the live question. Distinguishes
  // "continuing this concept's quiz" (stay put) from "reaching a new
  // concept's quiz for the first time" (land on its read step first, not
  // the quiz itself) in the real-progression effect below.
  const enteredQuizStepIds = useRef<Set<string>>(new Set(activeIsQuizKind ? [activeStepId] : []));

  const moveToStep = (stepId: string) => {
    const target = flow.find((step) => step.id === stepId);
    if (target?.kind === "quiz" || target?.kind === "interview-quiz") {
      enteredQuizStepIds.current.add(stepId);
    }
    setActiveStepId(stepId);
    setReachedStepId((current) => {
      const currentIndex = flow.findIndex((step) => step.id === current);
      const targetIndex = flow.findIndex((step) => step.id === stepId);
      return targetIndex > currentIndex ? stepId : current;
    });
  };

  // A resumable draft restores the student's live question, not necessarily
  // the first step, so jump the rail to whichever step owns that question.
  // The draft itself keeps being re-saved as the student plays (it's the
  // live persistence, not a one-time snapshot), so a ref guards this to fire
  // only the first time a resumable draft is seen at mount/hydration --
  // otherwise every later save would re-fire this and drag the student
  // straight back into whatever quiz question is current, overriding the
  // "land on the read step first" behavior below every time it updates.
  const resumeHandled = useRef(false);
  useEffect(() => {
    if (resumeHandled.current || !resumableDraft || flow.length === 0) return;
    resumeHandled.current = true;
    const targetQuestion = questions[persistedDraft?.index ?? 0];
    const owningStep = targetQuestion ? stepForQuestion(flow, targetQuestion.id) : undefined;
    if (!owningStep || activeStepId === owningStep.id) return;
    moveToStep(owningStep.id);
    const url = new URL(window.location.href);
    url.searchParams.set("phase", "questions");
    window.history.replaceState(window.history.state, "", url);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumableDraft, persistedDraft?.index]);

  // Real progression (advancing past the last question of a step's quiz)
  // moves the rail forward. Landing straight in a concept's quiz the first
  // time would skip its pre-read, so a step reached this way for the first
  // time lands on its preceding read step instead; only a quiz already
  // opened goes straight to the live question. A ref distinguishes real
  // progression from the initial mount/restore, which must not jump on its
  // own.
  const previousQuestionId = useRef<string | null>(null);
  useEffect(() => {
    const previous = previousQuestionId.current;
    previousQuestionId.current = session.question.id;
    if (previous === null || previous === session.question.id || flow.length === 0) return;
    const owningStep = stepForQuestion(flow, session.question.id);
    if (!owningStep) return;
    if (enteredQuizStepIds.current.has(owningStep.id)) {
      moveToStep(owningStep.id);
      return;
    }
    const owningIndex = flow.findIndex((step) => step.id === owningStep.id);
    const precedingStep = flow[owningIndex - 1];
    const readsFirst = precedingStep?.kind === "read" || precedingStep?.kind === "interview-read";
    moveToStep(readsFirst ? precedingStep.id : owningStep.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.question.id]);

  useEffect(() => {
    if (session.phase !== "done" || committed.current) return;
    committed.current = true;
    if (mode === "level") completeLevel(levelId, session.accuracy);
  }, [session.phase, session.accuracy, mode, levelId, completeLevel]);

  const annotation = useMemo(
    () =>
      annotateFlow(
        flow,
        lesson?.pages.find((page) => page.id === "fundamentals"),
        lesson?.pages.find((page) => page.id === "applications"),
      ),
    [flow, lesson],
  );

  // Desktop keyboard flow: letter or digit picks an option, Enter checks and continues.
  // Suppressed while reviewing a past question: these act on the live
  // question regardless of what's on screen, so without this guard they
  // would silently submit or advance the live question in the background.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!quizActive || session.phase === "done" || session.reviewingId !== null) return;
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
  }, [quizActive, session]);

  if (session.phase === "done") {
    return (
      <SessionResults
        title={title}
        crumbs={crumbs}
        questions={questions}
        accuracy={session.accuracy}
        xpEarned={session.xpEarned}
        elapsed={elapsed}
        outcomes={session.outcomes}
      />
    );
  }

  const correct = session.result?.correct;
  const rebuttal = session.result ? rebuttalFor(session.question, session.answer) : undefined;

  if (mode === "level" && lesson && level && moduleName && flow.length > 0) {
    const questionStates: Record<string, LevelQuestionState> = Object.fromEntries(
      questions.map((question) => {
        if (question.id in session.outcomes) {
          return [question.id, session.outcomes[question.id] ? "correct" : "incorrect"] as const;
        }
        if (question.id === session.question.id) return [question.id, "current"] as const;
        return [question.id, "locked"] as const;
      }),
    );
    const reachedIndexForLock = flow.findIndex((step) => step.id === reachedStepId);
    const lockedStepIds = new Set(
      flow.filter((_, index) => index > reachedIndexForLock).map((step) => step.id),
    );
    const completedStepIds = new Set(
      flow.filter((_, index) => index < activeIndex).map((step) => step.id),
    );

    const selectStep = (stepId: string) => {
      moveToStep(stepId);
      const target = flow.find((step) => step.id === stepId);
      const entersQuiz = target?.kind === "quiz" || target?.kind === "interview-quiz";
      if (entersQuiz) {
        const url = new URL(window.location.href);
        url.searchParams.set("phase", "questions");
        window.history.replaceState(window.history.state, "", url);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        requestAnimationFrame(() => requestAnimationFrame(() => {
          const heading = document.querySelector<HTMLElement>("[data-lesson-heading]");
          heading?.scrollIntoView({ block: "start" });
          heading?.focus({ preventScroll: true });
        }));
      }
    };

    // Clicking the live, still-in-progress question jumps the rail back to
    // it instead of opening a redundant read-only overlay of itself.
    const selectQuestion = (questionId: string) => {
      if (questionId === session.question.id) {
        const owningStep = stepForQuestion(flow, questionId);
        if (owningStep) selectStep(owningStep.id);
        return;
      }
      session.reviewQuestion(questionId);
    };

    const nextStep = flow[activeIndex + 1];
    const nextEntersQuiz = nextStep?.kind === "quiz" || nextStep?.kind === "interview-quiz";

    const lessonFooter = (
      <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--rule)] bg-[var(--desk)]/95 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-[1240px] items-center gap-5 px-5 py-3.5 md:px-10">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <div className="h-[6px] min-w-0 flex-1 overflow-hidden rounded-full bg-[var(--rule)]">
              <div
                className="h-full rounded-full bg-[var(--navy)] transition-[width] duration-300"
                style={{ width: `${((activeIndex + 1) / Math.max(1, flow.length)) * 100}%` }}
              />
            </div>
          </div>
          <Button
            className="w-[156px]"
            onClick={() => nextStep && selectStep(nextStep.id)}
          >
            {nextEntersQuiz ? "Start quiz" : "Next"}
            <ArrowRight />
          </Button>
        </div>
      </footer>
    );

    const quizFooter = (
      <footer className="fixed inset-x-0 bottom-0 z-30">
        {session.phase === "feedback" ? (
          <FeedbackSheet
            correct={!!correct}
            explanation={session.question.explanation}
            rebuttal={rebuttal}
            hint={hintFor(session.question)}
            earned={session.lastXpGain}
            plan={plan}
          />
        ) : null}
        <div className="border-t border-[var(--rule)] bg-[var(--desk)]/95 backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-[1240px] items-center gap-4 px-5 py-3.5 md:gap-8 md:px-10">
            <div className="flex min-w-0 flex-1 items-center gap-3 md:gap-5">
              <div className="h-[6px] min-w-0 flex-1 overflow-hidden rounded-full bg-[var(--rule)]">
                <div className="h-full rounded-full bg-[var(--navy)] transition-[width] duration-500 ease-out" style={{ width: `${(session.answeredCount / Math.max(1, questions.length)) * 100}%` }} />
              </div>
              <span className="mono shrink-0 text-[12px] text-[var(--ink-3)]">
                <span className="text-[var(--ink)]">{String(Math.min(session.answeredCount + 1, questions.length)).padStart(2, "0")}</span>
                {" / "}{String(questions.length).padStart(2, "0")}
              </span>
            </div>
            <span className="mono hidden shrink-0 text-[11px] text-[var(--ink-3)] lg:block">enter to {session.phase === "feedback" ? "continue" : "check"}</span>
            {session.phase === "feedback" ? (
              <Button className="w-[132px] shrink-0 md:w-[176px]" onClick={session.advance} autoFocus>
                Continue<ArrowRight />
              </Button>
            ) : (
              <Button className="w-[132px] shrink-0 md:w-[176px]" disabled={!session.canSubmit} onClick={session.submit}>Check</Button>
            )}
          </div>
        </div>
      </footer>
    );

    const reviewedQuestion = session.reviewingId
      ? questions.find((question) => question.id === session.reviewingId)
      : undefined;

    return (
      <>
        <LevelShell
          crumbs={crumbs}
          moduleName={moduleName}
          level={level}
          flow={flow}
          activeStepId={activeStepId}
          lockedStepIds={lockedStepIds}
          completedStepIds={completedStepIds}
          questionStates={questionStates}
          onSelectStep={selectStep}
          onSelectQuestion={selectQuestion}
          feedbackOpen={activeIsQuizKind && session.phase === "feedback"}
          footer={activeIsQuizKind ? quizFooter : lessonFooter}
        >
          {activeIsQuizKind ? (
            <div className={cx("mx-auto w-full", session.question.kind === "model" ? "max-w-[980px]" : "max-w-[760px]") }>
              <motion.div key={session.question.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}>
                <QuestionCard question={session.question} answer={session.answer} onChange={session.setAnswer} result={session.result} />
                {session.phase === "answering" ? (
                  <HintAction key={session.question.id} hint={hintFor(session.question)} plan={plan} />
                ) : null}
              </motion.div>
            </div>
          ) : activeStep?.kind === "read" || activeStep?.kind === "interview-read" ? (
            <FlowStepArticle step={activeStep} annotation={annotation} />
          ) : null}
        </LevelShell>
        {session.reviewingId ? (
          <ReviewOverlay
            question={reviewedQuestion}
            answer={session.answers[session.reviewingId]}
            result={session.results[session.reviewingId]}
            plan={plan}
            onClose={session.exitReview}
          />
        ) : null}
      </>
    );
  }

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
              {session.phase === "answering" ? (
                <HintAction key={session.question.id} hint={hintFor(session.question)} plan={plan} />
              ) : null}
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
            hint={hintFor(session.question)}
            earned={session.lastXpGain}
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
      <motion.div
        initial={correct ? { opacity: 0, y: 12, scale: 0.992 } : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: correct ? 0.34 : 0.22, ease: [0.22, 1, 0.36, 1] }}
        className={cx(
          "sheet relative overflow-hidden border-l-[3px] px-5 py-4 md:px-7 md:py-5",
          correct ? "border-l-[var(--linked)]" : "border-l-[var(--flag)]",
        )}
      >
        {correct ? <span aria-hidden className="animate-correct-sweep absolute inset-x-0 top-0 h-[3px] origin-left bg-[var(--linked)]" /> : null}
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
          <p
            className={cx(
              "mt-3 max-h-[184px] max-w-[820px] overflow-y-auto pr-2 text-[14.5px] leading-[1.65]",
              correct ? "text-[var(--ink-2)]" : "text-[var(--flag)]",
            )}
          >
            {feedbackProse({ correct, explanation, rebuttal, hint })}
          </p>
        ) : (
          <div className="mt-3 flex flex-col gap-3 rounded-[var(--radius-sm)] border border-[var(--rule)] bg-[var(--sheet-2)] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-[13.5px] font-semibold text-[var(--ink)]">
                  Detailed explanation
                </h3>
                <ProMark
                  tone="solid"
                  className="mono rounded-[4px] bg-[var(--navy)] px-2 py-[3px] text-[11px]"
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
      </motion.div>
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

/**
 * A hint the student can ask for before answering.
 *
 * It is deliberately opt-in: a hint shown unprompted turns every question into
 * a guided one. Free accounts see that the hint exists and what it would do,
 * which is the honest version of a paywall, rather than a control that looks
 * broken.
 */
function HintAction({ hint, plan }: { hint?: string; plan: Plan }) {
  const [open, setOpen] = useState(false);
  if (!hint) return null;

  if (plan !== "pro") {
    return (
      <Link
        href="/pricing"
        className="mt-5 flex items-center gap-2.5 text-[13px] text-[var(--ink-3)] transition-colors hover:text-[var(--ink)]"
      >
        <Lock />
        Hints are available on Pro
      </Link>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-5 cursor-pointer text-[13px] text-[var(--ink-3)] underline decoration-[var(--rule-2)] underline-offset-4 transition-colors hover:text-[var(--ink)] hover:decoration-[var(--ink)]"
      >
        Show a hint
      </button>
    );
  }

  return (
    <div className="mt-5 rounded-[var(--radius-sm)] border border-[color-mix(in_srgb,var(--brass)_28%,var(--rule))] bg-[color-mix(in_srgb,var(--brass)_5%,white)] px-4 py-3.5 md:px-5">
      <p className="label text-[var(--brass)]">Hint</p>
      <p className="mt-1.5 max-w-[620px] text-[14px] leading-[1.65] text-[var(--ink-2)]">{hint}</p>
    </div>
  );
}

/**
 * One block of feedback, not three.
 *
 * A rebuttal, an explanation and a hint stacked in three type treatments read
 * as three unrelated notes. They are one answer to one question, so they are
 * one paragraph. Authored rebuttals often restate the explanation in full, so a
 * part already contained in what came before is dropped rather than repeated.
 */
function feedbackProse({
  correct,
  explanation,
  rebuttal,
  hint,
}: {
  correct: boolean;
  explanation: string;
  rebuttal?: string;
  hint?: string;
}): string {
  const candidates = [
    !correct ? rebuttal : undefined,
    explanation,
    !correct ? hint : undefined,
  ].filter((part): part is string => !!part && part.trim().length > 0);

  const kept: string[] = [];
  for (const part of candidates) {
    const normalized = normalizeProse(part);
    const covered = kept.some((existing) => normalizeProse(existing).includes(normalized));
    if (!covered) kept.push(part.trim());
  }
  return kept.join(" ");
}

function normalizeProse(value: string): string {
  return value
    .toLowerCase()
    .replace(/[\u2018\u2019\u201c\u201d]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}
