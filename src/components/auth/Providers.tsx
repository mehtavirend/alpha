"use client";

import { createContext, useContext } from "react";
import { SessionProvider, useSession } from "next-auth/react";
import type { Plan } from "@/lib/plan";

const ReviewPlanContext = createContext<Plan | null>(null);
const ReviewAccessContext = createContext(false);

export function Providers({
  children,
  reviewPlan = null,
  reviewAccess = false,
}: {
  children: React.ReactNode;
  reviewPlan?: Plan | null;
  reviewAccess?: boolean;
}) {
  return (
    <SessionProvider>
      <ReviewPlanContext.Provider value={reviewPlan}>
        <ReviewAccessContext.Provider value={reviewAccess}>{children}</ReviewAccessContext.Provider>
      </ReviewPlanContext.Provider>
    </SessionProvider>
  );
}

/**
 * The signed-in account's entitlement. Defaults to free while the session is
 * still loading, so a locked module never flashes open before the answer lands.
 */
export function usePlan(): Plan {
  const { data } = useSession();
  const reviewPlan = useContext(ReviewPlanContext);
  return reviewPlan ?? data?.user?.plan ?? "free";
}

export function useReviewAccess(): boolean {
  return useContext(ReviewAccessContext);
}
