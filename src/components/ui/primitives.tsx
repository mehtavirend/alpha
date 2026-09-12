"use client";

import { useEffect, useState } from "react";
import { cx } from "@/lib/cx";

// Re-exported so client components can keep taking everything from one module.
export { cx };

/**
 * Progress is persisted to localStorage, so the first client render must match
 * the server's empty state. Components that read the store gate on this.
 */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}

/**
 * Bonus is the app's unit of earned work, dollars, not points, because that is
 * the unit the job is actually keeping score in.
 */
export function bonus(amount: number): string {
  if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1000) return `$${(amount / 1000).toFixed(1)}K`;
  return `$${Math.round(amount)}`;
}

export function formatClock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function Label({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cx("label", className)}>{children}</div>;
}

export function Sheet({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx("sheet", className)} {...rest}>
      {children}
    </div>
  );
}

/** Thin progress rule. Track plus fill, no glow. */
export function Meter({
  value,
  className,
  height = 4,
  color = "var(--linked)",
  track = "var(--rule)",
}: {
  value: number;
  className?: string;
  height?: number;
  color?: string;
  track?: string;
}) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div
      className={cx("w-full overflow-hidden rounded-full", className)}
      style={{ height, background: track }}
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full transition-[width] duration-700 ease-out"
        style={{ width: `${pct}%`, background: color }}
      />
    </div>
  );
}

/** Three-mark grade for a level run. Quiet by design, no stars, no crowns. */
export function Grade({
  count,
  size = 6,
  gap = 4,
  color = "var(--brass)",
}: {
  count: number;
  size?: number;
  gap?: number;
  color?: string;
}) {
  return (
    <span
      className="inline-flex items-center"
      style={{ gap }}
      aria-label={`${count} of 3`}
    >
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: size,
            height: size,
            borderRadius: 2,
            background: i < count ? color : "transparent",
            boxShadow: i < count ? undefined : "inset 0 0 0 1px var(--rule-2)",
          }}
        />
      ))}
    </span>
  );
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline" | "ghost" | "quiet" | "inverse";
  size?: "sm" | "md" | "lg";
}) {
  const variants: Record<string, string> = {
    primary:
      // A disabled primary reads as unavailable, not as a filled button whose
      // label happens to be hard to read. White on --rule-2 looked like a bug.
      "bg-[var(--navy)] text-white hover:bg-[#1c4079] disabled:border disabled:border-[var(--rule-2)] disabled:bg-transparent disabled:text-[var(--ink-3)]",
    outline:
      "border border-[var(--rule-2)] bg-[var(--sheet)] text-[var(--ink)] hover:border-[var(--ink)]",
    ghost: "text-[var(--ink-2)] hover:bg-[var(--desk-2)] hover:text-[var(--ink)]",
    quiet: "text-[var(--ink-3)] hover:text-[var(--ink)]",
    // For use on the navy account panel. A variant rather than a className
    // override, because two colour utilities of equal specificity resolve by
    // stylesheet order and the override loses at random.
    inverse:
      "bg-white text-[var(--navy)] hover:bg-white/90 disabled:bg-white/40 disabled:text-[var(--navy)]/50",
  };
  const sizes: Record<string, string> = {
    sm: "h-9 px-4 text-[13px]",
    md: "h-11 px-5 text-[14px]",
    lg: "h-12 px-7 text-[15px]",
  };
  return (
    <button
      className={cx(
        "inline-flex cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] font-medium",
        "transition-colors duration-150 disabled:cursor-not-allowed",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--navy)]",
        variants[variant],
        sizes[size],
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Tag({
  children,
  tone = "neutral",
  font = "mono",
  className,
  style,
}: {
  children: React.ReactNode;
  /** Escape hatch for a module accent, which is data rather than a token. */
  style?: React.CSSProperties;
  /** Mono for figures and codes, sans for label text that reads as language. */
  font?: "mono" | "sans";
  tone?:
    | "neutral"
    | "quiet"
    | "navy"
    | "input"
    | "linked"
    | "flag"
    | "brass"
    | "solid";
  className?: string;
}) {
  const tones: Record<string, string> = {
    neutral: "border-[var(--rule-2)] text-[var(--ink-2)]",
    quiet: "border-[var(--rule)] text-[var(--ink-3)]",
    navy: "border-[#c3cfe2] bg-[var(--navy-soft)] text-[var(--navy)]",
    input: "border-[var(--input-line)] bg-[var(--input-soft)] text-[var(--input)]",
    linked:
      "border-[var(--linked-line)] bg-[var(--linked-soft)] text-[var(--linked)]",
    flag: "border-[var(--flag-line)] bg-[var(--flag-soft)] text-[var(--flag)]",
    brass: "border-[var(--brass-line)] bg-[var(--brass-soft)] text-[var(--brass)]",
    solid: "border-[var(--navy)] bg-[var(--navy)] text-white",
  };
  return (
    <span
      style={style}
      className={cx(
        "inline-flex items-center rounded-[4px] border px-2 py-[3px] text-[11.5px] tracking-[0.01em]",
        font === "mono" ? "mono" : "font-medium",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/**
 * The football field.
 *
 * A valuation range chart, repurposed for what the model actually knows: the
 * bar is the range the estimate could plausibly sit in, the tick is the current
 * estimate, the ghost is where it sat before this session. A concept sampled
 * twice draws a wide, honest band; one sampled ten times draws a tight one.
 */
export function FootballField({
  rows,
  className,
  animate = false,
  header,
}: {
  /** Optional column titles. Worth showing the first time a reader meets this. */
  header?: { label: string; note?: string; value: string };
  rows: Array<{
    id: string;
    label: string;
    /** 0..1 point estimate. */
    value: number;
    /** 0..1, how much to trust it. Drives the band width. */
    confidence: number;
    /** Optional prior estimate, drawn as a hollow mark. */
    ghost?: number;
    /** Right-hand annotation, e.g. "4/7". */
    note?: string;
  }>;
  className?: string;
  animate?: boolean;
}) {
  return (
    <ul className={cx("w-full", className)}>
      {header ? (
        <li className="meta flex items-center gap-4 border-b border-[var(--rule)] pb-2 sm:gap-6">
          <span className="w-[124px] shrink-0 sm:w-[168px]">{header.label}</span>
          {header.note ? (
            <span className="hidden w-[54px] shrink-0 sm:block">{header.note}</span>
          ) : null}
          <span className="min-w-0 flex-1">{header.value}</span>
          <span className="w-[38px] shrink-0 text-right">%</span>
        </li>
      ) : null}
      {rows.map((row, i) => {
        const spread = (1 - Math.max(0, Math.min(1, row.confidence))) * 0.26;
        const lo = Math.max(0.005, row.value - spread);
        const hi = Math.min(0.995, row.value + spread);
        const tone =
          row.value < 0.45
            ? "var(--flag)"
            : row.value < 0.65
              ? "var(--brass)"
              : "var(--linked)";
        return (
          <li
            key={row.id}
            className="flex items-center gap-4 border-b border-[var(--rule)] py-3 last:border-b-0 sm:gap-6"
          >
            <span className="w-[124px] shrink-0 truncate text-[13.5px] sm:w-[168px] sm:text-[14px]">
              {row.label}
            </span>

            {row.note ? (
              <span className="mono hidden w-[54px] shrink-0 text-[11px] text-[var(--ink-3)] sm:block">
                {row.note}
              </span>
            ) : null}

            <span className="relative h-[14px] min-w-0 flex-1">
              {/* Spine the whole range sits on. */}
              <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[var(--rule)]" />
              {/* The band: how uncertain this estimate is. */}
              <span
                className={cx(
                  "absolute top-1/2 h-[7px] -translate-y-1/2 rounded-[2px]",
                  animate && "animate-band",
                )}
                style={{
                  left: `${lo * 100}%`,
                  width: `${(hi - lo) * 100}%`,
                  background: tone,
                  opacity: 0.22,
                  animationDelay: animate ? `${i * 55}ms` : undefined,
                }}
              />
              {/* Where the estimate sat before this session. */}
              {row.ghost !== undefined && Math.abs(row.ghost - row.value) > 0.005 ? (
                <span
                  className="absolute top-1/2 h-[11px] w-px -translate-y-1/2"
                  style={{
                    left: `${row.ghost * 100}%`,
                    background: "var(--rule-2)",
                  }}
                />
              ) : null}
              {/* The estimate itself. */}
              <span
                className="absolute top-1/2 h-[13px] w-[2.5px] -translate-x-1/2 -translate-y-1/2 rounded-[1px] transition-[left] duration-700 ease-out"
                style={{ left: `${row.value * 100}%`, background: tone }}
              />
            </span>

            <span className="mono w-[38px] shrink-0 text-right text-[12px]">
              {Math.round(row.value * 100)}%
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function ArrowRight({ className }: { className?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      className={className}
      aria-hidden
    >
      <path
        d="M3 8h9.5M9 4.5L12.5 8 9 11.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Check({ className }: { className?: string }) {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <path
        d="M3 8.4l3.4 3.3L13 4.6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Cross({ className }: { className?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function Lock({ className }: { className?: string }) {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <rect x="3.4" y="6.9" width="9.2" height="6.2" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M5.8 6.9V5.4a2.2 2.2 0 014.4 0v1.5" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

/** The lock is part of the plan name wherever that name is visible. */
export function ProMark({
  tone = "quiet",
  className,
}: {
  tone?: "quiet" | "navy" | "solid";
  className?: string;
}) {
  const tones = {
    quiet: "text-[var(--ink-3)]",
    navy: "text-[var(--navy)]",
    solid: "text-white",
  } as const;

  return (
    <span className={cx("inline-flex items-center gap-1", tones[tone], className)}>
      <Lock className="h-[1em] w-[1em] shrink-0" />
      <span>Pro</span>
    </span>
  );
}
