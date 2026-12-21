import { normalizeEmail } from "@/lib/magic-link";
import { defaultClient, type KvClient } from "@/lib/redis";

/** Durable identity records. Older password-only records are migrated on sign-in. */
export interface Account {
  email: string;
  /** Versioned scrypt hash (or legacy saltHex:hashHex); empty for Google-only accounts. */
  passwordHash: string;
  updatedAt: string;
  createdAt?: string;
  emailVerifiedAt?: string;
  sessionVersion?: number;
  googleId?: string;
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
