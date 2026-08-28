"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button, Label } from "@/components/ui/primitives";

/**
 * Consumes the token from the confirmation email and exchanges it for a
 * session. The token never touches the page's own state beyond this hand-off.
 */
export function VerifyClient() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token");
  const [failed, setFailed] = useState(false);
  // React runs effects twice in development; the exchange must not.
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    if (!token) {
      setFailed(true);
      return;
    }

    signIn("magic", { token, redirect: false })
      .then((result) => {
        if (result?.ok) {
          router.replace("/learn");
          router.refresh();
        } else {
          setFailed(true);
        }
      })
      .catch(() => setFailed(true));
  }, [token, router]);

  if (failed) {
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
