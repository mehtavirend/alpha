"use client";

import type { Question } from "@/content/types";
import { getConcept } from "@/content";
import type { AnswerValue, GradeResult } from "@/lib/grade";
import { cx } from "@/components/ui/primitives";
import { ChoiceInput, ImpactInput, MultiInput, NumericInput, OrderInput } from "./inputs";

const KIND_LABEL: Record<Question["kind"], string> = {
  choice: "Multiple choice",
  multi: "Select all that apply",
  numeric: "Calculation",
  order: "Sequence",
  impact: "Statement impact",
};

const DIFFICULTY_LABEL: Record<string, string> = {
  fundamentals: "Fundamentals",
  core: "Core",
  advanced: "Advanced",
  interview: "Interview",
};

export function QuestionCard({
  question,
  answer,
  onChange,
  result,
  isRetry,
}: {
  question: Question;
  answer: AnswerValue;
  onChange: (a: AnswerValue) => void;
  result?: GradeResult;
  isRetry: boolean;
}) {
  const concept = getConcept(question.concepts[0]);

  return (
    <article>
      <div className="mono flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-[0.12em] text-[var(--ink-3)]">
        <span>{KIND_LABEL[question.kind]}</span>
        {concept ? (
          <>
            <span className="h-3 w-px bg-[var(--rule-strong)]" />
            <span>{concept.name}</span>
          </>
        ) : null}
        <span className="h-3 w-px bg-[var(--rule-strong)]" />
        <span
          className={cx(
            question.difficulty === "interview" && "text-[var(--accent)]",
          )}
        >
          {DIFFICULTY_LABEL[question.difficulty]}
        </span>
        {isRetry ? (
          <>
            <span className="h-3 w-px bg-[var(--rule-strong)]" />
            <span className="text-[var(--danger)]">Second look</span>
          </>
        ) : null}
      </div>

      <h1
        className={cx(
          "tight mt-6 text-[29px] font-semibold leading-[1.24]",
          result && !result.correct && "animate-nudge",
        )}
      >
        {question.prompt}
      </h1>

      {question.context ? (
        <div className="mt-6 border-l-2 border-[var(--rule-strong)] pl-5">
          <p className="text-[14.5px] leading-[1.65] text-[var(--ink-2)]">{question.context}</p>
        </div>
      ) : null}

      <div className="mt-9">
        <QuestionInput
          question={question}
          answer={answer}
          onChange={onChange}
          result={result}
        />
      </div>
    </article>
  );
}

function QuestionInput({
  question,
  answer,
  onChange,
  result,
}: {
  question: Question;
  answer: AnswerValue;
  onChange: (a: AnswerValue) => void;
  result?: GradeResult;
}) {
  switch (question.kind) {
    case "choice":
      return answer.kind === "choice" ? (
        <ChoiceInput question={question} answer={answer} onChange={onChange} result={result} />
      ) : null;
    case "multi":
      return answer.kind === "multi" ? (
        <MultiInput question={question} answer={answer} onChange={onChange} result={result} />
      ) : null;
    case "numeric":
      return answer.kind === "numeric" ? (
        <NumericInput question={question} answer={answer} onChange={onChange} result={result} />
      ) : null;
    case "order":
      return answer.kind === "order" ? (
        <OrderInput question={question} answer={answer} onChange={onChange} result={result} />
      ) : null;
    case "impact":
      return answer.kind === "impact" ? (
        <ImpactInput question={question} answer={answer} onChange={onChange} result={result} />
      ) : null;
  }
}
