import { KV_COUNT_TTL_SECONDS, parseDailyTestsPerIp } from "./constants";
import type { Env, RateLimitScope } from "./types";

export function utcDayKey(nowMs = Date.now()): string {
  return new Date(nowMs).toISOString().slice(0, 10);
}

/** One KV key per consumed test. Counting keys + rollback is fail-closed on a race. */
export function dailySlotPrefix(ipHash: string, nowMs = Date.now()): string {
  return `rl:v2:${utcDayKey(nowMs)}:${ipHash}:`;
}

export function secondsUntilUtcMidnight(nowMs = Date.now()): number {
  const now = new Date(nowMs);
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  return Math.max(1, Math.ceil((next - nowMs) / 1000));
}

async function listPrefix(kv: Env["RL"], prefix: string): Promise<string[]> {
  const names: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await kv.list({ prefix, cursor, limit: 128 });
    for (const key of page.keys) {
      names.push(key.name);
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return names;
}

export async function consumeDailyTest(
  env: Env,
  ipHash: string,
  nowMs = Date.now(),
): Promise<{ ok: true; remaining: number } | { ok: false; status: 429 | 503; retryAfter?: number }> {
  const limit = parseDailyTestsPerIp(env.DAILY_TESTS_PER_IP);
  const prefix = dailySlotPrefix(ipHash, nowMs);

  let existing: string[];
  try {
    existing = await listPrefix(env.RL, prefix);
  } catch {
    return { ok: false, status: 503 };
  }
  if (existing.length >= limit) {
    return { ok: false, status: 429, retryAfter: secondsUntilUtcMidnight(nowMs) };
  }

  const slotKey = `${prefix}${crypto.randomUUID()}`;
  try {
    await env.RL.put(slotKey, "1", { expirationTtl: KV_COUNT_TTL_SECONDS });
  } catch {
    return { ok: false, status: 503 };
  }

  let after: string[];
  try {
    after = await listPrefix(env.RL, prefix);
  } catch {
    try {
      await env.RL.delete(slotKey);
    } catch {
      // Fail closed: the reserved slot stays consumed.
    }
    return { ok: false, status: 503 };
  }

  if (after.length > limit) {
    try {
      await env.RL.delete(slotKey);
    } catch {
      // Fail closed: prefer an extra consumed slot over an extra token.
    }
    return { ok: false, status: 429, retryAfter: secondsUntilUtcMidnight(nowMs) };
  }

  return { ok: true, remaining: limit - after.length };
}

export async function allowBurst(limiter: Env["SESSION_RL"], ipHash: string): Promise<boolean> {
  const result = await limiter.limit({ key: ipHash });
  return result.success;
}

export function rateLimitedResponse(scope: RateLimitScope, retryAfter: number): Response {
  return new Response(JSON.stringify({ error: "rate_limited", scope }), {
    status: 429,
    headers: {
      "Content-Type": "application/json",
      "Retry-After": String(retryAfter),
    },
  });
}

export function unavailableResponse(): Response {
  return new Response(JSON.stringify({ error: "unavailable" }), {
    status: 503,
    headers: { "Content-Type": "application/json" },
  });
}

export function unauthorizedResponse(): Response {
  return new Response(JSON.stringify({ error: "unauthorized" }), {
    status: 401,
    headers: { "Content-Type": "application/json" },
  });
}
