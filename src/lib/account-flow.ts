import { createHash, randomBytes } from "node:crypto";
import { defaultClient } from "./redis";
import { getAccount, type Account } from "./accounts";
import { normalizeEmail } from "./magic-link";
import { safeCallback } from "./auth-input";

type Purpose = "signup" | "setup" | "reset" | "login";
interface Credential {
  purpose: Purpose;
  email: string;
  callbackUrl: string;
  sessionVersion: number;
}
interface Change { key: string; before: unknown; after: unknown; ttl?: number; keep?: boolean }

const CAS = `
for i,key in ipairs(KEYS) do
  local current = redis.call('GET', key)
  local expected = ARGV[(i-1)*3+1]
  if (current or '__absent__') ~= expected then return 0 end
end
for i,key in ipairs(KEYS) do
  local value = ARGV[(i-1)*3+2]
  local ttl = tonumber(ARGV[(i-1)*3+3])
  if value == '__delete__' then redis.call('DEL', key)
  elseif value ~= '__keep__' then
    if ttl > 0 then redis.call('SET', key, value, 'EX', ttl)
    else redis.call('SET', key, value) end
  end
end
return 1`;

export class InvalidCredentialError extends Error {
  constructor() { super("This link has expired or was already used. Request a new one."); }
}
export function credentialKey(token: string): string {
  return `auth-token:${createHash("sha256").update(token).digest("hex")}`;
}
const newToken = () => randomBytes(32).toString("base64url");
const keyFor = (email: string) => `account:${normalizeEmail(email)}`;
const version = (account: Account | null) => account?.sessionVersion ?? 0;

/** Atomic Redis operations keep credential consumption and account changes inseparable. */
export class AccountFlow {
  private get client() { return defaultClient(); }
  account(email: string) { return getAccount(email, this.client); }

  private async commit(changes: Change[]): Promise<boolean> {
    const args = changes.flatMap(change => [
      change.before === null ? "__absent__" : JSON.stringify(change.before),
      change.keep ? "__keep__" : change.after === null ? "__delete__" : JSON.stringify(change.after),
      change.ttl ?? 0,
    ]);
    return await this.client.eval<(string | number)[], number>(CAS, changes.map(change => change.key), args) === 1;
  }

  private async credential(token: string, purpose: Purpose): Promise<Credential> {
    if (!/^[A-Za-z0-9_-]{43}$/.test(token)) throw new InvalidCredentialError();
    const value = await this.client.get<Credential>(credentialKey(token));
    if (!value || value.purpose !== purpose) throw new InvalidCredentialError();
    return value;
  }

  async issue(purpose: "signup" | "reset", email: string, callbackUrl = "/learn", ttl?: number): Promise<string> {
    const address = normalizeEmail(email);
    const account = await this.account(address);
    const token = newToken();
    await this.client.set(credentialKey(token), {
      purpose, email: address, callbackUrl: safeCallback(callbackUrl), sessionVersion: version(account),
    } satisfies Credential, { ex: ttl ?? (purpose === "reset" ? 1800 : 600) });
    return token;
  }

  async exchange(token: string): Promise<string> {
    const credential = await this.credential(token, "signup");
    const account = await this.account(credential.email);
    if (account?.passwordHash || version(account) !== credential.sessionVersion) throw new InvalidCredentialError();
    const setup = newToken();
    const ok = await this.commit([
      { key: credentialKey(token), before: credential, after: null },
      { key: credentialKey(setup), before: null, after: { ...credential, purpose: "setup" }, ttl: 600 },
    ]);
    if (!ok) throw new InvalidCredentialError();
    return setup;
  }

  async setup(token: string): Promise<Pick<Credential, "email" | "callbackUrl">> {
    const credential = await this.credential(token, "setup");
    const account = await this.account(credential.email);
    if (account?.passwordHash || version(account) !== credential.sessionVersion) throw new InvalidCredentialError();
    return { email: credential.email, callbackUrl: credential.callbackUrl };
  }

  async complete(token: string, passwordHash: string) {
    const credential = await this.credential(token, "setup");
    const old = await this.account(credential.email);
    if (old?.passwordHash || version(old) !== credential.sessionVersion) throw new InvalidCredentialError();
    const now = new Date().toISOString();
    const account: Account = {
      ...old, email: credential.email, passwordHash, emailVerifiedAt: old?.emailVerifiedAt ?? now,
      createdAt: old?.createdAt ?? now, updatedAt: now, sessionVersion: version(old) + 1,
    };
    const loginToken = newToken();
    const ok = await this.commit([
      { key: credentialKey(token), before: credential, after: null },
      { key: keyFor(credential.email), before: old, after: account },
      { key: credentialKey(loginToken), before: null, after: {
        ...credential, purpose: "login", sessionVersion: account.sessionVersion,
      }, ttl: 60 },
    ]);
    if (!ok) throw new InvalidCredentialError();
    return { email: account.email, callbackUrl: credential.callbackUrl, loginToken };
  }

  async consumeLogin(token: string): Promise<Account | null> {
    try {
      const credential = await this.credential(token, "login");
      const account = await this.account(credential.email);
      if (!account?.passwordHash || version(account) !== credential.sessionVersion) return null;
      const ok = await this.commit([
        { key: credentialKey(token), before: credential, after: null },
        { key: keyFor(credential.email), before: account, after: account, keep: true },
      ]);
      return ok ? account : null;
    } catch (error) {
      if (error instanceof InvalidCredentialError) return null;
      throw error;
    }
  }

  async reset(token: string, passwordHash: string): Promise<void> {
    const credential = await this.credential(token, "reset");
    const old = await this.account(credential.email);
    if (!old?.passwordHash || version(old) !== credential.sessionVersion) throw new InvalidCredentialError();
    const now = new Date().toISOString();
    const ok = await this.commit([
      { key: credentialKey(token), before: credential, after: null },
      { key: keyFor(credential.email), before: old, after: {
        ...old, passwordHash, sessionVersion: version(old) + 1,
        emailVerifiedAt: old.emailVerifiedAt ?? now, createdAt: old.createdAt ?? old.updatedAt, updatedAt: now,
      } },
    ]);
    if (!ok) throw new InvalidCredentialError();
  }

  async changePassword(old: Account, passwordHash: string): Promise<boolean> {
    return this.commit([{ key: keyFor(old.email), before: old, after: {
      ...old, passwordHash, sessionVersion: version(old) + 1, updatedAt: new Date().toISOString(),
    } }]);
  }

  async migrate(email: string): Promise<Account | null> {
    for (let attempt = 0; attempt < 3; attempt++) {
      const old = await this.account(email);
      if (!old || old.sessionVersion) return old;
      // Legacy records were only created after magic-link or Google authentication.
      const account = { ...old, email: normalizeEmail(email), sessionVersion: 1,
        emailVerifiedAt: old.updatedAt, createdAt: old.updatedAt };
      if (await this.commit([{ key: keyFor(email), before: old, after: account }])) return account;
    }
    throw new Error("Account changed concurrently. Try signing in again.");
  }

  async google(email: string, googleId: string): Promise<Account> {
    for (let attempt = 0; attempt < 3; attempt++) {
      const old = await this.account(email);
      if (old?.googleId && old.googleId !== googleId) throw new InvalidCredentialError();
      const now = new Date().toISOString();
      const account: Account = { ...old, email: normalizeEmail(email), googleId,
        passwordHash: old?.passwordHash ?? "", emailVerifiedAt: old?.emailVerifiedAt ?? now,
        createdAt: old?.createdAt ?? old?.updatedAt ?? now, updatedAt: now,
        sessionVersion: old?.sessionVersion ?? 1 };
      if (await this.commit([{ key: keyFor(email), before: old, after: account }])) return account;
    }
    throw new Error("Account changed concurrently. Try signing in again.");
  }

  async limit(key: string, max: number, seconds: number): Promise<boolean> {
    const digest = createHash("sha256").update(key).digest("hex");
    const count = await this.client.eval<(string | number)[], number>(`
      local count = redis.call('INCR', KEYS[1])
      if count == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end
      return count`, [`auth-limit:${digest}`], [seconds]);
    return count <= max;
  }
}
