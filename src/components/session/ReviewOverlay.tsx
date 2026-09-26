"use client";

import { useEffect } from "react";
import type { Question } from "@/content/types";
import type { AnswerValue, GradeResult } from "@/lib/grade";
import { rebuttalFor } from "@/lib/grade";
import type { Plan } from "@/lib/plan";
import { Button, Check, Cross, cx } from "@/components/ui/primitives";
import { QuestionCard } from "./QuestionCard";

/**
 * A self-contained overlay for reviewing an already-graded question, rather
 * than repurposing the main content pane: the reviewed question may belong to
 * an earlier step than the one currently active, and an overlay avoids having
 * to fake that step's header/context or hide the live quiz footer underneath.
 */
export function ReviewOverlay({
  question,
  answer,
  result,
  plan,
  onClose,
}: {
  question?: Question;
  answer?: AnswerValue;
  result?: GradeResult;
  plan: Plan;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!question || !answer || !result) return null;
  const correct = result.correct;
  const rebuttal = rebuttalFor(question, answer);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[var(--ink)]/45 px-4 py-8 backdrop-blur-sm md:py-14"
      onClick={onClose}
    >
      <div
        className={cx("mx-auto w-full", question.kind === "model" ? "max-w-[980px]" : "max-w-[760px]")}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <span className="label text-white/90">Reviewing</span>
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>

        <QuestionCard question={question} answer={answer} onChange={() => {}} result={result} />

        <div
          className={cx(
            "sheet mt-4 border-l-[3px] px-5 py-4 md:px-7 md:py-5",
            correct ? "border-l-[var(--linked)]" : "border-l-[var(--flag)]",
          )}
        >
          <div className="flex items-center gap-2.5">
            <span className={correct ? "text-[var(--linked)]" : "text-[var(--flag)]"}>
              {correct ? <Check /> : <Cross />}
            </span>
            <h2 className={cx("text-[14px] font-semibold", correct ? "text-[var(--linked)]" : "text-[var(--flag)]")}>
              {correct ? "Correct" : "Not quite"}
            </h2>
          </div>
          {plan === "pro" ? (
            <p className={cx("mt-3 text-[14.5px] leading-[1.65]", correct ? "text-[var(--ink-2)]" : "text-[var(--flag)]")}>
              {[!correct ? rebuttal : undefined, question.explanation].filter(Boolean).join(" ")}
            </p>
          ) : (
            <p className="mt-3 text-[13.5px] leading-[1.6] text-[var(--ink-2)]">
              Detailed explanations are available on Pro.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
