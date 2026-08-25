"use client";

import { useMemo, useState } from "react";
import { buildPracticeSession, conceptSignals } from "@/lib/adaptive";
import { BAND_LABEL } from "@/lib/mastery";
import { useProgress } from "@/store/progress";
import { AppShell, Container } from "@/components/shell/AppShell";
import { SessionPlayer } from "@/components/session/SessionPlayer";
import {
  ArrowRight,
  Button,
  Eyebrow,
  Meter,
  Tag,
  cx,
  useHydrated,
} from "@/components/ui/primitives";

const SIZES = [5, 8, 12];

export default function PracticePage() {
  const hydrated = useHydrated();
  const mastery = useProgress((s) => s.mastery);
  const answerLog = useProgress((s) => s.answerLog);
  const [size, setSize] = useState(8);
  const [running, setRunning] = useState(false);

  // Questions answered correctly in the last few days are deprioritized so a
  // drill does not simply replay wins.
  const recentlyCorrect = useMemo(() => {
    const cutoff = Date.now() - 3 * 86_400_000;
    return new Set(answerLog.filter((r) => r.correct && r.at >= cutoff).map((r) => r.questionId));
  }, [answerLog]);

  const session = useMemo(
    () => buildPracticeSession(mastery, recentlyCorrect, size),
    [mastery, recentlyCorrect, size],
  );

  const signals = useMemo(
    () => conceptSignals(mastery).filter((s) => s.mastery.attempts > 0),
    [mastery],
  );

  if (running && session.questions.length > 0) {
    return (
      <SessionPlayer
        questions={session.questions}
        levelId="practice"
        title="Adaptive practice"
        subtitle="Adaptive drill"
        mode="practice"
      />
    );
  }

  const ready = hydrated && session.questions.length > 0;

  return (
    <AppShell>
      <Container className="pt-20">
        <div className="flex items-start justify-between gap-20">
          <div className="max-w-[560px]">
            <Eyebrow>Adaptive practice</Eyebrow>
            <h1 className="display mt-6 text-[46px] font-semibold">
              Drill what is
              <br />
              actually weak.
            </h1>
            <p className="mt-6 max-w-[470px] text-[15.5px] leading-[1.65] text-[var(--ink-2)]">
              A set assembled from the bottom of your mastery table, pulling questions from
              every module you have unlocked. Nothing here unlocks the path — everything here
              moves the model.
            </p>
          </div>

          <div className="w-[336px] shrink-0 border-l border-[var(--rule)] pl-9">
            <Eyebrow>This drill targets</Eyebrow>
            {ready ? (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {session.targets.map((c) => (
                  <Tag key={c.id} tone="accent">
                    {c.name}
                  </Tag>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-[13.5px] leading-[1.6] text-[var(--ink-3)]">
                {hydrated
                  ? "Finish a level first. Alpha needs a few answers before it can tell which concepts are worth drilling."
                  : "Loading your history…"}
              </p>
            )}

            <div className="mt-7">
              <Eyebrow>Length</Eyebrow>
              <div className="mt-3 flex overflow-hidden rounded-full border border-[var(--rule-strong)]">
                {SIZES.map((n, i) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setSize(n)}
                    className={cx(
                      "mono h-9 flex-1 text-[12px] transition-colors",
                      i > 0 && "border-l border-[var(--rule-strong)]",
                      size === n
                        ? "bg-[var(--ink)] text-white"
                        : "text-[var(--ink-2)] hover:bg-[var(--paper-2)]",
                    )}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <Button
              size="lg"
              className="mt-6 w-full pr-5"
              disabled={!ready}
              onClick={() => setRunning(true)}
            >
              {ready ? `Start · ${session.questions.length} questions` : "Not enough history"}
              <ArrowRight />
            </Button>
          </div>
        </div>
      </Container>

      {signals.length > 0 ? (
        <Container className="mt-24">
          <div className="border-t border-[var(--rule)] pt-12">
            <Eyebrow>Everything Alpha is tracking</Eyebrow>
            <ul className="mt-6 grid grid-cols-2 gap-x-16">
              {signals
                .slice()
                .sort((a, b) => a.strength - b.strength)
                .map(({ concept, strength, band, mastery: m }) => (
                  <li
                    key={concept.id}
                    className="flex items-center gap-5 border-b border-[var(--rule)] py-3.5"
                  >
                    <span className="w-[168px] shrink-0 truncate text-[14px]">
                      {concept.name}
                    </span>
                    <Meter value={strength} className="flex-1" />
                    <span className="mono w-[74px] shrink-0 text-right text-[11px] text-[var(--ink-4)]">
                      {BAND_LABEL[band]}
                    </span>
                    <span className="mono w-[36px] shrink-0 text-right text-[12px]">
                      {Math.round(strength * 100)}%
                    </span>
                    <span className="mono w-[52px] shrink-0 text-right text-[11px] text-[var(--ink-4)]">
                      {m.correct}/{m.attempts}
                    </span>
                  </li>
                ))}
            </ul>
          </div>
        </Container>
      ) : null}
    </AppShell>
  );
}
