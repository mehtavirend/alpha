import assert from "node:assert/strict";
import test from "node:test";
import { resolveEffectivePlan, reviewAccessEnabled } from "./review-access";

test("review access is explicit in every environment", () => {
  assert.equal(reviewAccessEnabled("development", undefined), false);
  assert.equal(reviewAccessEnabled("development", "false"), false);
  assert.equal(reviewAccessEnabled("development", "true"), true);
  assert.equal(reviewAccessEnabled("test", undefined), false);
  assert.equal(reviewAccessEnabled("production", undefined), false);
  assert.equal(reviewAccessEnabled("production", "true"), true);
});

test("a valid review cookie elevates Free only when review access is enabled", () => {
  assert.equal(resolveEffectivePlan("free", true, true), "pro");
  assert.equal(resolveEffectivePlan("free", true, false), "free");
  assert.equal(resolveEffectivePlan("free", false, true), "free");
  assert.equal(resolveEffectivePlan("pro", false, false), "pro");
});
