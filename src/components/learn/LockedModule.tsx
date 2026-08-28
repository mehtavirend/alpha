"use client";

import Link from "next/link";
import type { Module } from "@/content/types";
import { ArrowRight, Button, Lock, ProMark, Tag } from "@/components/ui/primitives";

/**
 * A module the account cannot open yet.
 *
 * It names what is behind the lock rather than hiding it: someone deciding
 * whether to pay needs to see how much curriculum is on the other side, but
 * none of the level structure or question content is rendered.
 */
export function LockedModule({
  module: mod,
  index,
}: {
  module: Module;
  index: number;
}) {
  return (
    <section className="sheet mt-5 overflow-hidden">
      <div
        className="h-[3px] w-full opacity-40"
        style={{ background: mod.accent }}
        aria-hidden
      />

      <div className="flex flex-col gap-6 px-5 py-6 md:flex-row md:items-center md:justify-between md:gap-12 md:px-8 md:py-7">
        <div className="max-w-[560px]">
          <div className="flex items-center gap-3">
            <span className="mono text-[11.5px] text-[var(--ink-3)]">
              {String(index + 1).padStart(2, "0")}
            </span>
            <h2 className="serif text-[23px] font-medium text-[var(--ink-2)] md:text-[26px]">
              {mod.name}
            </h2>
            <Tag tone="quiet">
              <ProMark />
            </Tag>
          </div>
          <p className="mt-2 text-[14.5px] leading-[1.6] text-[var(--ink-2)]">
            {mod.description}
          </p>
        </div>

        <div className="shrink-0">
          <Link href="/pricing">
            <Button variant="outline" className="w-full md:w-auto">
              <Lock />
              Unlock the remaining modules
              <ArrowRight />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
