import type { Plan } from "./plan";

export const REVIEW_ACCESS_COOKIE = "alpha-review-access";

export function reviewAccessEnabled(
  _nodeEnv: string | undefined,
  explicitFlag: string | undefined,
): boolean {
  return explicitFlag === "true";
}

export function resolveEffectivePlan(
  accountPlan: Plan,
  hasReviewCookie: boolean,
  reviewEnabled: boolean,
): Plan {
  return accountPlan === "pro" || (hasReviewCookie && reviewEnabled) ? "pro" : "free";
}
