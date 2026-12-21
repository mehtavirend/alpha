import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";

const KEY_LENGTH = 64;
const VERSION = "scrypt-v1";

function derive(password: string, salt: Buffer, legacy = false): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, KEY_LENGTH, {
      N: legacy ? 16384 : 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024,
    }, (error, key) => error ? reject(error) : resolve(key));
  });
}

export function validNewPassword(password: unknown): password is string {
  return typeof password === "string" && password.length >= 15 && password.length <= 128;
}

export async function hashPassword(password: string): Promise<string> {
  if (!validNewPassword(password)) throw new Error("Use 15 to 128 characters for your password.");
  const salt = randomBytes(16);
  const derived = await derive(password, salt);
  return `${VERSION}:${salt.toString("hex")}:${derived.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  if (!password || typeof stored !== "string") return false;
  const versioned = stored.startsWith(`${VERSION}:`);
  if (versioned && password.length > 128) return false;
  const value = versioned ? stored.slice(VERSION.length + 1) : stored;
  if (!/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(value)) return false;
  const [saltHex, hashHex] = value.split(":");
  const derived = await derive(password, Buffer.from(saltHex, "hex"), !versioned);
  return timingSafeEqual(derived, Buffer.from(hashHex, "hex"));
}

// Unknown accounts still perform the same expensive password comparison.
export const DUMMY_PASSWORD_HASH = `${VERSION}:${"00".repeat(16)}:${"00".repeat(64)}`;
