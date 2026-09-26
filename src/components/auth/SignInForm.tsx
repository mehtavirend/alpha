"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { Button, Label, cx } from "@/components/ui/primitives";

type Phase = "idle" | "sending" | "sent";
type Method = "link" | "password";

export function SignInForm({
  googleEnabled,
  callbackUrl,
}: {
  googleEnabled: boolean;
  callbackUrl: string;
}) {
  const [method, setMethod] = useState<Method>("link");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);

  const submitLink = async (event: React.FormEvent) => {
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

      // No real delivery happened (unconfigured, or configured but failing
      // outside production): go straight to the link instead of making the
      // student click it themselves.
      if (data.devUrl) {
        window.location.assign(data.devUrl);
        return;
      }

      setPhase("sent");
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setPhase("idle");
    }
  };

  const submitPassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setPhase("sending");

    try {
      const result = await signIn("password", { email, password, redirect: false, callbackUrl });
      if (!result || result.error) {
        setError("Incorrect email or password.");
        setPhase("idle");
        return;
      }
      window.location.assign(result.url ?? callbackUrl);
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setPhase("idle");
    }
  };

  const submit = method === "link" ? submitLink : submitPassword;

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

        <button
          type="button"
          onClick={() => setPhase("idle")}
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

        {method === "password" ? (
          <>
            <label htmlFor="password" className="label mt-4 block">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "email-error" : undefined}
              className={cx(
                "mt-2 h-12 w-full rounded-[var(--radius-sm)] border bg-[var(--sheet)] px-4 text-[15px] text-[var(--input)] outline-none transition-colors",
                error
                  ? "border-[var(--flag)]"
                  : "border-[var(--rule-2)] focus:border-[var(--input)]",
              )}
            />
          </>
        ) : null}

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
          disabled={
            phase === "sending" ||
            email.length === 0 ||
            (method === "password" && password.length === 0)
          }
        >
          {method === "link"
            ? phase === "sending"
              ? "Sending…"
              : "Send confirmation link"
            : phase === "sending"
              ? "Signing in…"
              : "Sign in"}
        </Button>
      </form>

      <button
        type="button"
        onClick={() => {
          setMethod(method === "link" ? "password" : "link");
          setError(null);
        }}
        className="mono mt-4 cursor-pointer text-[11.5px] text-[var(--ink-3)] underline underline-offset-4 transition-colors hover:text-[var(--ink)]"
      >
        {method === "link" ? "Use a password instead" : "Use an email link instead"}
      </button>

      <p className="mt-6 text-[12.5px] leading-[1.65] text-[var(--ink-3)]">
        {method === "link"
          ? "No password needed. We email a link that signs you in and confirms the address."
          : "Only works once a password has been set from Settings after signing in."}{" "}
        By continuing you agree to the{" "}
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
