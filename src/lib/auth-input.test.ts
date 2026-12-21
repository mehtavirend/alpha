import assert from "node:assert/strict";
import test from "node:test";
import { safeCallback, readAuthBody, requireSameOrigin } from "./auth-input";

test("callback accepts local paths but rejects browser redirect tricks", () => {
  assert.equal(safeCallback("/pricing?tier=annual"), "/pricing?tier=annual");
  for (const value of ["//evil.test", "/\\evil.test", "https://evil.test", "/%5cevil.test", "/signin", "/verify?token=secret", undefined]) {
    assert.equal(safeCallback(value), "/learn");
  }
});

test("mutations require exact same origin", () => {
  const request = (origin?: string) => new Request("https://alpha.test/api/auth/setup", {
    method: "POST", headers: origin ? { origin } : {},
  });
  assert.doesNotThrow(() => requireSameOrigin(request("https://alpha.test")));
  for (const origin of [undefined, "null", "https://evil.test"]) {
    assert.throws(() => requireSameOrigin(request(origin)));
  }
});

test("JSON body parsing rejects oversized, nonobject, and malformed payloads", async () => {
  for (const body of ["x".repeat(5000), "null", "[]", "{"]) {
    await assert.rejects(readAuthBody(new Request("https://alpha.test", {
      method: "POST", headers: { "content-type": "application/json" }, body,
    })));
  }
});
