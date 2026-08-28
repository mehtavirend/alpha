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
    <section className="overflow-hidden rounded-[var(--radius-lg)] bg-[var(--navy)] text-white shadow-[var(--shadow-raise)]">
      <div className="flex flex-col gap-7 px-6 py-7 md:flex-row md:items-center md:justify-between md:gap-12 md:px-9 md:py-8">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-white/55">
            {started ? "Up next" : "Start here"}
          </p>

          {recommendation && nextModule ? (
            <>
              <p className="mono mt-3 text-[11.5px] text-white/60">
                {nextModule.name} · Level{" "}
                {String(recommendation.level.index).padStart(2, "0")} ·{" "}
                {recommendation.level.questions.length} questions
              </p>
              <h2 className="serif mt-1.5 text-[28px] leading-[1.2] md:text-[34px]">
                {recommendation.level.title}
              </h2>
              {/*
                The level's own summary, not the recommender's reasoning. Every
                level carries one, so the line is present and roughly the same
                length whichever level comes up.
              */}
              <p className="mt-2.5 max-w-[560px] text-[14.5px] leading-[1.6] text-white/70">
                {recommendation.level.summary}
              </p>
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
