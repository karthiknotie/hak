// A small fixed-window rate limiter held in process memory.
//
// This site runs as one long-lived Node process (output: "standalone"),
// so a plain Map is a genuine limiter here, not the no-op it would be on
// a serverless platform that spins up an instance per request. If this is
// ever moved to serverless, swap the Map for Redis or a Postgres table.

import type { NextRequest } from "next/server";

type Window = { count: number; resetAt: number };

const buckets = new Map<string, Window>();

// Stop the Map growing without bound on a long-running server.
const MAX_KEYS = 10_000;

function sweep(now: number) {
  for (const [key, win] of buckets) {
    if (win.resetAt <= now) buckets.delete(key);
  }
}

export type RateLimitResult = {
  ok: boolean;
  /** Seconds until the caller may retry. Only meaningful when ok is false. */
  retryAfter: number;
};

/**
 * Allow at most `limit` hits per `windowMs` for a given key.
 * The key should combine the route with something identifying the caller.
 */
export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();

  if (buckets.size > MAX_KEYS) sweep(now);

  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfter: 0 };
  }

  existing.count += 1;
  if (existing.count > limit) {
    return { ok: false, retryAfter: Math.ceil((existing.resetAt - now) / 1000) };
  }
  return { ok: true, retryAfter: 0 };
}

/**
 * Best-effort client address. Hostinger (like most hosts) puts the real
 * client IP in x-forwarded-for; the first entry is the original client.
 */
export function clientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

/** A 429 with the standard Retry-After header. */
export function tooManyRequests(retryAfter: number, message: string) {
  return Response.json(
    { error: message },
    { status: 429, headers: { "Retry-After": String(retryAfter) } }
  );
}
