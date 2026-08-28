"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { useMemo } from "react";
import { recommendNext } from "@/lib/adaptive";
import { MODULES } from "@/content";
import { unlockedModuleIds } from "@/lib/plan";
import { usePlan } from "@/components/auth/Providers";
import { useProgress } from "@/store/progress";
import { ArrowRight, Button, cx, useHydrated } from "@/components/ui/primitives";

/**
 * Two destinations only. Drills and the full record are reached from the Learn
 * page itself, where they sit next to the data they act on.
 */
const NAV = [
  { href: "/learn", label: "Learn" },
  { href: "/pricing", label: "Pricing" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <TopBar />
      <main className="flex-1 pb-[76px] md:pb-0">{children}</main>
      <SiteFooter />
      <MobileTabs />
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
    <div className={cx("mx-auto w-full max-w-[1180px] px-5 md:px-10", className)}>
      {children}
    </div>
  );
}

/**
 * Status strip, not a marketing header. It answers three questions a returning
 * student has: where am I, how long have I kept this up, and what have I banked.
 */
function TopBar() {
  const pathname = usePathname();
  const router = useRouter();
  const hydrated = useHydrated();

  const levels = useProgress((s) => s.levels);
  const mastery = useProgress((s) => s.mastery);

  const plan = usePlan();
  const allowedModules = useMemo(
    () => unlockedModuleIds(plan, MODULES.map((m) => m.id)),
    [plan],
  );

  const next = useMemo(
    () =>
      hydrated
        ? recommendNext({ mastery, levels, allowedModules })
        : undefined,
    [hydrated, mastery, levels, allowedModules],
  );

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--rule)] bg-[var(--desk)]/90 backdrop-blur-md">
      <Container className="relative flex h-[62px] items-center justify-between gap-6">
        <Link href="/learn" aria-label="Alpha home">
          <span className="serif text-[22px] font-semibold tracking-[-0.02em]">Alpha</span>
        </Link>

        {/* Centred independently of the wordmark, so the pair stays put as the
            surrounding elements change width. */}
        <nav className="absolute left-1/2 flex -translate-x-1/2 items-center gap-7">
          {NAV.map(({ href, label }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "py-1 text-[14.5px] transition-colors",
                  active
                    ? "text-[var(--ink)]"
                    : "text-[var(--ink-3)] hover:text-[var(--ink)]",
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-4">
          <Button
            size="sm"
            disabled={!next}
            onClick={() => next && router.push(`/session/${next.level.id}`)}
          >
            Resume
            <ArrowRight />
          </Button>

          <Button
            size="sm"
            variant="outline"
            className="hidden sm:inline-flex"
            onClick={() => signOut({ callbackUrl: "/" })}
          >
            Sign out
          </Button>
        </div>
      </Container>
    </header>
  );
}


/** Phone navigation. Thumb-reachable, always present, three destinations. */
function MobileTabs() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--rule)] bg-[var(--sheet)] md:hidden">
      <ul className="mx-auto flex max-w-[520px]">
        {NAV.map(({ href, label }) => {
          const active = pathname.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "flex h-[68px] flex-col items-center justify-center gap-1.5 text-[12px]",
                  active ? "text-[var(--navy)]" : "text-[var(--ink-3)]",
                )}
              >
                <TabGlyph name={href} active={active} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function TabGlyph({ name, active }: { name: string; active: boolean }) {
  const stroke = active ? "var(--navy)" : "currentColor";
  if (name === "/practice") {
    return (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
        <path d="M3 12.5l4-4 3 3 5-6" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (name === "/pricing") {
    return (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
        <path d="M9 3.5v11M6.2 6.2h4a1.9 1.9 0 010 3.8h-2.4a1.9 1.9 0 000 3.8h4.2" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === "/progress") {
    return (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
        <path d="M3.5 14V7.5M9 14V4M14.5 14v-4.5" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path d="M3 13.5h12M3 9h12M3 4.5h12" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function SiteFooter() {
  return <footer className="mt-24 border-t border-[var(--rule)]" />;
}
