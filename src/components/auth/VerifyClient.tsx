"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, getSession } from "next-auth/react";
import { Button, Label } from "@/components/ui/primitives";
import { PasswordForm } from "@/components/auth/PasswordForm";

type Phase = "checking" | "prompt-password" | "failed";

/**
 * Consumes the token from the confirmation email and exchanges it for a
 * session. The token never touches the page's own state beyond this hand-off.
 *
 * An account with no password yet is offered one right here, since this is
 * the moment that already proves inbox ownership - the same proof Settings
 * relies on to let an account set one later. Skippable, and never shown again
 * once a password exists.
 */
export function VerifyClient() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token");
  const [phase, setPhase] = useState<Phase>("checking");
  // React runs effects twice in development; the exchange must not.
  const started = useRef(false);

  const continueToLearn = () => {
    router.replace("/learn");
    router.refresh();
  };

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    if (!token) {
      setPhase("failed");
      return;
    }

    signIn("magic", { token, redirect: false })
      .then(async (result) => {
        if (!result?.ok) {
          setPhase("failed");
          return;
        }
        const session = await getSession();
        if (session?.user?.hasPassword) {
          continueToLearn();
        } else {
          setPhase("prompt-password");
        }
      })
      .catch(() => setPhase("failed"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  if (phase === "prompt-password") {
    return (
      <div className="w-full max-w-[400px] text-center">
        <Label>Email confirmed</Label>
        <h1 className="serif mt-3 text-[28px] leading-[1.25]">Set a password</h1>
        <p className="mt-3 text-[14.5px] leading-[1.65] text-[var(--ink-2)]">
          Create a password so next time you can sign in directly, without waiting on an
          email.
        </p>
        <div className="mt-6 text-left">
          <PasswordForm
            hasPassword={false}
            onSaved={continueToLearn}
            onStorageUnavailable={() => setTimeout(continueToLearn, 1200)}
          />
        </div>
        {/* TODO: remove once Redis is provisioned and passwords can actually
            be saved - the user asked to keep this until then. */}
        <button
          type="button"
          onClick={continueToLearn}
          className="mono mt-5 cursor-pointer text-[11.5px] text-[var(--ink-3)] underline underline-offset-4 transition-colors hover:text-[var(--ink)]"
        >
          Skip for now
        </button>
      </div>
    );
  }

  if (phase === "failed") {
    return (
      <div className="w-full max-w-[400px] text-center">
        <Label>Link expired</Label>
        <h1 className="serif mt-3 text-[28px] leading-[1.25]">
          That link is no longer valid.
        </h1>
        <p className="mt-3 text-[14.5px] leading-[1.65] text-[var(--ink-2)]">
          Sign-in links last ten minutes. Send a fresh one and open it straight away.
        </p>
        <Link href="/signin">
          <Button size="lg" className="mt-7 w-full">
            Back to sign in
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[400px] text-center">
      <Label>Confirming</Label>
      <h1 className="serif mt-3 text-[28px] leading-[1.25]">Signing you in…</h1>
      <p className="mt-3 text-[14.5px] leading-[1.65] text-[var(--ink-2)]">
        One moment while we confirm your email.
      </p>
    </div>
  );
}
