"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo } from "react";
import { recommendNext } from "@/lib/adaptive";
import { useProgress, answersToday } from "@/store/progress";
import { ArrowRight, Button, cx, useHydrated } from "@/components/ui/primitives";

const NAV = [
  { href: "/", label: "Learn" },
  { href: "/practice", label: "Practice" },
  { href: "/progress", label: "Progress" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <TopNav />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}

export function Container({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("mx-auto w-full max-w-[1140px] px-10", className)}>{children}</div>
  );
}

function TopNav() {
  const pathname = usePathname();
  const router = useRouter();
  const hydrated = useHydrated();

  const levels = useProgress((s) => s.levels);
  const mastery = useProgress((s) => s.mastery);
  const streak = useProgress((s) => s.streakDays);
  const log = useProgress((s) => s.answerLog);

  const next = useMemo(
    () => (hydrated ? recommendNext({ mastery, levels }) : undefined),
    [hydrated, mastery, levels],
  );
  const answered = hydrated ? answersToday(log) : 0;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--rule)] bg-[var(--paper)]/85 backdrop-blur-md">
      <Container className="flex h-[68px] items-center justify-between gap-10">
        <div className="flex items-center gap-11">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Alpha home">
            <Mark />
            <span className="text-[17px] font-semibold tracking-[-0.02em]">Alpha</span>
          </Link>

          <nav className="flex items-center gap-1">
            {NAV.map(({ href, label }) => {
              const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cx(
                    "relative rounded-full px-3.5 py-2 text-[14px] transition-colors",
                    active
                      ? "text-[var(--ink)]"
                      : "text-[var(--ink-2)] hover:text-[var(--ink)]",
                  )}
                >
                  {label}
                  {active ? (
                    <span className="absolute inset-x-3.5 -bottom-[23px] h-[2px] bg-[var(--ink)]" />
                  ) : null}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-7">
          <div className="mono hidden items-center gap-5 text-[11.5px] text-[var(--ink-3)] lg:flex">
            <span>
              <span className="text-[var(--ink)]">{hydrated ? streak : 0}</span> day streak
            </span>
            <span className="h-3 w-px bg-[var(--rule-strong)]" />
            <span>
              <span className="text-[var(--ink)]">{answered}</span> today
            </span>
          </div>

          <Button
            size="sm"
            className="pr-4"
            disabled={!next}
            onClick={() => next && router.push(`/session/${next.level.id}`)}
          >
            {next ? "Continue" : "Continue"}
            <ArrowRight />
          </Button>
        </div>
      </Container>
    </header>
  );
}

function Mark() {
  return (
    <span
      className="flex h-[26px] w-[26px] items-center justify-center rounded-[5px] bg-[var(--ink)]"
      aria-hidden
    >
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
        <path
          d="M3 12.5L8 3.5l5 9M5.2 9.4h5.6"
          stroke="#fff"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function SiteFooter() {
  return (
    <footer className="mt-28 border-t border-[var(--rule)] py-9">
      <Container className="flex items-center justify-between">
        <span className="mono text-[11px] uppercase tracking-[0.13em] text-[var(--ink-4)]">
          Alpha — interview technicals
        </span>
        <span className="mono text-[11px] text-[var(--ink-4)]">
          Accounting · Valuation · DCF · M&amp;A · LBO
        </span>
      </Container>
    </footer>
  );
}
