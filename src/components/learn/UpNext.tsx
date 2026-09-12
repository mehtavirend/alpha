"use client";

import { useRouter } from "next/navigation";
import type { Module } from "@/content/types";
import type { Recommendation } from "@/lib/adaptive";
import { ArrowRight, Button } from "@/components/ui/primitives";

/**
 * What to do next, and nothing else.
 *
 * It is the only surface on Learn that is not a white sheet: everything else on
 * the page is curriculum rendered on paper, so the one action worth taking
 * inverts to navy. The level shown is whatever the recommender currently ranks
 * first, so it moves as the student's record changes.
 */
export function UpNext({
  recommendation,
  nextModule,
  started,
}: {
  recommendation?: Recommendation;
  nextModule?: Module;
  started: boolean;
}) {
  const router = useRouter();

  return (
    <section className="relative overflow-hidden rounded-[var(--radius-lg)] bg-[var(--navy)] text-white shadow-[var(--shadow-raise)]">
      {/* The module's own colour, the same rule its sheet carries below. */}
      {nextModule ? (
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 h-[3px]"
          style={{ background: nextModule.accent }}
        />
      ) : null}
      <div className="flex flex-col gap-8 px-6 py-8 md:flex-row md:items-center md:justify-between md:gap-12 md:px-9 md:py-9">
        <div className="min-w-0">
          <p className="text-[13px] font-medium tracking-[0.01em] text-white/75">
            {started ? "Up next" : "Start here"}
          </p>

          {recommendation && nextModule ? (
            <>
              {/*
                Title first, then its summary, then the pills. The pills describe
                the level, so they read as its caption. Wedged above the heading
                they pushed the title off the block's optical centre.
              */}
              <h2 className="serif mt-2.5 text-[28px] leading-[1.15] md:text-[34px]">
                {recommendation.level.title}
              </h2>
              {/*
                The level's own summary, not the recommender's reasoning. Every
                level carries one, so the line is present and roughly the same
                length whichever level comes up.
              */}
              <p className="mt-2 max-w-[560px] text-[14.5px] leading-[1.6] text-white/80">
                {recommendation.level.summary}
              </p>
              {/* Chips, not hairlines. An outline alone at 20% white was
                  legible on a monitor and gone on a laptop in daylight. */}
              <div className="mt-4 flex flex-wrap gap-1.5 text-[11.5px] font-medium">
                <span
                  className="rounded-[4px] border px-2.5 py-[4px]"
                  style={{
                    borderColor: `color-mix(in srgb, ${nextModule.accent} 55%, white)`,
                    background: `color-mix(in srgb, ${nextModule.accent} 22%, transparent)`,
                    color: `color-mix(in srgb, ${nextModule.accent} 22%, white)`,
                  }}
                >
                  {nextModule.name}
                </span>
                <span className="rounded-[4px] border border-white/35 bg-white/[0.08] px-2.5 py-[4px] text-white/90">
                  Level {String(recommendation.level.index).padStart(2, "0")}
                </span>
                <span className="rounded-[4px] border border-white/35 bg-white/[0.08] px-2.5 py-[4px] text-white/90">
                  {recommendation.level.questions.length} questions
                </span>
              </div>
            </>
          ) : (
            <div className="mt-3 space-y-3">
              <div className="h-3 w-40 rounded bg-white/15" />
              <div className="h-8 w-72 rounded bg-white/15" />
              <div className="h-3 w-96 rounded bg-white/15" />
            </div>
          )}
        </div>

        <Button
          size="lg"
          variant="inverse"
          className="w-full shrink-0 md:w-auto"
          disabled={!recommendation}
          onClick={() =>
            recommendation && router.push(`/session/${recommendation.level.id}`)
          }
        >
          {started ? "Continue" : "Start level 01"}
          <ArrowRight />
        </Button>
      </div>
    </section>
  );
}
