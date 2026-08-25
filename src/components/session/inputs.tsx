"use client";

import { useEffect, useMemo, useState } from "react";
import type {
  ChoiceQuestion,
  ImpactQuestion,
  MultiQuestion,
  NumericQuestion,
  OrderQuestion,
} from "@/content/types";
import type { AnswerValue, GradeResult } from "@/lib/grade";
import { seededShuffle } from "@/lib/shuffle";
import { cx } from "@/components/ui/primitives";

export interface InputProps<Q, A extends AnswerValue> {
  question: Q;
  answer: A;
  onChange: (answer: A) => void;
  /** Present once the answer has been submitted; inputs become read-only. */
  result?: GradeResult;
}

type RowState = "idle" | "picked" | "correct" | "wrong";

const LETTERS = ["A", "B", "C", "D", "E", "F"];

/** Every selectable row in a session shares this shell. */
function rowShell(state: RowState, interactive: boolean): string {
  return cx(
    "relative flex w-full items-start gap-4 rounded-[7px] border px-4 py-3.5 text-left transition-all duration-150",
    state === "idle" && "border-[var(--rule-strong)] bg-[var(--surface)]",
    state === "idle" && interactive && "hover:border-[var(--ink-3)] hover:bg-[var(--paper-2)]",
    state === "picked" && "border-[var(--ink)] bg-[var(--paper-2)]",
    state === "correct" && "border-[var(--accent)] bg-[var(--accent-soft)]",
    state === "wrong" && "border-[var(--danger)] bg-[var(--danger-soft)]",
  );
}

function badge(state: RowState): string {
  return cx(
    "mono mt-[1px] flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[4px] border text-[11px] transition-colors",
    state === "idle" && "border-[var(--rule-strong)] text-[var(--ink-3)]",
    state === "picked" && "border-[var(--ink)] bg-[var(--ink)] text-white",
    state === "correct" && "border-[var(--accent)] bg-[var(--accent)] text-white",
    state === "wrong" && "border-[var(--danger)] bg-[var(--danger)] text-white",
  );
}

/* ------------------------------------------------------------------ choice */

export function ChoiceInput({
  question,
  answer,
  onChange,
  result,
}: InputProps<ChoiceQuestion, Extract<AnswerValue, { kind: "choice" }>>) {
  const submitted = Boolean(result);
  return (
    <div className="flex flex-col gap-2.5">
      {question.options.map((option, i) => {
        const picked = answer.optionId === option.id;
        const isAnswer = option.id === question.answerId;
        const state: RowState = !submitted
          ? picked
            ? "picked"
            : "idle"
          : isAnswer
            ? "correct"
            : picked
              ? "wrong"
              : "idle";
        return (
          <button
            key={option.id}
            type="button"
            disabled={submitted}
            onClick={() => onChange({ kind: "choice", optionId: option.id })}
            className={rowShell(state, !submitted)}
          >
            <span className={badge(state)}>{LETTERS[i]}</span>
            <span
              className={cx(
                "flex-1 text-[15px] leading-[1.55]",
                submitted && !isAnswer && !picked && "text-[var(--ink-3)]",
              )}
            >
              {option.text}
            </span>
            {submitted && isAnswer ? <Tick tone="accent" /> : null}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------- multi */

export function MultiInput({
  question,
  answer,
  onChange,
  result,
}: InputProps<MultiQuestion, Extract<AnswerValue, { kind: "multi" }>>) {
  const submitted = Boolean(result);
  const picked = new Set(answer.optionIds);

  const toggle = (id: string) => {
    const next = new Set(picked);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange({ kind: "multi", optionIds: [...next] });
  };

  return (
    <div className="flex flex-col gap-2.5">
      {question.options.map((option) => {
        const isPicked = picked.has(option.id);
        const isAnswer = question.answerIds.includes(option.id);
        const state: RowState = !submitted
          ? isPicked
            ? "picked"
            : "idle"
          : isAnswer
            ? "correct"
            : isPicked
              ? "wrong"
              : "idle";
        return (
          <button
            key={option.id}
            type="button"
            disabled={submitted}
            onClick={() => toggle(option.id)}
            className={rowShell(state, !submitted)}
          >
            <span className={cx(badge(state), "rounded-[4px]")}>
              {isPicked || (submitted && isAnswer) ? <CheckGlyph /> : ""}
            </span>
            <span
              className={cx(
                "flex-1 text-[15px] leading-[1.55]",
                submitted && !isAnswer && !isPicked && "text-[var(--ink-3)]",
              )}
            >
              {option.text}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ----------------------------------------------------------------- numeric */

export function NumericInput({
  question,
  answer,
  onChange,
  result,
}: InputProps<NumericQuestion, Extract<AnswerValue, { kind: "numeric" }>>) {
  const submitted = Boolean(result);
  const correct = result?.correct;
  const dollars = Boolean(question.unit?.startsWith("$"));

  return (
    <div className="max-w-[420px]">
      <div
        className={cx(
          "flex items-baseline gap-2.5 border-b-2 pb-3 transition-colors",
          !submitted && "border-[var(--rule-strong)] focus-within:border-[var(--ink)]",
          submitted && correct && "border-[var(--accent)]",
          submitted && !correct && "border-[var(--danger)]",
        )}
      >
        {dollars ? (
          <span className="mono text-[26px] text-[var(--ink-4)]">$</span>
        ) : null}
        <input
          type="number"
          inputMode="decimal"
          step="any"
          autoFocus
          disabled={submitted}
          value={answer.value ?? ""}
          onChange={(e) =>
            onChange({
              kind: "numeric",
              value: e.target.value === "" ? null : Number(e.target.value),
            })
          }
          placeholder="0"
          className="mono w-full bg-transparent text-[32px] font-medium tracking-[-0.02em] outline-none placeholder:text-[var(--ink-4)] disabled:opacity-100"
        />
        {question.unit && !dollars ? (
          <span className="mono shrink-0 text-[15px] text-[var(--ink-3)]">{question.unit}</span>
        ) : null}
      </div>
      <div className="mono mt-3 flex items-baseline justify-between text-[11.5px] text-[var(--ink-4)]">
        <span>{question.format ?? "Enter a number"}</span>
        {submitted && !correct ? (
          <span className="text-[var(--accent)]">
            Answer {formatNumber(question.answer)}
            {question.unit && !dollars ? ` ${question.unit}` : ""}
          </span>
        ) : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------- order */

export function OrderInput({
  question,
  answer,
  onChange,
  result,
}: InputProps<OrderQuestion, Extract<AnswerValue, { kind: "order" }>>) {
  const submitted = Boolean(result);
  const shuffled = useMemo(
    () => seededShuffle(question.steps, question.id),
    [question.steps, question.id],
  );
  const placed = answer.stepIds;
  const remaining = shuffled.filter((s) => !placed.includes(s.id));
  const byId = useMemo(() => new Map(question.steps.map((s) => [s.id, s])), [question.steps]);

  const place = (id: string) => onChange({ kind: "order", stepIds: [...placed, id] });
  const remove = (id: string) =>
    onChange({ kind: "order", stepIds: placed.filter((s) => s !== id) });
  const move = (index: number, delta: number) => {
    const next = [...placed];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange({ kind: "order", stepIds: next });
  };

  return (
    <div>
      <div className="mono mb-3 text-[11px] uppercase tracking-[0.11em] text-[var(--ink-3)]">
        Your sequence
      </div>
      <ol
        className={cx(
          "flex flex-col",
          placed.length === 0 &&
            "rounded-[7px] border border-dashed border-[var(--rule-strong)]",
        )}
      >
        {placed.length === 0 ? (
          <li className="px-4 py-5 text-[13.5px] text-[var(--ink-3)]">
            Click the steps below in the order you would say them out loud.
          </li>
        ) : null}
        {placed.map((id, i) => {
          const step = byId.get(id);
          const partCorrect = result?.parts?.[id];
          const state: RowState = !submitted ? "picked" : partCorrect ? "correct" : "wrong";
          return (
            <li key={id} className={cx(rowShell(state, false), "mb-2 items-center")}>
              <span className={badge(state)}>{i + 1}</span>
              <span className="flex-1 text-[14.5px] leading-[1.5]">{step?.text}</span>
              {!submitted ? (
                <span className="flex shrink-0 items-center gap-0.5">
                  <Mini label="Move up" onClick={() => move(i, -1)} disabled={i === 0}>
                    ↑
                  </Mini>
                  <Mini
                    label="Move down"
                    onClick={() => move(i, 1)}
                    disabled={i === placed.length - 1}
                  >
                    ↓
                  </Mini>
                  <Mini label="Remove" onClick={() => remove(id)}>
                    ✕
                  </Mini>
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>

      {!submitted && remaining.length > 0 ? (
        <div className="mt-7">
          <div className="mono mb-3 text-[11px] uppercase tracking-[0.11em] text-[var(--ink-3)]">
            Steps
          </div>
          <div className="flex flex-wrap gap-2">
            {remaining.map((step) => (
              <button
                key={step.id}
                type="button"
                onClick={() => place(step.id)}
                className="rounded-[6px] border border-[var(--rule-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-left text-[14px] leading-[1.45] transition-colors hover:border-[var(--ink)] hover:bg-[var(--paper-2)]"
              >
                {step.text}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {submitted && !result?.correct ? (
        <div className="mt-6 border-t border-[var(--rule)] pt-5">
          <div className="mono mb-3 text-[11px] uppercase tracking-[0.11em] text-[var(--accent)]">
            Correct order
          </div>
          <ol className="flex flex-col gap-2">
            {question.steps.map((step, i) => (
              <li key={step.id} className="flex gap-3 text-[14px] leading-[1.5]">
                <span className="mono shrink-0 text-[var(--ink-4)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{step.text}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ impact */

type Direction = -1 | 0 | 1 | null;

export function ImpactInput({
  question,
  onChange,
  result,
}: InputProps<ImpactQuestion, Extract<AnswerValue, { kind: "impact" }>>) {
  const submitted = Boolean(result);
  const mode = question.mode ?? "delta";

  /*
   * Direction and magnitude are tracked separately rather than being derived
   * from the signed answer. Deriving them breaks the moment a student picks a
   * direction before typing a number: the signed value would be -0, which reads
   * back as "no change" and disables the field they were about to type into.
   */
  const blankDirs = useMemo(
    () => Object.fromEntries(question.lines.map((l) => [l.id, null])) as Record<string, Direction>,
    [question.lines],
  );
  const blankMags = useMemo(
    () =>
      Object.fromEntries(question.lines.map((l) => [l.id, null])) as Record<
        string,
        number | null
      >,
    [question.lines],
  );

  const [dirs, setDirs] = useState<Record<string, Direction>>(blankDirs);
  const [mags, setMags] = useState<Record<string, number | null>>(blankMags);

  useEffect(() => {
    setDirs(blankDirs);
    setMags(blankMags);
  }, [question.id, blankDirs, blankMags]);

  const push = (nextDirs: Record<string, Direction>, nextMags: Record<string, number | null>) => {
    const lines: Record<string, number | null> = {};
    for (const line of question.lines) {
      const d = nextDirs[line.id];
      const m = nextMags[line.id];
      if (mode === "value") {
        lines[line.id] = m;
      } else if (mode === "direction") {
        lines[line.id] = d;
      } else if (d === null) {
        lines[line.id] = null;
      } else if (d === 0) {
        lines[line.id] = 0;
      } else {
        lines[line.id] = m === null ? null : d * Math.abs(m);
      }
    }
    onChange({ kind: "impact", lines });
  };

  const setDirection = (lineId: string, dir: -1 | 0 | 1) => {
    const nextDirs = { ...dirs, [lineId]: dir };
    // Choosing "no change" clears any magnitude that was already typed.
    const nextMags = dir === 0 ? { ...mags, [lineId]: null } : mags;
    setDirs(nextDirs);
    setMags(nextMags);
    push(nextDirs, nextMags);
  };

  const setMagnitude = (lineId: string, magnitude: number | null) => {
    const nextMags = { ...mags, [lineId]: magnitude };
    setMags(nextMags);
    push(dirs, nextMags);
  };

  return (
    <div className="border-t border-[var(--rule)]">
      {question.lines.map((line) => {
        const dir = dirs[line.id];
        const value = mags[line.id];
        const partCorrect = result?.parts?.[line.id];
        return (
          <div
            key={line.id}
            className={cx(
              "flex items-center gap-5 border-b border-[var(--rule)] px-3 py-3.5 transition-colors",
              submitted && partCorrect && "bg-[var(--accent-soft)]",
              submitted && partCorrect === false && "bg-[var(--danger-soft)]",
            )}
          >
            <span className="flex-1 text-[14.5px]">{line.label}</span>

            {mode === "value" ? (
              <input
                type="number"
                step="any"
                disabled={submitted}
                value={value ?? ""}
                onChange={(e) =>
                  setMagnitude(line.id, e.target.value === "" ? null : Number(e.target.value))
                }
                placeholder="0"
                className="mono w-32 rounded-[6px] border border-[var(--rule-strong)] bg-[var(--surface)] px-3 py-2 text-right text-[14.5px] outline-none focus:border-[var(--ink)] disabled:opacity-100"
              />
            ) : (
              <>
                <div className="flex shrink-0 overflow-hidden rounded-[6px] border border-[var(--rule-strong)] bg-[var(--surface)]">
                  {([1, 0, -1] as const).map((d, i) => (
                    <button
                      key={d}
                      type="button"
                      disabled={submitted}
                      onClick={() => setDirection(line.id, d)}
                      aria-label={d === 1 ? "Increase" : d === -1 ? "Decrease" : "No change"}
                      className={cx(
                        "h-9 w-10 text-[14px] transition-colors",
                        i > 0 && "border-l border-[var(--rule-strong)]",
                        dir === d
                          ? "bg-[var(--ink)] text-white"
                          : "text-[var(--ink-3)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]",
                      )}
                    >
                      {d === 1 ? "↑" : d === -1 ? "↓" : "—"}
                    </button>
                  ))}
                </div>

                {mode === "delta" ? (
                  <input
                    type="number"
                    step="any"
                    min={0}
                    disabled={submitted || dir === 0 || dir === null}
                    value={value === null || value === undefined ? "" : Math.abs(value)}
                    onChange={(e) =>
                      setMagnitude(line.id, e.target.value === "" ? null : Number(e.target.value))
                    }
                    placeholder="0"
                    className="mono w-24 rounded-[6px] border border-[var(--rule-strong)] bg-[var(--surface)] px-3 py-2 text-right text-[14.5px] outline-none focus:border-[var(--ink)] disabled:bg-[var(--paper-2)] disabled:text-[var(--ink-4)]"
                  />
                ) : null}
              </>
            )}

            {submitted ? (
              <span
                className={cx(
                  "mono w-[92px] shrink-0 text-right text-[12px]",
                  partCorrect ? "text-[var(--accent)]" : "text-[var(--danger)]",
                )}
              >
                {partCorrect ? "correct" : formatSigned(line.answer, mode)}
              </span>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ shared */

function Mini({
  children,
  label,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="flex h-7 w-7 items-center justify-center rounded-[4px] text-[12px] text-[var(--ink-3)] transition-colors hover:bg-[var(--rule)] hover:text-[var(--ink)] disabled:opacity-25 disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}

function CheckGlyph() {
  return (
    <svg width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M3.5 8.4l3 3 6-6.8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Tick({ tone }: { tone: "accent" }) {
  return (
    <span
      className={cx(
        "animate-draw mt-[1px] flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full",
        tone === "accent" && "text-[var(--accent)]",
      )}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
        <path
          d="M3 8.4l3.4 3.3L13 4.8"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function formatNumber(n: number): string {
  return Number.isInteger(n)
    ? n.toLocaleString()
    : n.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function formatSigned(n: number, mode: "delta" | "direction" | "value"): string {
  if (mode === "direction") return n > 0 ? "↑" : n < 0 ? "↓" : "—";
  if (n === 0) return "no change";
  return `${n > 0 ? "+" : "−"}${formatNumber(Math.abs(n))}`;
}
