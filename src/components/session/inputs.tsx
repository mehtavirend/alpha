"use client";

import { useEffect, useMemo, useState } from "react";
import type {
  ChoiceQuestion,
  Difficulty,
  ImpactQuestion,
  ModelLine,
  ModelQuestion,
  MultiQuestion,
  NumericQuestion,
  OrderQuestion,
} from "@/content/types";
import { DIFFICULTY_WEIGHT } from "@/content/types";
import type { AnswerValue, GradeResult } from "@/lib/grade";
import { seededShuffle } from "@/lib/shuffle";
import { bonus, cx } from "@/components/ui/primitives";
import { BONUS_PER_XP, XP_PER_CORRECT } from "@/store/progress";

export interface InputProps<Q, A extends AnswerValue> {
  question: Q;
  answer: A;
  onChange: (answer: A) => void;
  /** Present once the answer has been submitted; inputs become read-only. */
  result?: GradeResult;
}

type RowState = "idle" | "picked" | "correct" | "wrong";

const LETTERS = ["A", "B", "C", "D", "E", "F"];

/**
 * Every selectable row in a session shares this shell.
 *
 * Picked rows are blue, following the model-formatting convention the questions
 * themselves are about: blue is the value the analyst supplied by hand. Green
 * and red only ever appear after grading.
 */
function rowShell(state: RowState, interactive: boolean): string {
  return cx(
    "relative flex w-full items-start gap-4 rounded-[var(--radius-sm)] border px-4 py-3.5 text-left transition-all duration-150",
    interactive && "cursor-pointer",
    state === "idle" && "border-[var(--rule-2)] bg-[var(--sheet)]",
    state === "idle" && interactive && "hover:border-[var(--ink-3)] hover:bg-[var(--sheet-2)]",
    state === "picked" && "border-[var(--input)] bg-[var(--input-soft)]",
    state === "correct" && "border-[var(--linked)] bg-[var(--linked-soft)]",
    state === "wrong" && "border-[var(--flag)] bg-[var(--flag-soft)]",
  );
}

function badge(state: RowState): string {
  return cx(
    "mono mt-[1px] flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[4px] border text-[11px] transition-colors",
    state === "idle" && "border-[var(--rule-2)] text-[var(--ink-3)]",
    state === "picked" && "border-[var(--input)] bg-[var(--input)] text-white",
    state === "correct" && "border-[var(--linked)] bg-[var(--linked)] text-white",
    state === "wrong" && "border-[var(--flag)] bg-[var(--flag)] text-white",
  );
}

function earnedDollars(difficulty: Difficulty): number {
  return Math.round(XP_PER_CORRECT * DIFFICULTY_WEIGHT[difficulty]) * BONUS_PER_XP;
}

/**
 * A one-shot reward moment next to a correct answer. Purely decorative: the
 * real numbers live in the graded row and the feedback sheet, so this is
 * aria-hidden and never intercepts a click.
 */
function EarnedPopup({ amount, className }: { amount: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={cx(
        "animate-earn-pop mono pointer-events-none absolute z-10 rounded-full border border-[var(--brass-line)] bg-[var(--brass-soft)] px-2.5 py-1 text-[13px] font-semibold text-[var(--brass)] shadow-sm",
        className,
      )}
    >
      +{bonus(amount)}
    </span>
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
            {submitted && picked && isAnswer ? (
              <EarnedPopup
                amount={earnedDollars(question.difficulty)}
                className="right-3 top-1/2 -translate-y-1/2"
              />
            ) : null}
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
  // All-or-nothing grading: on a correct answer every picked row is also an
  // answer row, so the popup only goes on the first one to avoid stacking.
  const firstCorrectId =
    submitted && result?.correct
      ? question.options.find((o) => picked.has(o.id))?.id
      : undefined;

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
            {option.id === firstCorrectId ? (
              <EarnedPopup
                amount={earnedDollars(question.difficulty)}
                className="right-3 top-1/2 -translate-y-1/2"
              />
            ) : null}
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
    <div className="relative max-w-[420px]">
      {submitted && correct ? (
        <EarnedPopup amount={earnedDollars(question.difficulty)} className="-top-2 right-0" />
      ) : null}
      <div
        className={cx(
          "flex items-baseline gap-2.5 border-b-2 pb-3 transition-colors",
          !submitted && "border-[var(--rule-2)] focus-within:border-[var(--input)]",
          submitted && correct && "border-[var(--linked)]",
          submitted && !correct && "border-[var(--flag)]",
        )}
      >
        {dollars ? (
          <span className="mono text-[26px] text-[var(--ink-3)]">$</span>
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
          className={cx(
            "mono w-full bg-transparent text-[32px] font-medium tracking-[-0.02em] outline-none placeholder:text-[var(--ink-3)] disabled:opacity-100",
            // Blue is the hardcode: a figure the analyst typed, not one derived.
            !submitted && "text-[var(--input)]",
          )}
        />
        {question.unit && !dollars ? (
          <span className="mono shrink-0 text-[15px] text-[var(--ink-3)]">{question.unit}</span>
        ) : null}
      </div>
      <div className="mono mt-3 flex items-baseline justify-between gap-4 text-[11.5px] text-[var(--ink-3)]">
        {/* Only an authored format note earns a line here. "Enter a number"
            describes the input the student is already looking at. */}
        <span>{question.format ?? ""}</span>
        {submitted && !correct ? (
          <span className="text-[var(--linked)]">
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
    <div className="relative">
      {submitted && result?.correct ? (
        <EarnedPopup amount={earnedDollars(question.difficulty)} className="right-0 top-0" />
      ) : null}
      <div className="mono mb-3 text-[11px] text-[var(--ink-3)]">
        Your sequence
      </div>
      <ol
        className={cx(
          "flex flex-col",
          placed.length === 0 &&
            "rounded-[7px] border border-dashed border-[var(--rule-2)]",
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
          <div className="mono mb-3 text-[11px] text-[var(--ink-3)]">
            Steps
          </div>
          <div className="flex flex-wrap gap-2">
            {remaining.map((step) => (
              <button
                key={step.id}
                type="button"
                onClick={() => place(step.id)}
                className="rounded-[6px] border border-[var(--rule-2)] bg-[var(--sheet)] px-3.5 py-2.5 text-left text-[14px] leading-[1.45] transition-colors hover:border-[var(--ink)] hover:bg-[var(--sheet-2)]"
              >
                {step.text}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {submitted && !result?.correct ? (
        <div className="mt-6 border-t border-[var(--rule)] pt-5">
          <div className="mono mb-3 text-[11px] text-[var(--linked)]">
            Correct order
          </div>
          <ol className="flex flex-col gap-2">
            {question.steps.map((step, i) => (
              <li key={step.id} className="flex gap-3 text-[14px] leading-[1.5]">
                <span className="mono shrink-0 text-[var(--ink-3)]">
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
type ResponseMode = "value" | "direction" | "delta";

/**
 * Inverse of `push()`'s composition below. Used to seed direction/magnitude
 * state from an already-submitted answer, so a question restored for
 * read-only review (rather than answered live) renders what was actually
 * picked instead of a blank slate.
 */
function decomposeLine(
  value: number | null,
  mode: ResponseMode,
): { dir: Direction; mag: number | null } {
  if (value === null) return { dir: null, mag: null };
  if (mode === "value") return { dir: null, mag: value };
  if (mode === "direction") return { dir: value as Direction, mag: null };
  if (value === 0) return { dir: 0, mag: null };
  return { dir: value > 0 ? 1 : -1, mag: Math.abs(value) };
}

export function ImpactInput({
  question,
  answer,
  onChange,
  result,
}: InputProps<ImpactQuestion, Extract<AnswerValue, { kind: "impact" }>>) {
  const submitted = Boolean(result);
  const mode = question.mode ?? "delta";

  /*
   * Direction and magnitude are tracked separately rather than being derived
   * from the signed answer. Deriving them reactively breaks the moment a
   * student picks a direction before typing a number: the signed value would
   * be -0, which reads back as "no change" and disables the field they were
   * about to type into. So this seeds initial state from `answer` (needed for
   * a read-only review render, where `answer` arrives already-submitted, and
   * harmless for a fresh live answer, which arrives blank) but resets only on
   * a genuine question change, never as `answer` itself changes turn by turn.
   */
  const seedFromAnswer = () => ({
    dirs: Object.fromEntries(
      question.lines.map((l) => [l.id, decomposeLine(answer.lines[l.id] ?? null, mode).dir]),
    ) as Record<string, Direction>,
    mags: Object.fromEntries(
      question.lines.map((l) => [l.id, decomposeLine(answer.lines[l.id] ?? null, mode).mag]),
    ) as Record<string, number | null>,
  });

  const [dirs, setDirs] = useState<Record<string, Direction>>(() => seedFromAnswer().dirs);
  const [mags, setMags] = useState<Record<string, number | null>>(() => seedFromAnswer().mags);

  useEffect(() => {
    const seeded = seedFromAnswer();
    setDirs(seeded.dirs);
    setMags(seeded.mags);
    // Intentionally only reacts to the question changing, not to `answer`
    // itself, per the note above.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question.id]);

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
    <div className="relative border-t border-[var(--rule)]">
      {submitted && result?.correct ? (
        <EarnedPopup amount={earnedDollars(question.difficulty)} className="-top-3 right-2" />
      ) : null}
      {question.lines.map((line) => {
        return (
          <WorkbookLine
            key={line.id}
            line={{ ...line, response: mode }}
            direction={dirs[line.id]}
            magnitude={mags[line.id]}
            submitted={submitted}
            partCorrect={result?.parts?.[line.id]}
            onDirection={setDirection}
            onMagnitude={setMagnitude}
          />
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------- model */

export function ModelInput({
  question,
  answer,
  onChange,
  result,
}: InputProps<ModelQuestion, Extract<AnswerValue, { kind: "model" }>>) {
  const submitted = Boolean(result);
  const lines = useMemo(
    () => question.sections.flatMap((section) => section.lines),
    [question.sections],
  );
  // See the identical comment in ImpactInput: seeds from `answer` on mount
  // and on a genuine question change only, never reactively as `answer`
  // itself changes turn by turn (that would fight live edits).
  const seedFromAnswer = () => ({
    dirs: Object.fromEntries(
      lines.map((line) => [line.id, decomposeLine(answer.lines[line.id] ?? null, line.response).dir]),
    ) as Record<string, Direction>,
    mags: Object.fromEntries(
      lines.map((line) => [line.id, decomposeLine(answer.lines[line.id] ?? null, line.response).mag]),
    ) as Record<string, number | null>,
  });

  const [dirs, setDirs] = useState<Record<string, Direction>>(() => seedFromAnswer().dirs);
  const [mags, setMags] = useState<Record<string, number | null>>(() => seedFromAnswer().mags);

  useEffect(() => {
    const seeded = seedFromAnswer();
    setDirs(seeded.dirs);
    setMags(seeded.mags);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question.id]);

  const push = (nextDirs: Record<string, Direction>, nextMags: Record<string, number | null>) => {
    const values: Record<string, number | null> = {};
    for (const line of lines) {
      const direction = nextDirs[line.id];
      const magnitude = nextMags[line.id];
      if (line.response === "value") values[line.id] = magnitude;
      else if (line.response === "direction") values[line.id] = direction;
      else if (direction === null) values[line.id] = null;
      else if (direction === 0) values[line.id] = 0;
      else values[line.id] = magnitude === null ? null : direction * Math.abs(magnitude);
    }
    onChange({ kind: "model", lines: values });
  };

  const setDirection = (lineId: string, direction: -1 | 0 | 1) => {
    const nextDirs = { ...dirs, [lineId]: direction };
    const nextMags = direction === 0 ? { ...mags, [lineId]: null } : mags;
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
    <div
      className={cx(
        "relative grid gap-4",
        question.sections.length >= 3 && "xl:grid-cols-3",
      )}
    >
      {submitted && result?.correct ? (
        <EarnedPopup amount={earnedDollars(question.difficulty)} className="-top-3 right-0" />
      ) : null}
      {question.sections.map((section) => (
        <section
          key={section.id}
          className="overflow-hidden rounded-[var(--radius-sm)] border border-[var(--rule)] bg-[var(--sheet)]"
        >
          <header className="border-b border-[var(--rule)] bg-[var(--desk)] px-4 py-3">
            <h3 className="text-[14px] font-semibold">{section.title}</h3>
            {section.note ? (
              <p className="mono mt-1 text-[10.5px] text-[var(--ink-3)]">{section.note}</p>
            ) : null}
          </header>
          {section.lines.map((line) => (
            <WorkbookLine
              key={line.id}
              line={{ ...line, unit: line.unit ?? question.unit }}
              direction={dirs[line.id]}
              magnitude={mags[line.id]}
              submitted={submitted}
              partCorrect={result?.parts?.[line.id]}
              onDirection={setDirection}
              onMagnitude={setMagnitude}
            />
          ))}
        </section>
      ))}
    </div>
  );
}

function WorkbookLine({
  line,
  direction,
  magnitude,
  submitted,
  partCorrect,
  onDirection,
  onMagnitude,
}: {
  line: ModelLine;
  direction: Direction;
  magnitude: number | null;
  submitted: boolean;
  partCorrect?: boolean;
  onDirection: (lineId: string, direction: -1 | 0 | 1) => void;
  onMagnitude: (lineId: string, magnitude: number | null) => void;
}) {
  const normalizedUnit = line.unit?.trim();
  const currency = normalizedUnit?.startsWith("$") ?? false;
  const currencyPrefix = currency ? normalizedUnit?.split(/\s+/)[0] : undefined;
  const suffix = currency ? undefined : normalizedUnit;
  const inputShell = "mono flex h-9 items-center rounded-[6px] border border-[var(--rule-2)] bg-[var(--sheet)] text-[13.5px] text-[var(--input)] outline-none focus-within:border-[var(--input)]";
  return (
    <div
      className={cx(
        "flex flex-wrap items-center gap-x-3 gap-y-3 border-b border-[var(--rule)] px-3 py-3.5 transition-colors last:border-b-0",
        submitted && partCorrect && "bg-[var(--linked-soft)]",
        submitted && partCorrect === false && "bg-[var(--flag-soft)]",
      )}
    >
      <span className="min-w-[120px] flex-1 text-[13.5px]">{line.label}</span>
      {line.response === "value" ? (
        <label className={cx(inputShell, "w-28 px-2.5")}>
          {currencyPrefix ? <span className="text-[10px] text-[var(--ink-3)]">{currencyPrefix}</span> : null}
          <input type="number" step="any" disabled={submitted} value={magnitude ?? ""} onChange={(event) => onMagnitude(line.id, event.target.value === "" ? null : Number(event.target.value))} placeholder="0" className="min-w-0 flex-1 bg-transparent text-right outline-none disabled:opacity-100" />
          {suffix ? <span className="ml-1 text-[10px] text-[var(--ink-3)]">{suffix}</span> : null}
        </label>
      ) : (
        <>
          <div className="flex shrink-0 overflow-hidden rounded-[6px] border border-[var(--rule-2)] bg-[var(--sheet)]">
            {([1, 0, -1] as const).map((next, index) => (
              <button
                key={next}
                type="button"
                disabled={submitted}
                onClick={() => onDirection(line.id, next)}
                aria-label={next === 1 ? "Increase" : next === -1 ? "Decrease" : "No change"}
                className={cx(
                  "h-9 w-9 text-[14px] transition-colors",
                  index > 0 && "border-l border-[var(--rule-2)]",
                  direction === next
                    ? "bg-[var(--input)] text-white"
                    : "text-[var(--ink-3)] hover:bg-[var(--desk)] hover:text-[var(--ink)]",
                )}
              >
                {next === 1 ? "↑" : next === -1 ? "↓" : "–"}
              </button>
            ))}
          </div>
          {line.response === "delta" ? (
            <label className={cx(inputShell, "w-24 px-2", (direction === 0 || direction === null) && "bg-[var(--desk)] text-[var(--ink-3)]")}>
              {currencyPrefix ? <span className="text-[10px] text-[var(--ink-3)]">{currencyPrefix}</span> : null}
              <input type="number" step="any" min={0} disabled={submitted || direction === 0 || direction === null} value={magnitude ?? ""} onChange={(event) => onMagnitude(line.id, event.target.value === "" ? null : Number(event.target.value))} placeholder="0" className="min-w-0 flex-1 bg-transparent text-right outline-none" />
              {suffix ? <span className="ml-1 text-[10px] text-[var(--ink-3)]">{suffix}</span> : null}
            </label>
          ) : null}
        </>
      )}
      {submitted ? (
        <span className={cx("mono w-[76px] text-right text-[11px]", partCorrect ? "text-[var(--linked)]" : "text-[var(--flag)]")}>
          {partCorrect ? "correct" : formatSigned(line.answer, line.response)}
        </span>
      ) : null}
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
        tone === "accent" && "text-[var(--linked)]",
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
  if (mode === "direction") return n > 0 ? "↑" : n < 0 ? "↓" : "–";
  if (n === 0) return "no change";
  return `${n > 0 ? "+" : "−"}${formatNumber(Math.abs(n))}`;
}
