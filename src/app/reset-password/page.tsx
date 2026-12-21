import { Suspense } from "react";
import { ResetPassword } from "@/components/auth/ResetPassword";
export const metadata = { title: "Reset password · Alpha", referrer: "no-referrer" as const, robots: { index: false, follow: false } };
export default function Page() {
  return <main className="flex min-h-screen items-center justify-center px-6 py-12">
    <Suspense fallback={<p>Loading…</p>}><ResetPassword /></Suspense>
  </main>;
}
