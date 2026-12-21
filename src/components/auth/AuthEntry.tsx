import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, googleEnabled } from "@/auth";
import { safeCallback } from "@/lib/auth-input";
import { SignInForm, type EntryMode } from "./SignInForm";
import { PreviewRail } from "./PreviewRail";
import { Label } from "@/components/ui/primitives";

export async function AuthEntry({ mode, callbackUrl, error, passwordChanged }: {
  mode: EntryMode; callbackUrl?: string; error?: string; passwordChanged?: string;
}) {
  const target = safeCallback(callbackUrl);
  const session = await auth();
  if (session?.user && mode !== "forgot") redirect(target);
  const title = mode === "signup" ? "Start building your edge." : mode === "forgot" ? "Reset your password." : "Welcome back.";
  return <div className="flex min-h-screen">
    <div className="flex w-full flex-col px-6 py-10 md:px-12 lg:w-[54%] lg:px-16 xl:px-24">
      <Link href="/" className="serif w-fit text-[22px] font-semibold">Alpha</Link>
      <div className="flex flex-1 items-center py-12"><div className="w-full max-w-[400px]">
        <Label>{mode === "signup" ? "Create account" : mode === "forgot" ? "Account recovery" : "Sign in"}</Label>
        <h1 className="serif mt-3 text-[38px] leading-[1.18]">{title}</h1>
        <p className="mt-4 text-[14.5px] leading-relaxed text-[var(--ink-2)]">
          {mode === "signup" ? "Confirm your email once, then create a password to access your practice."
            : mode === "forgot" ? "Enter your account email and we will send a link to choose a new password."
            : "Sign in with your email and password to continue your practice."}
        </p>
        {error && <p role="alert" className="mt-5 text-[14px] text-[var(--flag)]">Could not sign in. Try again, or use your email and password.</p>}
        {passwordChanged && <p role="status" className="mt-5 text-[14px] text-[var(--linked)]">Password saved. Sign in with your new password.</p>}
        <div className="mt-8"><SignInForm mode={mode} googleEnabled={googleEnabled} callbackUrl={target} /></div>
      </div></div>
    </div>
    <div className="relative hidden overflow-hidden border-l border-[var(--rule)] bg-[var(--desk-2)] lg:block lg:w-[46%]"><PreviewRail /></div>
  </div>;
}
