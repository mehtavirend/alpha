"use client";

import { useMemo, useState } from "react";
import { buildPracticeSession, conceptSignals, weakConcepts, DRILL_SIZE } from "@/lib/adaptive";
import { getLevel, MODULES } from "@/content";
import { unlockedModuleIds } from "@/lib/plan";
import { usePlan } from "@/components/auth/Providers";
import { BAND_LABEL, confidence } from "@/lib/mastery";
import { useProgress } from "@/store/progress";
import { AppShell, Container } from "@/components/shell/AppShell";
import { SessionPlayer } from "@/components/session/SessionPlayer";
import {
  ArrowRight,
  Button,
  FootballField,
  Label,
  Meter,
  Tag,
  useHydrated,
} from "@/components/ui/primitives";

export default function PracticePage() {
  const hydrated = useHydrated();
  const mastery = useProgress((s) => s.mastery);
  const answerLog = useProgress((s) => s.answerLog);
  const reviewQueue = useProgress((s) => s.reviewQueue);
  const [running, setRunning] = useState(false);

  // Questions answered correctly in the last few days are deprioritized so a
  // drill does not simply replay wins.
  const recentlyCorrect = useMemo(() => {
    const cutoff = Date.now() - 3 * 86_400_000;
    return new Set(answerLog.filter((r) => r.correct && r.at >= cutoff).map((r) => r.questionId));
  }, [answerLog]);

  const plan = usePlan();
  const allowedModules = useMemo(
    () => unlockedModuleIds(plan, MODULES.map((m) => m.id)),
    [plan],
  );

  const session = useMemo(
    () =>
      buildPracticeSession(
        mastery,
        reviewQueue,
        recentlyCorrect,
        DRILL_SIZE,
        Date.now(),
        allowedModules,
      ),
    [mastery, reviewQueue, recentlyCorrect, allowedModules],
  );

  const weak = useMemo(
    () => (hydrated ? weakConcepts(mastery, 6, Date.now(), allowedModules) : []),
    [hydrated, mastery, allowedModules],
  );

  const signals = useMemo(
    () =>
      conceptSignals(mastery, Date.now(), allowedModules).filter(
        (s) => s.mastery.attempts > 0,
      ),
    [mastery, allowedModules],
  );
  const unresolvedReviewCount = Object.values(reviewQueue).filter((item) => {
    const level = getLevel(item.levelId);
    return !!level && allowedModules.has(level.moduleId);
  }).length;

  if (running && session.questions.length > 0) {
    return (
      <SessionPlayer
        questions={session.questions}
        levelId="weakness-review"
        title="Drill"
        crumbs={["Drill", "Adaptive set"]}
        mode="review"
        sourceQuestionIds={session.sourceQuestionIds}
      />
    );
  }

  const ready = hydrated && signals.length > 0 && session.questions.length > 0;

  return (
    <AppShell>
      {/* The evidence for the recommendation comes before the recommendation. */}
      <Container className="pt-8 md:pt-12">
        <div className="relative overflow-hidden rounded-[20px] border border-[color-mix(in_srgb,var(--navy)_18%,var(--rule))] bg-[color-mix(in_srgb,var(--navy)_7%,white)] shadow-[var(--shadow-sheet)]">
          <span aria-hidden className="absolute inset-x-0 top-0 h-[4px] bg-[var(--navy)]" />
          <div className="flex flex-col gap-8 px-6 py-8 md:px-9 md:py-10 lg:flex-row lg:items-center lg:justify-between lg:gap-14">
            <div className="max-w-[410px]">
              <h2 className="serif text-[25px] leading-[1.22] md:text-[30px]">
                See which concepts would be least reliable in an interview today.
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.65] text-[var(--ink-2)]">
                Each row shows one concept. The tick is your current mastery estimate,
                and the band around it is wider while Alpha still has little evidence
                to work from. Every question you answer narrows that band. Drill builds
                each set from the weakest rows, and a question you get wrong stays in
                the queue until you answer it correctly.
              </p>
            </div>

            <div className="min-w-0 flex-1 lg:max-w-[620px]">
              {weak.length > 0 ? (
                <div className="rounded-[14px] border border-white/80 bg-white/82 px-5 py-4 shadow-[0_16px_40px_rgba(20,49,92,0.09)] md:px-7 md:py-5">
                  <div className="mb-2 flex items-center justify-between border-b border-[var(--rule)] pb-3">
                    <span className="mono text-[10.5px] text-[var(--ink-3)]">Weakest concepts</span>
                    <span className="mono text-[10.5px] text-[var(--ink-3)]">Estimate</span>
                  </div>
                  <FootballField
                    rows={weak.map((w) => ({
                      id: w.concept.id,
                      label: w.concept.name,
                      value: w.strength,
                      confidence: confidence(w.mastery),
                      note: `${w.mastery.correct}/${w.mastery.attempts}`,
                    }))}
                  />
                </div>
              ) : (
                <div className="rounded-[14px] border border-white/80 bg-white/82 px-6 py-10 text-center shadow-[0_16px_40px_rgba(20,49,92,0.09)]">
                  <p className="label">No signal yet</p>
                  <p className="mx-auto mt-3 max-w-[360px] text-[14px] leading-[1.6] text-[var(--ink-2)]">
                    Finish a level and this fills in, one row per concept, weakest first.
                    It is what the drills are assembled from, so it stays empty until
                    there is something to measure.
                  </p>
                  <Meter value={0} className="mx-auto mt-6 max-w-[240px]" />
                </div>
              )}
            </div>
          </div>
        </div>
      </Container>

      <Container className="mt-10">
        <div className="sheet overflow-hidden">
          <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
            <div className="relative overflow-hidden bg-[var(--navy)] px-6 py-8 text-white md:px-10 md:py-10">
              <span aria-hidden className="absolute -right-20 -top-24 h-64 w-64 rounded-full border border-white/10" />
              <span aria-hidden className="absolute -right-8 -top-12 h-40 w-40 rounded-full border border-white/10" />
              <h1 className="serif max-w-[520px] text-[34px] leading-[1.14] text-white md:text-[44px]">
                Drill the concepts your record says are least secure.
              </h1>
              <p className="mt-5 max-w-[520px] text-[15px] leading-[1.72] text-white/78">
                Every set opens with the questions you have missed and not yet resolved, then
                fills the remaining places from your weakest concepts. Answering a missed
                question correctly removes it from the queue for good.
              </p>
              <div className="mt-8 flex flex-wrap gap-8 border-t border-white/16 pt-5">
                <div>
                  <p className="mono text-[28px] leading-none text-white">{unresolvedReviewCount}</p>
                  <p className="mt-2 text-[12.5px] text-white/62">Missed questions</p>
                </div>
                <div>
                  <p className="mono text-[28px] leading-none text-white">{ready ? session.questions.length : DRILL_SIZE}</p>
                  <p className="mt-2 text-[12.5px] text-white/62">Questions per set</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between px-6 py-8 md:px-9 md:py-10">
              <div>
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <Label>Next set</Label>
                    <h2 className="serif mt-2 text-[27px] leading-[1.2] text-[var(--ink)]">Your next 12</h2>
                  </div>
                </div>
                <p className="mt-4 text-[14px] leading-[1.65] text-[var(--ink-2)]">
                  The queue is recalculated after every answer, but this set stays fixed once you start.
                </p>
                {ready && session.openMissesInSet > 0 ? (
                  <p className="mono mt-3 text-[12px] leading-[1.7] text-[var(--ink-3)]">
                    This set clears {session.openMissesInSet} of your missed questions
                    {session.openMissesRemaining > 0
                      ? `. ${session.openMissesRemaining} ${session.openMissesRemaining === 1 ? "remains" : "remain"} in the queue after it.`
                      : " and empties the queue."}
                  </p>
                ) : null}
                <div className="mt-6 border-t border-[var(--rule)] pt-5">
                  <Label>Concepts in this set</Label>
              {ready ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {session.targets.map((c) => (
                    <Tag key={c.id} tone="input">
                      {c.name}
                    </Tag>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-[13.5px] leading-[1.6] text-[var(--ink-3)]">
                  {hydrated
                    ? "Finish a level first. Your answers will determine what appears here."
                    : "Loading your record…"}
                </p>
              )}
                </div>
              </div>

              <Button
                size="lg"
                className="mt-8 w-full"
                disabled={!ready}
                onClick={() => setRunning(true)}
              >
                {ready ? (
                  <span className="flex items-center gap-3">
                    Start drill
                    <span className="h-4 w-px bg-white/30" aria-hidden />
                    {session.questions.length} questions
                  </span>
                ) : (
                  "Complete a level to begin"
                )}
                <ArrowRight />
              </Button>
            </div>
          </div>
        </div>
      </Container>

      {signals.length > 0 ? (
        <Container className="mt-14">
          <div className="rounded-[18px] border border-[var(--rule)] bg-[color-mix(in_srgb,var(--navy)_3%,white)] px-5 py-7 md:px-8 md:py-9">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <Label>Mastery record</Label>
                <h2 className="serif mt-2 text-[25px] text-[var(--ink)]">Every concept currently shaping your drills</h2>
              </div>
              <span className="mono text-[10.5px] text-[var(--ink-3)]">Weakest first</span>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-x-14 lg:grid-cols-2">
              {chunk(
                signals.slice().sort((a, b) => a.strength - b.strength),
                Math.ceil(signals.length / 2),
              ).map((group, i) => (
                <FootballField
                  key={i}
                  rows={group.map((s) => ({
                    id: s.concept.id,
                    label: s.concept.name,
                    value: s.strength,
                    confidence: confidence(s.mastery),
                    note: BAND_LABEL[s.band],
                  }))}
                />
              ))}
            </div>
          </div>
        </Container>
      ) : null}
    </AppShell>
  );
}

function chunk<T>(items: T[], size: number): T[][] {
  if (size <= 0) return [items];
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}
