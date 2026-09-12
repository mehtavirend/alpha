"use client";

import Link from "next/link";
import type { Module } from "@/content/types";
import { ArrowRight, Lock, ProMark, Tag } from "@/components/ui/primitives";

/**
 * A module the account cannot open yet.
 *
 * It names what is behind the lock rather than hiding it: someone deciding
 * whether to pay needs to see how much curriculum is on the other side, but
 * none of the level structure or question content is rendered.
 *
 * Locked modules are compact rows rather than full sheets. Five identical
 * unlock cards read as an upsell wall, while five quiet rows read as the rest
 * of the curriculum, which is what they are.
 */
export function LockedModule({
  module: mod,
  index,
}: {
  module: Module;
  index: number;
}) {
  const questionCount = mod.levels.reduce((sum, level) => sum + level.questions.length, 0);

  return (
    <Link
      href="/pricing"
      className="sheet group mt-3 flex items-start gap-4 px-5 py-5 transition-colors hover:border-[var(--rule-2)] md:items-center md:gap-6 md:px-7 md:py-5"
    >
      <span
        aria-hidden
        className="mt-1 h-9 w-[3px] shrink-0 rounded-full opacity-45 md:mt-0"
        style={{ background: mod.accent }}
      />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="mono text-[11.5px] text-[var(--ink-3)]">
            {String(index + 1).padStart(2, "0")}
          </span>
          <h2 className="serif text-[21px] font-medium text-[var(--ink-2)] md:text-[23px]">
            {mod.name}
          </h2>
          <Tag tone="quiet">
            <ProMark />
          </Tag>
        </div>
        <p className="mt-1.5 max-w-[620px] text-[14px] leading-[1.6] text-[var(--ink-3)]">
          {mod.description}
        </p>
      </div>

      <div className="hidden shrink-0 items-center gap-6 md:flex">
        <span className="flex items-center gap-1.5">
          <Tag tone="navy" font="sans">{mod.levels.length} levels</Tag>
          <Tag tone="input" font="sans">{questionCount} questions</Tag>
        </span>
        <span className="flex items-center gap-1.5 text-[13.5px] text-[var(--ink-2)] transition-colors group-hover:text-[var(--navy)]">
          <Lock />
          Unlock
          <ArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" />
        </span>
      </div>

      <span className="mono shrink-0 self-center text-[11.5px] text-[var(--ink-3)] md:hidden">
        <Lock />
      </span>
    </Link>
  );
}
