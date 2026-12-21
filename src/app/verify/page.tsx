import { Suspense } from "react";
import { VerifyClient } from "@/components/auth/VerifyClient";

export const metadata = {
  title: "Confirm email · Alpha",
  referrer: "no-referrer" as const,
  robots: { index: false, follow: false },
};

export default function VerifyPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <Suspense fallback={<p className="mono text-[12px] text-[var(--ink-3)]">Loading…</p>}>
        <VerifyClient />
      </Suspense>
    </main>
  );
}
