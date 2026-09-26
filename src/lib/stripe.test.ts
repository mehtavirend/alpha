import assert from "node:assert/strict";
import test from "node:test";
import { priceIdForTier } from "./stripe";

test("priceIdForTier throws when the matching env var is unset", () => {
  delete process.env.STRIPE_PRICE_ANNUAL;
  assert.throws(() => priceIdForTier("annual"), /STRIPE_PRICE_ANNUAL/);
});

test("priceIdForTier returns the configured price id", () => {
  process.env.STRIPE_PRICE_MONTHLY = "price_monthly_123";
  assert.equal(priceIdForTier("monthly"), "price_monthly_123");
  delete process.env.STRIPE_PRICE_MONTHLY;
});
