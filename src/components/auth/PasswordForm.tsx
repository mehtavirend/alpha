"use client";

import { useState } from "react";
import { Button, cx } from "@/components/ui/primitives";

const MIN_LENGTH = 8;

/**
 * Sets or replaces the signed-in account's password. Shared between the
 * Settings page (change anytime) and the verify flow (offered once, right
 * after the email link that just proved inbox ownership).
 *
 * `onStorageUnavailable` fires separately from `onSaved`: a save can fail for
 * a reason the user cannot fix (the storage backend is unreachable), and that
 * should never be treated the same as an actual save. Settings leaves it
 * unset, since staying on Settings after a failed save blocks nothing; the
 * verify flow uses it to avoid stranding a new sign-in on this screen.
 */
export function PasswordForm({
  hasPassword,
  onSaved,
  onStorageUnavailable,
}: {
  hasPassword: boolean;
  onSaved?: () => void;
  onStorageUnavailable?: () => void;
}) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [reveal, setReveal] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ text: string; tone: "error" | "success" } | null>(
    null,
  );

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage(null);

    if (newPassword.length < MIN_LENGTH) {
      setMessage({ text: `Password must be at least ${MIN_LENGTH} characters.`, tone: "error" });
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage({ text: "Passwords do not match.", tone: "error" });
      return;
    }

    setPending(true);
    try {
      const response = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: newPassword }),
      });
      const result = await response.json();
      if (!response.ok) {
        if (result.code === "storage_unavailable") {
          setMessage({
            text: "Could not save that right now. Continuing without it, you can try again later from Settings.",
            tone: "error",
          });
          onStorageUnavailable?.();
          return;
        }
        setMessage({ text: result.error ?? "Could not save the password.", tone: "error" });
        return;
      }
      setNewPassword("");
      setConfirmPassword("");
      setMessage({ text: "Password saved.", tone: "success" });
      onSaved?.();
    } catch {
      setMessage({ text: "Could not reach the server. Try again.", tone: "error" });
    } finally {
      setPending(false);
    }
  };

  const fieldType = reveal ? "text" : "password";

  return (
    <form onSubmit={submit} className="max-w-[360px]">
      <label htmlFor="new-password" className="label block">
        {hasPassword ? "New password" : "Password"}
      </label>
      <div className="relative mt-2">
        <input
          id="new-password"
          type={fieldType}
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--rule-2)] bg-[var(--sheet)] px-3.5 pr-11 text-[14px] text-[var(--input)] outline-none transition-colors focus:border-[var(--input)]"
        />
        <button
          type="button"
          onClick={() => setReveal((v) => !v)}
          aria-label={reveal ? "Hide passwords" : "Show passwords"}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[var(--ink-3)] transition-colors hover:text-[var(--ink)]"
        >
          {reveal ? <EyeOff /> : <Eye />}
        </button>
      </div>
      <label htmlFor="confirm-password" className="label mt-3 block">
        Confirm password
      </label>
      <div className="relative mt-2">
        <input
          id="confirm-password"
          type={fieldType}
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--rule-2)] bg-[var(--sheet)] px-3.5 pr-11 text-[14px] text-[var(--input)] outline-none transition-colors focus:border-[var(--input)]"
        />
        <button
          type="button"
          onClick={() => setReveal((v) => !v)}
          aria-label={reveal ? "Hide passwords" : "Show passwords"}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[var(--ink-3)] transition-colors hover:text-[var(--ink)]"
        >
          {reveal ? <EyeOff /> : <Eye />}
        </button>
      </div>

      {message ? (
        <p
          role={message.tone === "error" ? "alert" : undefined}
          className={cx(
            "mt-2.5 text-[13px] leading-[1.5]",
            message.tone === "error" ? "text-[var(--flag)]" : "text-[var(--linked)]",
          )}
        >
          {message.text}
        </p>
      ) : null}

      <Button
        type="submit"
        size="sm"
        variant="outline"
        className="mt-4"
        disabled={pending || newPassword.length === 0}
      >
        {pending ? "Saving" : hasPassword ? "Change password" : "Set password"}
      </Button>
    </form>
  );
}

function Eye() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M1.5 8S4 3 8 3s6.5 5 6.5 5-2.5 5-6.5 5-6.5-5-6.5-5z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function EyeOff() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M1.5 8S4 3 8 3s6.5 5 6.5 5-2.5 5-6.5 5-6.5-5-6.5-5z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.4" />
      <path d="M2 13.5L14 2.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
