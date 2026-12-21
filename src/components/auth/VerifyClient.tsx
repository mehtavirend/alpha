"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button, Label } from "@/components/ui/primitives";
import { PasswordForm } from "./PasswordForm";

export function VerifyClient() {
  const [token, setToken] = useState("");
  const [phase, setPhase] = useState<"confirm" | "loading" | "password" | "failed">("loading");
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");

  async function resume() {
    try {
      const response = await fetch("/api/auth/setup", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) { setError(result.error); setPhase("failed"); return; }
      setEmail(result.email); setPhase("password");
    } catch { setError("Could not reach the server. Reload to try again."); setPhase("failed"); }
  }
  useEffect(() => {
    const value = new URLSearchParams(window.location.hash.slice(1)).get("token");
    if (value) { setToken(value); setPhase("confirm"); }
    else void resume();
  }, []);

  async function confirm() {
    setPhase("loading"); setError("");
    try {
      const response = await fetch("/api/auth/verify", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }),
      });
      const result = await response.json();
      if (!response.ok) { setError(result.error); setPhase("confirm"); return; }
      window.history.replaceState(null, "", "/verify");
      await resume();
    } catch { setError("Could not reach the server. Try again."); setPhase("confirm"); }
  }

  return <div className="w-full max-w-[400px]">
    <Label>{phase === "password" ? "Email confirmed" : "Create account"}</Label>
    <h1 className="serif mt-3 text-[30px] leading-tight">{phase === "password" ? "Create your password." : "Confirm your email."}</h1>
    {phase === "password" ? <>
      <p className="mt-3 break-words text-[14px] text-[var(--ink-2)]">{email}. Set your password to finish creating your account.</p>
      <PasswordForm mode="setup" hasPassword={false} />
    </> : <>
      <p className="mt-3 text-[14px] leading-relaxed text-[var(--ink-2)]">Confirm this email, then choose a password. Next time, sign in with your email and password.</p>
      {phase === "confirm" && <Button className="mt-6 w-full" onClick={confirm}>Confirm email</Button>}
      {phase === "loading" && <p role="status" className="mt-5">Checking…</p>}
    </>}
    {error && <p role="alert" className="mt-4 text-[14px] text-[var(--flag)]">{error}</p>}
    <Link href="/signup" className="mt-6 block text-[13px] text-[var(--navy)] underline">Request a new confirmation link</Link>
    <Link href="/signin" className="mt-3 block text-[13px] text-[var(--navy)] underline">Already have a password? Sign in</Link>
  </div>;
}
