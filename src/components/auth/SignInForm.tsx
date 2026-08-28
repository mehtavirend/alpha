"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { Button, Label, cx } from "@/components/ui/primitives";

type Phase = "idle" | "sending" | "sent";

export function SignInForm({
  googleEnabled,
  callbackUrl,
}: {
  googleEnabled: boolean;
  callbackUrl: string;
}) {
  const [email, setEmail] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [devUrl, setDevUrl] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setPhase("sending");

    try {
      const response = await fetch("/api/auth/magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Could not send the email. Try again.");
        setPhase("idle");
        return;
      }

      setDevUrl(data.devUrl ?? null);
      setPhase("sent");
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setPhase("idle");
    }
  };

  if (phase === "sent") {
    return (
      <div className="animate-rise">
        <Label>Check your email</Label>
        <h2 className="serif mt-3 text-[26px] leading-[1.25]">
          Confirmation sent to {email}.
        </h2>
        <p className="mt-3 text-[14.5px] leading-[1.65] text-[var(--ink-2)]">
          Open the link to finish signing in. It expires in ten minutes. If it has not
          arrived in a minute, check spam.
        </p>

        {devUrl ? (
          <div className="mt-6 rounded-[var(--radius-sm)] border border-[var(--brass-line)] bg-[var(--brass-soft)] px-4 py-3.5">
            <p className="mono text-[11px] text-[var(--brass)]">
              Email not configured
            </p>
            <p className="mt-2 text-[13.5px] leading-[1.6] text-[var(--ink-2)]">
              No message was sent. Set <span className="mono">RESEND_API_KEY</span> and{" "}
              <span className="mono">AUTH_EMAIL_FROM</span> to send for real. For now, use
              this link:
            </p>
            <a
              href={devUrl}
              className="mono mt-2.5 block break-all text-[12px] text-[var(--input)] underline underline-offset-2"
            >
              {devUrl}
            </a>
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => {
            setPhase("idle");
            setDevUrl(null);
          }}
          className="mono mt-7 cursor-pointer text-[11.5px] text-[var(--ink-3)] underline underline-offset-4 transition-colors hover:text-[var(--ink)]"
        >
          Use a different address
        </button>
      </div>
    );
  }

  return (
    <div>
      {googleEnabled ? (
        <>
          <button
            type="button"
            onClick={() => signIn("google", { callbackUrl })}
            className="flex h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-[var(--radius-sm)] border border-[var(--rule-2)] bg-[var(--sheet)] text-[15px] font-medium transition-colors hover:border-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--navy)]"
          >
            <GoogleMark />
            Continue with Google
          </button>

          <div className="my-6 flex items-center gap-4">
            <span className="h-px flex-1 bg-[var(--rule)]" />
            <span className="mono text-[10.5px] text-[var(--ink-3)]">
              or continue with email
            </span>
            <span className="h-px flex-1 bg-[var(--rule)]" />
          </div>
        </>
      ) : null}

      <form onSubmit={submit} noValidate>
        <label htmlFor="email" className="label block">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@university.edu"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "email-error" : undefined}
          className={cx(
            "mt-2 h-12 w-full rounded-[var(--radius-sm)] border bg-[var(--sheet)] px-4 text-[15px] text-[var(--input)] outline-none transition-colors",
            "placeholder:text-[var(--ink-3)]",
            error
              ? "border-[var(--flag)]"
              : "border-[var(--rule-2)] focus:border-[var(--input)]",
          )}
        />

        {error ? (
          <p
            id="email-error"
            role="alert"
            className="mt-2.5 text-[13px] leading-[1.5] text-[var(--flag)]"
          >
            {error}
          </p>
        ) : null}

        <Button
          type="submit"
          size="lg"
          className="mt-4 w-full"
          disabled={phase === "sending" || email.length === 0}
        >
          {phase === "sending" ? "Sending…" : "Send confirmation link"}
        </Button>
      </form>

      <p className="mt-6 text-[12.5px] leading-[1.65] text-[var(--ink-3)]">
        No password. We email a link that signs you in and confirms the address. By
        continuing you agree to the{" "}
        <a href="/terms" className="underline underline-offset-2 hover:text-[var(--ink)]">
          Terms
        </a>{" "}
        and{" "}
        <a href="/privacy" className="underline underline-offset-2 hover:text-[var(--ink)]">
          Privacy Policy
        </a>
        .
      </p>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg width="17" height="17" viewBox="0 0 18 18" aria-hidden>
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 01-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.81.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 009 18z"
      />
      <path
        fill="#FBBC05"
        d="M3.97 10.72a5.41 5.41 0 010-3.44V4.95H.96a9 9 0 000 8.1l3.01-2.33z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.59C13.47.9 11.43 0 9 0A9 9 0 00.96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58z"
      />
    </svg>
  );
}
