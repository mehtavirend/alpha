import { Suspense } from "react";
import { VerifyClient } from "@/components/auth/VerifyClient";

export const metadata = {
  title: "Confirming · Alpha",
};

export default function VerifyPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <Suspense fallback={<p className="mono text-[12px] text-[var(--ink-3)]">Loading…</p>}>
        <VerifyClient />
      </Suspense>
    </main>
  );
}
