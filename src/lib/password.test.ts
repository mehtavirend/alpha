import assert from "node:assert/strict";
import test from "node:test";
import { hashPassword, verifyPassword } from "./password";

test("a password verifies against its own hash", async () => {
  const stored = await hashPassword("correct-horse-battery");
  assert.equal(await verifyPassword("correct-horse-battery", stored), true);
});

test("the wrong password is rejected", async () => {
  const stored = await hashPassword("correct-horse-battery");
  assert.equal(await verifyPassword("wrong-password", stored), false);
});

test("hashing the same password twice produces different stored values", async () => {
  const a = await hashPassword("correct-horse-battery");
  const b = await hashPassword("correct-horse-battery");
  assert.notEqual(a, b);
});

test("a malformed stored value is rejected rather than thrown", async () => {
  assert.equal(await verifyPassword("anything", "not-a-valid-hash"), false);
});
