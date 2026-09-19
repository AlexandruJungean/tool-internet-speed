import { KV_COUNT_TTL_SECONDS, parseDailyTestsPerIp } from "./constants";
import type { Env, RateLimitScope } from "./types";

export function utcDayKey(nowMs = Date.now()): string {
  return new Date(nowMs).toISOString().slice(0, 10);
}

export function dailyCountKey(ipHash: string, nowMs = Date.now()): string {
  return `rl:v1:${utcDayKey(nowMs)}:${ipHash}`;
}

export function secondsUntilUtcMidnight(nowMs = Date.now()): number {
  const now = new Date(nowMs);
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  return Math.max(1, Math.ceil((next - nowMs) / 1000));
}

export async function consumeDailyTest(
  env: Env,
  ipHash: string,
  nowMs = Date.now(),
): Promise<{ ok: true; remaining: number } | { ok: false; status: 429 | 503; retryAfter?: number }> {
  const limit = parseDailyTestsPerIp(env.DAILY_TESTS_PER_IP);
  const key = dailyCountKey(ipHash, nowMs);
  let raw: string | null;
  try {
    raw = await env.RL.get(key);
  } catch {
    return { ok: false, status: 503 };
  }

  const count = raw === null ? 0 : Number(raw);
  if (!Number.isFinite(count) || count < 0) {
    return { ok: false, status: 503 };
  }
  if (count >= limit) {
    return { ok: false, status: 429, retryAfter: secondsUntilUtcMidnight(nowMs) };
  }

  try {
    await env.RL.put(key, String(count + 1), { expirationTtl: KV_COUNT_TTL_SECONDS });
  } catch {
    return { ok: false, status: 503 };
  }

  return { ok: true, remaining: limit - (count + 1) };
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
