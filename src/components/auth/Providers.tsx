"use client";

import { SessionProvider, useSession } from "next-auth/react";
import type { Plan } from "@/lib/plan";

export function Providers({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}

/**
 * The signed-in account's entitlement. Defaults to free while the session is
 * still loading, so a locked module never flashes open before the answer lands.
 */
export function usePlan(): Plan {
  const { data } = useSession();
  return data?.user?.plan ?? "free";
}
