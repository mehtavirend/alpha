"use client";

import Link from "next/link";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { Button, Label } from "@/components/ui/primitives";

export type EntryMode = "signin" | "signup" | "forgot";
export function SignInForm({ googleEnabled, callbackUrl, mode = "signin" }: {
  googleEnabled: boolean; callbackUrl: string; mode?: EntryMode;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [devUrl, setDevUrl] = useState("");
  const [resendAt, setResendAt] = useState(0);
  const suffix = `?callbackUrl=${encodeURIComponent(callbackUrl)}`;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setPending(true); setError(""); setDevUrl("");
    try {
      if (mode === "signin") {
        const result = await signIn("password", { email, password, redirect: false, callbackUrl });
        if (!result?.ok || result.error) {
          setError("Could not sign in. Check your email and password, or try again shortly.");
        } else window.location.assign(callbackUrl);
      } else {
        if (Date.now() < resendAt) { setError("Please wait a minute before requesting another email."); return; }
        const response = await fetch(`/api/auth/${mode === "signup" ? "request-verification" : "request-reset"}`, {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, callbackUrl }),
        });
        const data = await response.json();
        if (!response.ok) { setError(data.error || "Could not send the email. Try again."); return; }
        setSent(true); setDevUrl(data.devUrl || ""); setResendAt(Date.now() + 60000);
      }
    } catch { setError("Could not reach the server. Check your connection and try again."); }
    finally { setPending(false); }
  };

  const inputClass = "mt-2 h-12 w-full rounded-[var(--radius-sm)] border border-[var(--rule-2)] bg-[var(--sheet)] px-4 text-[15px] text-[var(--input)] outline-none focus:border-[var(--input)]";
  return <div>
    {googleEnabled && mode !== "forgot" && <>
      <button type="button" onClick={() => signIn("google", { callbackUrl })}
        className="flex h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-[var(--radius-sm)] border border-[var(--rule-2)] bg-[var(--sheet)] text-[15px] font-medium hover:border-[var(--ink)]">
        <GoogleMark /> Continue with Google
      </button>
      <p className="mono my-6 text-center text-[11px] text-[var(--ink-3)]">or continue with email</p>
    </>}
    {sent && <div role="status" className="mb-6 rounded-[var(--radius-sm)] border border-[var(--rule)] bg-[var(--sheet)] p-4">
      <Label>{devUrl ? "Local development" : "Check your email"}</Label>
      <p className="mt-2 text-[14px] leading-relaxed">
        {devUrl ? "No email was sent. Use this development-only link to test the flow." : mode === "signup"
          ? "If this address can create an account, a confirmation link is on its way. Already registered? Sign in or reset your password."
          : "If this address has a password account, a reset link is on its way. Check your spam folder too."}
      </p>
      {devUrl && <a href={devUrl} className="mt-3 block text-[var(--navy)] underline">Open local {mode === "signup" ? "verification" : "reset"} link</a>}
      <p className="mt-2 text-[13px] text-[var(--ink-3)]">Links expire in {mode === "signup" ? "ten" : "thirty"} minutes.</p>
    </div>}
    <form onSubmit={submit}>
      <label htmlFor="email" className="label block">Email</label>
      <input id="email" name="email" type="email" autoComplete="email" required maxLength={254}
        value={email} onChange={event => { setEmail(event.target.value); setSent(false); setDevUrl(""); }}
        placeholder="you@university.edu" className={inputClass} />
      {mode === "signin" && <>
        <label htmlFor="password" className="label mt-4 block">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required
          value={password} onChange={event => setPassword(event.target.value)} className={inputClass} />
        <Link href="/forgot-password" className="mt-3 block text-[13px] text-[var(--navy)] underline">Forgot password?</Link>
      </>}
      {error && <p role="alert" className="mt-3 text-[13px] text-[var(--flag)]">{error}</p>}
      <Button type="submit" size="lg" className="mt-6 w-full" disabled={pending}>
        {pending ? "Please wait…" : mode === "signin" ? "Sign in" : sent ? "Resend link" : mode === "signup" ? "Send confirmation link" : "Send reset link"}
      </Button>
    </form>
    <p className="mt-6 text-[14px] text-[var(--ink-2)]">
      {mode === "signin" ? <>New to Alpha? <Link href={`/signup${suffix}`} className="text-[var(--navy)] underline">Create account</Link></>
        : <>Already have an account? <Link href={`/signin${suffix}`} className="text-[var(--navy)] underline">Sign in</Link></>}
    </p>
  </div>;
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
