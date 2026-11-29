import { KV_COUNT_TTL_SECONDS, parseDailyTestsPerIp } from "./constants";
import type { Env, RateLimitScope } from "./types";

export function utcDayKey(nowMs = Date.now()): string {
  return new Date(nowMs).toISOString().slice(0, 10);
}

/** One KV key per IP per UTC day. GET + PUT only — no list (Free: 1,000 lists/day). */
export function dailyCountKey(ipHash: string, nowMs = Date.now()): string {
  return `rl:${utcDayKey(nowMs)}:${ipHash}`;
}

export function secondsUntilUtcMidnight(nowMs = Date.now()): number {
  const now = new Date(nowMs);
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  return Math.max(1, Math.ceil((next - nowMs) / 1000));
}

function parseStoredCount(raw: string | null): number | null {
  if (raw === null || raw === "") {
    return 0;
  }
  if (!/^(0|[1-9]\d{0,6})$/.test(raw)) {
    return null;
  }
  return Number(raw);
}

export async function consumeDailyTest(
  env: Env,
  ipHash: string,
  nowMs = Date.now(),
): Promise<{ ok: true; remaining: number } | { ok: false; status: 429 | 503; retryAfter?: number }> {
  const limit = parseDailyTestsPerIp(env.DAILY_TESTS_PER_IP);
  const key = dailyCountKey(ipHash, nowMs);

  let current: number | null;
  try {
    current = parseStoredCount(await env.RL.get(key));
  } catch {
    return { ok: false, status: 503 };
  }
  if (current === null) {
    return { ok: false, status: 503 };
  }
  if (current >= limit) {
    return { ok: false, status: 429, retryAfter: secondsUntilUtcMidnight(nowMs) };
  }

  const next = current + 1;
  try {
    await env.RL.put(key, String(next), { expirationTtl: KV_COUNT_TTL_SECONDS });
  } catch {
    return { ok: false, status: 503 };
  }

  return { ok: true, remaining: limit - next };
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

/** Tool is internal-only: no or wrong operator key on POST /session. */
export function privateResponse(): Response {
  return new Response(JSON.stringify({ error: "private" }), {
    status: 403,
    headers: { "Content-Type": "application/json" },
  });
}

export function unauthorizedResponse(): Response {
  return new Response(JSON.stringify({ error: "unauthorized" }), {
    status: 401,
    headers: { "Content-Type": "application/json" },
  });
}
