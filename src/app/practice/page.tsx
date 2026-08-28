"use client";

import { useMemo, useState } from "react";
import { buildPracticeSession, conceptSignals } from "@/lib/adaptive";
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
  Tag,
  cx,
  useHydrated,
} from "@/components/ui/primitives";

const SIZES = [5, 8, 12];

export default function PracticePage() {
  const hydrated = useHydrated();
  const mastery = useProgress((s) => s.mastery);
  const answerLog = useProgress((s) => s.answerLog);
  const reviewQueue = useProgress((s) => s.reviewQueue);
  const [size, setSize] = useState(8);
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
        size,
        Date.now(),
        allowedModules,
      ),
    [mastery, reviewQueue, recentlyCorrect, size, allowedModules],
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
        title="Weakness review"
        crumbs={["Weakness review", "Adaptive set"]}
        mode="review"
        sourceQuestionIds={session.sourceQuestionIds}
      />
    );
  }

  const ready = hydrated && session.questions.length > 0;

  return (
    <AppShell>
      <Container className="pt-8 md:pt-12">
        <div className="sheet px-5 py-6 md:px-9 md:py-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
            <div className="max-w-[520px]">
              <Label>Weakness review</Label>
              <h1 className="serif mt-3.5 text-[30px] leading-[1.2] md:text-[38px]">
                Resolve what would still break under questioning.
              </h1>
              <p className="mt-3 max-w-[470px] text-[14.5px] leading-[1.65] text-[var(--ink-2)]">
                Missed questions stay here until you answer them correctly. Each set starts
                with open misses, then fills remaining space with concepts your record shows
                need more work.
              </p>
              <p className="mono mt-4 text-[11.5px] text-[var(--flag)]">
                {unresolvedReviewCount} unresolved questions
              </p>
            </div>

            <div className="w-full shrink-0 lg:w-[330px]">
              <Label>This review targets</Label>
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
                    ? "Finish a level first. Your misses and concept record will determine what appears here."
                    : "Loading your record…"}
                </p>
              )}

              <div className="mt-6">
                <Label>Length</Label>
                <div className="mt-2.5 flex overflow-hidden rounded-[var(--radius-sm)] border border-[var(--rule-2)]">
                  {SIZES.map((n, i) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setSize(n)}
                      aria-pressed={size === n}
                      className={cx(
                        "mono h-11 flex-1 cursor-pointer text-[12.5px] transition-colors",
                        i > 0 && "border-l border-[var(--rule-2)]",
                        size === n
                          ? "bg-[var(--navy)] text-white"
                          : "text-[var(--ink-2)] hover:bg-[var(--sheet-2)]",
                      )}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <Button
                size="lg"
                className="mt-5 w-full"
                disabled={!ready}
                onClick={() => setRunning(true)}
              >
                {ready ? `Start · ${session.questions.length} questions` : "Nothing to review yet"}
                <ArrowRight />
              </Button>
            </div>
          </div>
        </div>
      </Container>

      {signals.length > 0 ? (
        <Container className="mt-14">
          <div className="border-t border-[var(--rule)] pt-10">
            <Label>Everything the model is tracking</Label>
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
