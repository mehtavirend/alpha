import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { AccountFlow } from "./account-flow";
import { defaultClient } from "./redis";

// Run against an isolated Redis database, never production. See scripts/test-auth-redis.py.
const integration = process.env.AUTH_REDIS_INTEGRATION === "1" ? test : test.skip;
const flow = () => new AccountFlow();
const email = () => `${randomUUID()}@example.com`;

integration("verification alone creates no account; setup consumes credential exactly once", async () => {
  const service = flow(); const address = email();
  const token = await service.issue("signup", address, "/pricing?tier=annual");
  const setup = await service.exchange(token);
  assert.equal(await service.account(address), null);
  assert.equal((await service.setup(setup)).email, address);
  await assert.rejects(service.exchange(token));
  const result = await service.complete(setup, "test-password-hash");
  assert.equal(result.callbackUrl, "/pricing?tier=annual");
  assert.equal((await service.account(address))?.passwordHash, "test-password-hash");
  assert.ok((await service.account(address))?.emailVerifiedAt);
  await assert.rejects(service.complete(setup, "overwrite"));
  assert.equal((await service.consumeLogin(result.loginToken))?.email, address);
  assert.equal(await service.consumeLogin(result.loginToken), null);
});

integration("concurrent setup writes produce one account and one successful completion", async () => {
  const service = flow(); const address = email();
  const first = await service.exchange(await service.issue("signup", address));
  const second = await service.exchange(await service.issue("signup", address));
  const attempts = await Promise.allSettled([service.complete(first, "one"), service.complete(second, "two")]);
  assert.equal(attempts.filter(result => result.status === "fulfilled").length, 1);
  assert.ok(["one", "two"].includes((await service.account(address))!.passwordHash));
});

integration("reset requires correct purpose, consumes token, and invalidates other reset tokens", async () => {
  const service = flow(); const address = email();
  const signup = await service.issue("signup", address);
  await assert.rejects(service.reset(signup, "bad"));
  const result = await service.complete(await service.exchange(signup), "original");
  const oldAccount = await service.account(address);
  const token = await service.issue("reset", address);
  const other = await service.issue("reset", address);
  await service.reset(token, "replacement");
  const current = await service.account(address);
  assert.equal(current?.passwordHash, "replacement");
  assert.equal(current?.sessionVersion, oldAccount!.sessionVersion! + 1);
  await assert.rejects(service.reset(token, "replay"));
  await assert.rejects(service.reset(other, "stale"));
  assert.equal(await service.consumeLogin(result.loginToken), null);
});

integration("malformed, missing and expired credentials fail closed", async () => {
  const service = flow();
  for (const token of ["", "bad", "a".repeat(43)]) await assert.rejects(service.exchange(token));
  const token = await service.issue("signup", email(), "/learn", 1);
  await new Promise(resolve => setTimeout(resolve, 1100));
  await assert.rejects(service.exchange(token));
});

integration("Google registration preserves existing password and rejects identity mismatch", async () => {
  const service = flow(); const address = email();
  await service.complete(await service.exchange(await service.issue("signup", address)), "existing");
  const account = await service.google(address, "google-id");
  assert.equal(account.passwordHash, "existing");
  assert.equal(account.googleId, "google-id");
  await assert.rejects(service.google(address, "different-id"));
});

integration("legacy password records migrate without losing credentials", async () => {
  const service = flow(); const address = email();
  await defaultClient().set(`account:${address}`, { email: address, passwordHash: "legacy", updatedAt: "2026-01-01" });
  const account = await service.migrate(address);
  assert.equal(account?.passwordHash, "legacy");
  assert.equal(account?.sessionVersion, 1);
  assert.ok(account?.emailVerifiedAt);
});

integration("rate limits enforce attempt count across concurrent requests", async () => {
  const service = flow(); const key = randomUUID();
  const results = await Promise.all(Array.from({ length: 8 }, () => service.limit(key, 3, 60)));
  assert.equal(results.filter(Boolean).length, 3);
});
