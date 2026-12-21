"use client";

import Link from "next/link";
import { useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { usePlan } from "@/components/auth/Providers";
import { PasswordForm } from "@/components/auth/PasswordForm";
import { Avatar } from "@/components/shell/ProfileAvatar";
import { AppShell, Container } from "@/components/shell/AppShell";
import { useProgress, BONUS_PER_XP } from "@/store/progress";
import { ArrowRight, Button, Label, Tag, bonus, cx, useHydrated } from "@/components/ui/primitives";

const DAILY_GOAL_STEPS = [25, 50, 100, 150, 200];

export default function SettingsPage() {
  const hydrated = useHydrated();
  const { data } = useSession();
  const plan = usePlan();
  const xp = useProgress((s) => s.xp);
  const streak = useProgress((s) => s.streakDays);
  const dailyGoal = useProgress((s) => s.dailyGoal);
  const setDailyGoal = useProgress((s) => s.setDailyGoal);

  const name = data?.user?.name ?? data?.user?.email?.split("@")[0] ?? "Account";
  const email = data?.user?.email ?? "";
  const hasPassword = Boolean(data?.user?.hasPassword);
  const [portalPending, setPortalPending] = useState(false);

  const openBillingPortal = async () => {
    setPortalPending(true);
    try {
      const response = await fetch("/api/stripe/portal", { method: "POST" });
      const data = await response.json();
      if (response.ok) {
        window.location.assign(data.url);
        return;
      }
    } finally {
      setPortalPending(false);
    }
  };

  return (
    <AppShell>
      <Container className="pt-8 md:pt-12">
        <Label>Settings</Label>
        <h1 className="serif mt-3.5 max-w-[640px] text-[30px] leading-[1.2] md:text-[38px]">
          Your account.
        </h1>

        <div className="sheet mt-8 flex flex-wrap items-center gap-5 px-5 py-6 md:px-8">
          <Avatar size={56} />
          <div className="min-w-0">
            <div className="truncate text-[16px] font-medium">{name}</div>
            {email ? (
              <div className="mono mt-1 truncate text-[12.5px] text-[var(--ink-3)]">{email}</div>
            ) : null}
          </div>
        </div>

        <div className="sheet mt-5 grid grid-cols-1 [&>div]:border-[var(--rule)] sm:grid-cols-2 sm:[&>div:nth-child(2)]:border-l">
          <div className="px-5 py-5 md:px-8">
            <Label>Balance</Label>
            <div className="mono mt-2.5 text-[27px] font-medium leading-none tracking-[-0.02em] text-[var(--brass)]">
              {bonus(hydrated ? xp * BONUS_PER_XP : 0)}
            </div>
            <div className="mono mt-2 text-[11px] text-[var(--ink-3)]">
              {hydrated ? streak : 0} day streak
            </div>
            <Link href="/progress" className="mt-4 inline-flex items-center gap-1.5 text-[13px] text-[var(--navy)] hover:underline">
              View full record
              <ArrowRight />
            </Link>
          </div>

          <div className="px-5 py-5 md:px-8">
            <Label>Plan</Label>
            <div className="mt-2.5 flex items-center gap-2.5">
              <Tag tone={plan === "pro" ? "solid" : "neutral"} font="sans">
                {plan === "pro" ? "Pro" : "Free"}
              </Tag>
            </div>
            <p className="mt-2.5 text-[13px] leading-[1.6] text-[var(--ink-2)]">
              {plan === "pro"
                ? "Every module is unlocked on this account."
                : "Accounting is open. Upgrade to unlock valuation, DCF, M&A, LBO and restructuring."}
            </p>
            {plan !== "pro" ? (
              <Link href="/pricing">
                <Button size="sm" className="mt-4">
                  Upgrade
                  <ArrowRight />
                </Button>
              </Link>
            ) : (
              <Button
                size="sm"
                variant="outline"
                className="mt-4"
                disabled={portalPending}
                onClick={openBillingPortal}
              >
                {portalPending ? "Opening" : "Manage billing"}
              </Button>
            )}
          </div>
        </div>

        <div className="sheet mt-5 px-5 py-6 md:px-8">
          <Label>Password</Label>
          <p className="mt-2.5 max-w-[460px] text-[13px] leading-[1.6] text-[var(--ink-2)]">
            {hasPassword
              ? "Change your password below. Saving signs out existing sessions on all devices."
              : "Add a password alongside Google sign-in. Confirm Google sign-in again first."}
          </p>
          <div className="mt-4">
            <PasswordForm hasPassword={hasPassword} />
          </div>
        </div>

        <div className="sheet mt-5 px-5 py-6 md:px-8">
          <Label>Daily goal</Label>
          <p className="mt-2.5 max-w-[460px] text-[13px] leading-[1.6] text-[var(--ink-2)]">
            The bonus target that defines a finished day.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {DAILY_GOAL_STEPS.map((goal) => (
              <button
                key={goal}
                type="button"
                onClick={() => setDailyGoal(goal)}
                className={cx(
                  "mono rounded-[var(--radius-sm)] border px-3.5 py-2 text-[13px] transition-colors",
                  hydrated && dailyGoal === goal
                    ? "border-[var(--navy)] bg-[var(--navy)] text-white"
                    : "border-[var(--rule-2)] text-[var(--ink-2)] hover:border-[var(--ink)]",
                )}
              >
                {bonus(goal * BONUS_PER_XP)}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-5 border-t border-[var(--rule)] pt-8 sm:flex-row sm:items-center sm:justify-between sm:gap-10">
          <div className="max-w-[460px]">
            <Label>Sign out</Label>
            <p className="mt-2.5 text-[14px] leading-[1.6] text-[var(--ink-2)]">
              Ends this session on this device. Progress stays saved locally.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => signOut({ callbackUrl: "/" })}>
            Sign out
          </Button>
        </div>
      </Container>
    </AppShell>
  );
}
