import { Redis } from "@upstash/redis";

/**
 * Shared durable storage for accounts, credentials, limits, and billing.
 * Lazy initialization keeps imports/builds independent of runtime credentials.
 * Missing configuration fails immediately; auth never substitutes in-memory state.
 */
export interface KvClient {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown): Promise<unknown>;
}

/** Distinguishes "Redis isn't set up yet" from a real failure once it is. */
export class RedisNotConfiguredError extends Error {}

let cached: Redis | null = null;

export function defaultClient(): Redis {
  if (!cached) {
    if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
      throw new RedisNotConfiguredError(
        "UPSTASH_REDIS_REST_URL/UPSTASH_REDIS_REST_TOKEN are not set.",
      );
    }
    cached = Redis.fromEnv();
  }
  return cached;
}
