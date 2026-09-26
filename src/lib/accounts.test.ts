import assert from "node:assert/strict";
import test from "node:test";
import { getAccount, setAccount } from "./accounts";

function fakeClient() {
  const store = new Map<string, unknown>();
  return {
    async get<T>(key: string): Promise<T | null> {
      return store.has(key) ? (store.get(key) as T) : null;
    },
    async set(key: string, value: unknown): Promise<void> {
      store.set(key, value);
    },
  };
}

test("an account round-trips through the store", async () => {
  const client = fakeClient();
  await setAccount(
    "candidate@example.com",
    { email: "candidate@example.com", passwordHash: "abc:def", updatedAt: "2026-01-01T00:00:00.000Z" },
    client,
  );

  const account = await getAccount("candidate@example.com", client);
  assert.equal(account?.passwordHash, "abc:def");
});

test("an unset account returns null", async () => {
  const client = fakeClient();
  assert.equal(await getAccount("nobody@example.com", client), null);
});

test("lookup normalizes email casing and whitespace", async () => {
  const client = fakeClient();
  await setAccount(
    "  Candidate@Example.com ",
    { email: "candidate@example.com", passwordHash: "abc:def", updatedAt: "2026-01-01T00:00:00.000Z" },
    client,
  );

  assert.equal((await getAccount("candidate@example.com", client))?.passwordHash, "abc:def");
});
