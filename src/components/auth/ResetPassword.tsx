"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Label } from "@/components/ui/primitives";
import { PasswordForm } from "./PasswordForm";

export function ResetPassword() {
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => { setToken(new URLSearchParams(window.location.hash.slice(1)).get("token") || ""); }, []);
  return <div className="w-full max-w-[400px]">
    <Label>Account recovery</Label>
    <h1 className="serif mt-3 text-[30px]">Choose a new password.</h1>
    {token === null ? <p role="status" className="mt-4">Loading…</p> : token ? <>
      <p className="mt-3 text-[14px] text-[var(--ink-2)]">Saving your new password signs out existing sessions on all devices.</p>
      <PasswordForm mode="reset" hasPassword token={token} />
    </> : <p className="mt-4">Open the reset link from your email to continue.</p>}
    <Link href="/forgot-password" className="mt-6 block text-[14px] text-[var(--navy)] underline">Request a new reset link</Link>
  </div>;
}
