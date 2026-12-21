"use client";

import Link from "next/link";
import { useState } from "react";
import { signIn, signOut } from "next-auth/react";
import { Button } from "@/components/ui/primitives";

export function PasswordForm({ hasPassword, mode = "settings", token = "" }: {
  hasPassword: boolean; mode?: "settings" | "setup" | "reset"; token?: string;
}) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [reveal, setReveal] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault(); setError("");
    if (password.length < 15 || password.length > 128) { setError("Use 15 to 128 characters for your password."); return; }
    if (password !== confirmPassword) { setError("Passwords do not match."); return; }
    setPending(true);
    try {
      const endpoint = mode === "setup" ? "setup" : mode === "reset" ? "reset-password" : "password";
      const response = await fetch(`/api/auth/${endpoint}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, confirmPassword, currentPassword, token }),
      });
      const result = await response.json();
      if (!response.ok) { setError(result.error || "Could not save your password. Try again."); return; }
      setSaved(true); setPassword(""); setConfirmPassword(""); setCurrentPassword("");
      if (mode === "setup") {
        const login = await signIn("setup", { token: result.loginToken, redirect: false, callbackUrl: result.callbackUrl });
        if (login?.ok && !login.error) { window.location.assign(result.callbackUrl); return; }
        setError("Password saved, but automatic sign-in did not finish. Sign in below.");
      } else {
        if (mode === "reset") window.history.replaceState(null, "", "/reset-password");
        await signOut({ redirect: false });
        window.location.assign("/signin?passwordChanged=1");
      }
    } catch { setError("Could not reach the server. Try again. If your password was saved, you can sign in below."); }
    finally { setPending(false); }
  }

  const fieldClass = "mt-2 h-12 w-full rounded-[var(--radius-sm)] border border-[var(--rule-2)] bg-[var(--sheet)] px-4 text-[15px] text-[var(--input)] outline-none focus:border-[var(--input)]";
  return <form onSubmit={submit} className="max-w-[400px]">
    {!saved && <>
      {mode === "settings" && hasPassword && <>
        <label htmlFor="current-password" className="label block">Current password</label>
        <input id="current-password" type={reveal ? "text" : "password"} autoComplete="current-password" required
          value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} className={fieldClass} />
      </>}
      <label htmlFor="new-password" className="label mt-4 block">{mode === "setup" ? "Password" : "New password"}</label>
      <input id="new-password" name="new-password" type={reveal ? "text" : "password"} autoComplete="new-password" required minLength={15} maxLength={128}
        value={password} onChange={event => setPassword(event.target.value)} aria-describedby="password-help" className={fieldClass} />
      <p id="password-help" className="mt-2 text-[13px] text-[var(--ink-3)]">Use 15 to 128 characters. A memorable phrase works well.</p>
      <label htmlFor="confirm-password" className="label mt-4 block">Confirm password</label>
      <input id="confirm-password" name="confirm-password" type={reveal ? "text" : "password"} autoComplete="new-password" required maxLength={128}
        value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} className={fieldClass} />
      <label className="mt-3 flex items-center gap-2 text-[13px]"><input type="checkbox" checked={reveal} onChange={event => setReveal(event.target.checked)} />Show passwords</label>
      <Button type="submit" className="mt-5" disabled={pending}>{pending ? "Saving…" : mode === "setup" ? "Create account" : "Save password"}</Button>
    </>}
    {error && <p role="alert" className="mt-3 text-[13px] leading-relaxed text-[var(--flag)]">{error}</p>}
    {saved && <p role="status" className="mt-3 text-[14px] text-[var(--linked)]">Password saved.</p>}
    {(saved || error) && <Link href="/signin" className="mt-3 block text-[14px] text-[var(--navy)] underline">Go to sign in</Link>}
    {mode === "settings" && !hasPassword && <button type="button" className="mt-4 block text-[13px] text-[var(--navy)] underline"
      onClick={() => signIn("google", { callbackUrl: "/settings" }, { prompt: "select_account" })}>Confirm Google sign-in before adding a password</button>}
  </form>;
}
