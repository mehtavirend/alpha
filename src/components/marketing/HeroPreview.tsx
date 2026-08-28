"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cx } from "@/components/ui/primitives";

type Direction = "up" | "down" | "flat";

interface ModelRow {
  label: string;
  direction: Direction;
  value: string;
  note?: string;
  summary?: boolean;
}

interface Statement {
  short: string;
  title: string;
  subtitle: string;
  rows: ModelRow[];
}

const STATEMENTS: Statement[] = [
  {
    short: "IS",
    title: "Income Statement",
    subtitle: "Operating impact",
    rows: [
      { label: "D&A expense", direction: "up", value: "$20" },
      { label: "Pre-tax income", direction: "down", value: "$20" },
      { label: "Cash taxes", direction: "down", value: "$5", note: "25% tax rate" },
      { label: "Net income", direction: "down", value: "$15" },
    ],
  },
  {
    short: "CFS",
    title: "Cash Flow Statement",
    subtitle: "Indirect method",
    rows: [
      { label: "Net income", direction: "down", value: "$15" },
      { label: "D&A add-back", direction: "up", value: "$20" },
      { label: "Cash from operations", direction: "up", value: "$5" },
      { label: "Net change in cash", direction: "up", value: "$5" },
    ],
  },
  {
    short: "BS",
    title: "Balance Sheet",
    subtitle: "Balance check",
    rows: [
      { label: "Cash", direction: "up", value: "$5" },
      { label: "Net PP&E", direction: "down", value: "$20" },
      { label: "Total assets", direction: "down", value: "$15", summary: true },
      { label: "Retained earnings", direction: "down", value: "$15" },
      {
        label: "Total liabilities & equity",
        direction: "down",
        value: "$15",
        summary: true,
      },
    ],
  },
];

type DemoTarget = "direction" | "amount";

interface DemoFrame {
  statementIndex: number;
  rowIndex: number;
  target: DemoTarget;
  characters: number;
  duration: number;
}

const FRAMES: DemoFrame[] = STATEMENTS.flatMap((statement, statementIndex) =>
  statement.rows.flatMap((row, rowIndex) => [
    { statementIndex, rowIndex, target: "direction" as const, characters: 0, duration: 400 },
    { statementIndex, rowIndex, target: "amount" as const, characters: 0, duration: 220 },
    ...Array.from({ length: row.value.length }, (_, characterIndex) => ({
      statementIndex,
      rowIndex,
      target: "amount" as const,
      characters: characterIndex + 1,
      duration: characterIndex === row.value.length - 1 ? 260 : 145,
    })),
  ]),
);

/**
 * A real three-statement impact question rendered as a small workbook.
 * One cursor completes it in interview order: IS, CFS, then BS. The movement
 * teaches the method, not just the fact that the app has inputs.
 */
export function HeroPreview() {
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);
  const [frame, setFrame] = useState(-1);
  const [cursor, setCursor] = useState({ x: 0, y: 0, visible: false });

  useEffect(() => {
    if (reduceMotion) {
      setStarted(true);
      setFrame(FRAMES.length - 1);
      return;
    }

    const node = rootRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.28 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduceMotion]);

  useEffect(() => {
    if (!started || reduceMotion) return;

    let current = -1;
    let timer: ReturnType<typeof setTimeout>;
    const advance = () => {
      current += 1;
      setFrame(current);
      if (current < FRAMES.length - 1) {
        timer = setTimeout(advance, FRAMES[current].duration);
      }
    };
    timer = setTimeout(advance, 700);
    return () => clearTimeout(timer);
  }, [started, reduceMotion]);

  const active = frame >= 0 ? FRAMES[frame] : undefined;
  const activeTargetId = active
    ? `${active.statementIndex}-${active.rowIndex}-${active.target}`
    : undefined;

  useLayoutEffect(() => {
    if (reduceMotion || !activeTargetId) return;
    const root = rootRef.current;
    const target = root?.querySelector<HTMLElement>(
      `[data-demo-target="${activeTargetId}"]`,
    );
    if (!root || !target) return;

    const measure = () => {
      const rootRect = root.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      setCursor({
        x: targetRect.left - rootRect.left + targetRect.width * 0.62,
        y: targetRect.top - rootRect.top + targetRect.height * 0.55,
        visible: true,
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    observer.observe(target);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [activeTargetId, reduceMotion]);
  const completedStatements = STATEMENTS.map((statement, statementIndex) =>
    statement.rows.every((_, rowIndex) =>
      rowState(frame, statementIndex, rowIndex).complete,
    ),
  );

  return (
    <div
      ref={rootRef}
      className="relative mx-auto mt-14 w-full max-w-[1160px] px-1 md:mt-16"
      aria-hidden
    >
      <div className="overflow-hidden rounded-t-[9px] border border-b-0 border-[var(--rule-2)] border-t-[3px] border-t-[var(--navy)] bg-[var(--sheet)] shadow-[0_-1px_2px_rgba(16,23,32,0.03),0_28px_70px_-32px_rgba(16,23,32,0.38)]">
        <WorkbookHeader />

        <div className="px-5 pb-0 pt-6 md:px-8 md:pt-8">
          <div className="flex flex-col gap-3 border-b border-[var(--rule)] pb-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="serif max-w-[760px] text-[21px] leading-[1.3] md:text-[25px]">
                Depreciation increases by $20. Assuming a 25% tax rate, walk through
                the three-statement impact.
              </p>
              <p className="mt-2 text-[12.5px] text-[var(--ink-3)]">
                Complete the statements in order, then confirm the balance sheet balances.
              </p>
            </div>
            <div className="mono flex shrink-0 items-center gap-2 text-[11px] text-[var(--ink-3)]">
              {STATEMENTS.map((statement, index) => (
                <span
                  key={statement.short}
                  className={cx(
                    "flex h-7 min-w-8 items-center justify-center rounded-[5px] border px-2 transition-colors duration-300",
                    completedStatements[index]
                      ? "border-[var(--linked-line)] bg-[var(--linked-soft)] text-[var(--linked)]"
                      : active?.statementIndex === index
                        ? "border-[var(--input-line)] bg-[var(--input-soft)] text-[var(--input)]"
                        : "border-[var(--rule)] bg-[var(--sheet-2)]",
                  )}
                >
                  {statement.short}
                </span>
              ))}
            </div>
          </div>

          <div className="grid gap-px bg-[var(--rule)] lg:grid-cols-3">
            {STATEMENTS.map((statement, statementIndex) => (
              <StatementTable
                key={statement.short}
                statement={statement}
                statementIndex={statementIndex}
                frame={frame}
                active={active}
                reduceMotion={Boolean(reduceMotion)}
              />
            ))}
          </div>
        </div>
      </div>
      {!reduceMotion ? (
        <DemoCursor
          x={cursor.x}
          y={cursor.y}
          visible={cursor.visible}
          clicking={active?.target === "direction"}
          pulseKey={activeTargetId}
        />
      ) : null}
    </div>
  );
}

function StatementTable({
  statement,
  statementIndex,
  frame,
  active,
  reduceMotion,
}: {
  statement: Statement;
  statementIndex: number;
  frame: number;
  active?: DemoFrame;
  reduceMotion: boolean;
}) {
  const statementActive = active?.statementIndex === statementIndex;
  return (
    <section className="min-w-0 bg-[var(--sheet)]">
      <div
        className={cx(
          "border-b px-4 py-3 transition-colors duration-300",
          statementActive
            ? "border-[var(--input-line)] bg-[var(--input-soft)]"
            : "border-[var(--rule)] bg-[var(--sheet-2)]",
        )}
      >
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-[13.5px] font-semibold text-[var(--ink)]">
            {statement.title}
          </h3>
          <span className="mono text-[9.5px] text-[var(--ink-3)]">
            {statement.subtitle}
          </span>
        </div>
      </div>
      <div className="px-3 pb-3">
        {statement.rows.map((row, rowIndex) => (
          <ModelRow
            key={row.label}
            row={row}
            state={rowState(frame, statementIndex, rowIndex)}
            activeTarget={
              active?.statementIndex === statementIndex && active.rowIndex === rowIndex
                ? active.target
                : undefined
            }
            targetId={`${statementIndex}-${rowIndex}`}
            reduceMotion={reduceMotion}
          />
        ))}
      </div>
    </section>
  );
}

function ModelRow({
  row,
  state,
  activeTarget,
  targetId,
  reduceMotion,
}: {
  row: ModelRow;
  state: { directionSelected: boolean; typedValue: string; complete: boolean };
  activeTarget?: DemoTarget;
  targetId: string;
  reduceMotion: boolean;
}) {
  return (
    <div
      className={cx(
        "relative flex min-h-[52px] items-center gap-2 border-b border-[var(--rule)] px-1 transition-colors duration-300",
        row.summary && "bg-[var(--input-soft)]/45",
        activeTarget && "bg-[var(--input-soft)]/70",
      )}
    >
      <div className="min-w-0 flex-1">
        <span className="block truncate text-[12.5px] text-[var(--ink)]">{row.label}</span>
        {row.note ? (
          <span className="mono mt-0.5 block text-[9px] text-[var(--ink-3)]">
            {row.note}
          </span>
        ) : null}
      </div>

      <DirectionControl
        direction={row.direction}
        answered={state.directionSelected}
        targetId={`${targetId}-direction`}
      />

      <motion.span
        className={cx(
          "mono relative flex h-8 w-[58px] shrink-0 items-center justify-end rounded-[5px] border px-2 text-[12px]",
          state.typedValue
            ? "border-[var(--input-line)] bg-white text-[var(--input)]"
            : "border-[var(--rule-2)] bg-white text-transparent",
        )}
        initial={false}
        animate={{ scale: activeTarget === "amount" && !reduceMotion ? [1, 1.025, 1] : 1 }}
        transition={{ duration: 0.34 }}
        data-demo-target={`${targetId}-amount`}
      >
        <span>{state.typedValue || "$00"}</span>
        {activeTarget === "amount" && !reduceMotion ? (
          <motion.span
            className="ml-px h-[14px] w-px bg-[var(--input)]"
            animate={{ opacity: [1, 1, 0, 0] }}
            transition={{ duration: 0.52, repeat: Infinity }}
          />
        ) : null}
      </motion.span>
    </div>
  );
}

function DirectionControl({
  direction,
  answered,
  targetId,
}: {
  direction: Direction;
  answered: boolean;
  targetId: string;
}) {
  const options: Array<{ id: Direction; glyph: string }> = [
    { id: "up", glyph: "↑" },
    { id: "flat", glyph: "–" },
    { id: "down", glyph: "↓" },
  ];
  return (
    <span className="flex shrink-0 overflow-hidden rounded-[5px] border border-[var(--rule-2)] bg-white">
      {options.map((option, index) => {
        const selected = answered && option.id === direction;
        return (
          <span
            key={option.id}
            data-demo-target={option.id === direction ? targetId : undefined}
            className={cx(
              "relative flex h-8 w-7 items-center justify-center text-[11px] transition-colors duration-200",
              index > 0 && "border-l border-[var(--rule-2)]",
              selected ? "bg-[var(--input)] text-white" : "text-[var(--ink-3)]",
            )}
          >
            {option.glyph}
          </span>
        );
      })}
    </span>
  );
}

function DemoCursor({
  x,
  y,
  visible,
  clicking,
  pulseKey,
}: {
  x: number;
  y: number;
  visible: boolean;
  clicking: boolean;
  pulseKey?: string;
}) {
  return (
    <motion.span
      className="pointer-events-none absolute left-0 top-0 z-20 text-[var(--ink)] drop-shadow-[0_2px_2px_rgba(255,255,255,0.9)]"
      initial={false}
      animate={{ opacity: visible ? 1 : 0, x, y }}
      transition={{
        opacity: { duration: 0.12 },
        x: { type: "spring", stiffness: 190, damping: 25, mass: 0.72 },
        y: { type: "spring", stiffness: 190, damping: 25, mass: 0.72 },
      }}
    >
      <svg width="18" height="22" viewBox="0 0 18 22" fill="none" aria-hidden>
        <path
          d="M2 1.75V17.2l4.05-3.54 2.65 6.05 2.42-1.06-2.58-5.88h5.7L2 1.75Z"
          fill="currentColor"
          stroke="white"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
      </svg>
      {clicking ? (
        <motion.span
          key={pulseKey}
          className="absolute -left-2 -top-2 h-7 w-7 rounded-full border border-[var(--input)]"
          initial={{ opacity: 0.75, scale: 0.4 }}
          animate={{ opacity: 0, scale: 1.35 }}
          transition={{ duration: 0.42, delay: 0.12 }}
        />
      ) : null}
    </motion.span>
  );
}

function WorkbookHeader() {
  return (
    <div className="flex min-h-[52px] items-center justify-between gap-4 border-b border-[#27466f] bg-[var(--navy)] px-5 py-2.5 text-white md:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid h-8 w-8 shrink-0 grid-cols-2 gap-[2px] rounded-[5px] border border-white/25 bg-white/10 p-[7px]" aria-hidden>
          <span className="border border-white/65" />
          <span className="border border-white/65" />
          <span className="border border-white/65" />
          <span className="border border-white/65" />
        </span>
        <p className="mono truncate text-[11.5px] font-medium text-white/92 md:text-[12px]">
          Accounting practice.xlsx
        </p>
      </div>
      <span className="shrink-0 text-[13px] font-semibold text-white">
        Interview drill
      </span>
    </div>
  );
}

function rowState(frame: number, statementIndex: number, rowIndex: number) {
  const row = STATEMENTS[statementIndex].rows[rowIndex];
  const directionFrame = FRAMES.findIndex(
    (candidate) =>
      candidate.statementIndex === statementIndex &&
      candidate.rowIndex === rowIndex &&
      candidate.target === "direction",
  );
  const amountFrames = FRAMES.filter(
    (candidate) =>
      candidate.statementIndex === statementIndex &&
      candidate.rowIndex === rowIndex &&
      candidate.target === "amount",
  );
  const finalAmountFrame = FRAMES.findIndex(
    (candidate) => candidate === amountFrames[amountFrames.length - 1],
  );
  const current = FRAMES[frame];
  const typingThisRow =
    current?.statementIndex === statementIndex &&
    current.rowIndex === rowIndex &&
    current.target === "amount";
  const typedValue =
    frame >= finalAmountFrame
      ? row.value
      : typingThisRow
        ? row.value.slice(0, current.characters)
        : "";

  return {
    directionSelected: frame >= directionFrame,
    typedValue,
    complete: frame >= finalAmountFrame,
  };
}
