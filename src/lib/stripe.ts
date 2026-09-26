import Stripe from "stripe";

/**
 * Thin Stripe wrapper. Kept lazy, like magic-link.ts's secret() helper, so a
 * missing key throws on the first request that actually needs Stripe rather
 * than at import time.
 */
let cached: Stripe | null = null;

export function getStripe(): Stripe {
  if (cached) return cached;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set, cannot talk to Stripe.");
  cached = new Stripe(key);
  return cached;
}

export type PricingTierId = "annual" | "monthly";

/** Maps a PRICING tier id (src/lib/plan.ts) to the Stripe Price configured for it. */
export function priceIdForTier(tier: PricingTierId): string {
  const envVar = tier === "annual" ? "STRIPE_PRICE_ANNUAL" : "STRIPE_PRICE_MONTHLY";
  const value = process.env[envVar];
  if (!value) throw new Error(`${envVar} is not set.`);
  return value;
}
