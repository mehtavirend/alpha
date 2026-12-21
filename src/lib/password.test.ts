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

test("malformed hex and attacker-controlled hash lengths fail closed", async () => {
  for (const stored of ["zz:zz", "00:00", "aa:bb:cc", "scrypt-v1:bad:data"]) {
    assert.equal(await verifyPassword("anything", stored), false);
  }
});

test("password hashing rejects unbounded input", async () => {
  await assert.rejects(hashPassword("x".repeat(129)));
});

test("new hashes describe their scrypt version", async () => {
  assert.match(await hashPassword("a long new password"), /^scrypt-v1:/);
});

test("legacy passwords longer than the new creation limit still verify", async () => {
  const { scryptSync } = await import("node:crypto");
  const password = "a".repeat(300);
  const salt = Buffer.alloc(16, 1);
  const legacy = `${salt.toString("hex")}:${scryptSync(password, salt, 64).toString("hex")}`;
  assert.equal(await verifyPassword(password, legacy), true);
  await assert.rejects(hashPassword(password));
});
