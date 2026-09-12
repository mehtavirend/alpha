"use client";

import type { Question } from "@/content/types";
import { getConcept } from "@/content";
import type { AnswerValue, GradeResult } from "@/lib/grade";
import { Tag } from "@/components/ui/primitives";
import { ChoiceInput, ImpactInput, ModelInput, MultiInput, NumericInput, OrderInput } from "./inputs";

export const KIND_LABEL: Record<Question["kind"], string> = {
  choice: "Multiple choice",
  multi: "Select all",
  numeric: "Calculation",
  order: "Sequence",
  impact: "Statement impact",
  model: "Workbook model",
};

const DIFFICULTY_LABEL: Record<string, string> = {
  fundamentals: "Fundamentals",
  core: "Core",
  advanced: "Analytical",
  interview: "Interview",
};

/**
 * The three tags answer different questions, so they are coloured differently:
 * format is incidental, the concept is what mastery is tracked against, and
 * difficulty climbs from green through to a filled navy at interview level.
 */
const DIFFICULTY_TONE = {
  fundamentals: "linked",
  core: "input",
  advanced: "brass",
  interview: "solid",
} as const;

export function QuestionCard({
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
  const concept = getConcept(question.concepts[0]);

  return (
    <article className="sheet px-5 py-6 md:px-9 md:py-8">
      <div className="flex flex-wrap items-center gap-2">
        <Tag tone="quiet">{KIND_LABEL[question.kind]}</Tag>
        {concept ? <Tag tone="navy">{concept.name}</Tag> : null}
        <Tag tone={DIFFICULTY_TONE[question.difficulty]}>
          {DIFFICULTY_LABEL[question.difficulty]}
        </Tag>
      </div>

      <h1 className="serif mt-5 text-[24px] leading-[1.3] text-[var(--ink)] md:text-[29px] md:leading-[1.28]">
        {question.context ? `${question.context} ${question.prompt}` : question.prompt}
      </h1>

      <div className="mt-7">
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
    case "model":
      return answer.kind === "model" ? (
        <ModelInput question={question} answer={answer} onChange={onChange} result={result} />
      ) : null;
  }
}
