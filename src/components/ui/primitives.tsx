"use client";

import { useEffect, useState } from "react";

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/**
 * Progress is persisted to localStorage, so the first client render must match
 * the server's empty state. Components that read the store gate on this.
 */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}

/** Mono, tracked-out section label. The workhorse of the type hierarchy. */
export function Eyebrow({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cx("eyebrow", className)}>{children}</div>;
}

export function Rule({ className }: { className?: string }) {
  return <div className={cx("h-px w-full bg-[var(--rule)]", className)} />;
}

/** Thin progress rule. No glow, no rounding beyond a hairline. */
export function Meter({
  value,
  className,
  height = 2,
  color = "var(--accent)",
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
      className={cx("w-full overflow-hidden", className)}
      style={{ height, background: track }}
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full transition-[width] duration-700 ease-out"
        style={{ width: `${pct}%`, background: color }}
      />
    </div>
  );
}

/**
 * Three-segment score indicator. Replaces the usual star row — same
 * information, none of the arcade connotation.
 */
export function ScoreMarks({
  count,
  size = 5,
  gap = 3,
}: {
  count: number;
  size?: number;
  gap?: number;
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
            background: i < count ? "var(--accent)" : "transparent",
            boxShadow: i < count ? undefined : "inset 0 0 0 1px var(--rule-strong)",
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
  variant?: "primary" | "outline" | "ghost" | "accent";
  size?: "sm" | "md" | "lg";
}) {
  const variants: Record<string, string> = {
    primary:
      "bg-[var(--ink)] text-white hover:bg-[#2b2f36] disabled:bg-[var(--ink-4)] disabled:text-white/80",
    accent: "bg-[var(--accent)] text-white hover:bg-[#16724f]",
    outline:
      "border border-[var(--rule-strong)] bg-transparent text-[var(--ink)] hover:border-[var(--ink)] hover:bg-white",
    ghost: "text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-[var(--paper-2)]",
  };
  const sizes: Record<string, string> = {
    sm: "h-8 px-3.5 text-[13px]",
    md: "h-10 px-5 text-[14px]",
    lg: "h-12 px-7 text-[15px]",
  };
  return (
    <button
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-[-0.01em]",
        "transition-colors duration-150 disabled:cursor-not-allowed",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]",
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
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "accent" | "danger" | "quiet";
  className?: string;
}) {
  const tones: Record<string, string> = {
    neutral: "border-[var(--rule-strong)] text-[var(--ink-2)]",
    quiet: "border-[var(--rule)] text-[var(--ink-3)]",
    accent: "border-[var(--accent-line)] bg-[var(--accent-soft)] text-[var(--accent)]",
    danger: "border-[var(--danger-line)] bg-[var(--danger-soft)] text-[var(--danger)]",
  };
  return (
    <span
      className={cx(
        "mono inline-flex items-center rounded-[3px] border px-1.5 py-[3px] text-[10.5px] uppercase tracking-[0.09em]",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Bordered container. Square-ish, hairline, no shadow unless asked. */
export function Panel({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cx(
        "rounded-[var(--radius)] border border-[var(--rule)] bg-[var(--surface)]",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function Ring({
  value,
  size = 44,
  stroke = 3,
  color = "var(--accent)",
  track = "var(--rule)",
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  track?: string;
  children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value));
  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      {children ? (
        <span className="absolute inset-0 flex items-center justify-center">{children}</span>
      ) : null}
    </div>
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
