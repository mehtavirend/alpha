import { Redis } from "@upstash/redis";

/**
 * The one shared durable store outside localStorage. Kept lazy so a missing
 * UPSTASH_REDIS_REST_URL/TOKEN only throws when something actually reads or
 * writes, not at import time.
 *
 * The env check below is deliberate: constructing Redis.fromEnv() without it
 * and letting the SDK's own client attempt a request against an undefined
 * URL still "works", but only after several retries against a malformed
 * request, each taking seconds. Every caller here already catches and falls
 * back gracefully (planFor to PRO_EMAILS, hasPassword to false), so throwing
 * synchronously and immediately turns that fallback into a no-op instead of
 * a multi-second stall on every page load.
 */
export interface KvClient {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown): Promise<unknown>;
}

/** Distinguishes "Redis isn't set up yet" from a real failure once it is. */
export class RedisNotConfiguredError extends Error {}

let cached: Redis | null = null;

export function defaultClient(): KvClient {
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
