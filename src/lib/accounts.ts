import { normalizeEmail } from "@/lib/magic-link";
import { defaultClient, type KvClient } from "@/lib/redis";

/**
 * Password accounts, persisted in the same Redis store as Stripe
 * entitlements. A password is opt-in: every account still starts through the
 * magic link (src/lib/magic-link.ts), and can add a password afterwards from
 * Settings once that link has already proven inbox ownership.
 */
export interface Account {
  email: string;
  /** "saltHex:hashHex", see src/lib/password.ts. */
  passwordHash: string;
  updatedAt: string;
}

function accountKey(email: string): string {
  return `account:${normalizeEmail(email)}`;
}

export async function getAccount(
  email: string,
  client: KvClient = defaultClient(),
): Promise<Account | null> {
  return client.get<Account>(accountKey(email));
}

export async function setAccount(
  email: string,
  account: Account,
  client: KvClient = defaultClient(),
): Promise<void> {
  await client.set(accountKey(email), account);
}
