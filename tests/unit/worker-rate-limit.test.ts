import { describe, expect, it } from "vitest";
import { parseDailyTestsPerIp } from "../../worker/src/constants";
import { handleRequest } from "../../worker/src/index";
import { consumeDailyTest, dailyCountKey } from "../../worker/src/rate-limit";
import { MemoryKv, testEnv, workerRequest } from "../helpers/worker-env";

const origin = "https://speed.alexjungean.com";

async function openSession(env: ReturnType<typeof testEnv>, ip = "203.0.113.10") {
  return handleRequest(
    workerRequest("https://speed-measure.example/session", {
      method: "POST",
      origin,
      ip,
      colo: "IAD",
    }),
    env,
  );
}

describe("dailyCountKey", () => {
  it("is one rl:{UTC-day}:{ipHash} key", () => {
    expect(dailyCountKey("abc", Date.UTC(2026, 8, 19))).toBe("rl:2026-09-19:abc");
  });
});

describe("parseDailyTestsPerIp", () => {
  it("defaults to 5, allows 1–5, and rejects junk or generous values", () => {
    expect(parseDailyTestsPerIp(undefined)).toBe(5);
    expect(parseDailyTestsPerIp("")).toBe(5);
    expect(parseDailyTestsPerIp("3")).toBe(3);
    expect(parseDailyTestsPerIp("5")).toBe(5);
    expect(parseDailyTestsPerIp("50")).toBe(5);
    expect(parseDailyTestsPerIp("6")).toBe(5);
    expect(parseDailyTestsPerIp("0")).toBe(5);
    expect(parseDailyTestsPerIp("-1")).toBe(5);
    expect(parseDailyTestsPerIp("nope")).toBe(5);
  });
});

describe("Worker rate limits", () => {
  it("issues five sessions then 429 daily on one GET+PUT key", async () => {
    const env = testEnv();
    for (let i = 0; i < 5; i += 1) {
      const response = await openSession(env);
      expect(response.status).toBe(200);
      const body = (await response.json()) as { limits: { testsRemainingToday: number } };
      expect(body.limits.testsRemainingToday).toBe(4 - i);
    }

    const blocked = await openSession(env);
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("Retry-After")).toBeTruthy();
    const body = (await blocked.json()) as { error: string; scope: string };
    expect(body).toEqual({ error: "rate_limited", scope: "daily" });
    expect(env.kv.store.size).toBe(1);
    expect([...env.kv.store.values()]).toEqual(["5"]);
    const storedKey = [...env.kv.store.keys()][0] ?? "";
    expect(storedKey.startsWith("rl:")).toBe(true);
    expect(storedKey.split(":").length).toBe(3);
  });

  it("honors a tighter DAILY_TESTS_PER_IP from the Worker env", async () => {
    const env = testEnv({ dailyTestsPerIp: "3" });
    for (let i = 0; i < 3; i += 1) {
      const response = await openSession(env);
      expect(response.status).toBe(200);
    }
    const blocked = await openSession(env);
    expect(blocked.status).toBe(429);
    expect(env.kv.store.size).toBe(1);
    expect([...env.kv.store.values()]).toEqual(["3"]);
  });

  it("returns 503 and no token when KV get fails", async () => {
    const kv = new MemoryKv();
    kv.throwOnGet = true;
    const env = testEnv({ kv });
    const response = await openSession(env);
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "unavailable" });
    expect(kv.store.size).toBe(0);
  });

  it("returns 503 and no token when KV put fails", async () => {
    const kv = new MemoryKv();
    kv.throwOnPut = true;
    const env = testEnv({ kv });
    const response = await openSession(env);
    expect(response.status).toBe(503);
    expect(kv.store.size).toBe(0);
  });

  it("returns 503 when the stored counter is corrupt", async () => {
    const env = testEnv();
    const now = Date.UTC(2026, 8, 19);
    await env.RL.put(dailyCountKey("same-hash", now), "nope");
    expect(await consumeDailyTest(env, "same-hash", now)).toEqual({ ok: false, status: 503 });
  });

  it("returns burst 429 on /session without consuming the daily count", async () => {
    const env = testEnv({ sessionLimit: 2 });
    expect((await openSession(env)).status).toBe(200);
    expect((await openSession(env)).status).toBe(200);
    const blocked = await openSession(env);
    expect(blocked.status).toBe(429);
    expect(await blocked.json()).toEqual({ error: "rate_limited", scope: "burst" });
    expect(blocked.headers.get("Retry-After")).toBe("60");
    expect(env.kv.store.size).toBe(1);
    expect([...env.kv.store.values()]).toEqual(["2"]);
  });

  it("does not increment KV on /health or OPTIONS", async () => {
    const env = testEnv();
    const health = await handleRequest(
      workerRequest("https://speed-measure.example/health", { method: "GET", origin, ip: "203.0.113.10" }),
      env,
    );
    const options = await handleRequest(
      workerRequest("https://speed-measure.example/session", { method: "OPTIONS", origin, ip: "203.0.113.10" }),
      env,
    );
    expect(health.status).toBe(204);
    expect(options.status).toBe(204);
    expect(env.kv.store.size).toBe(0);
  });

  it("accepts a last-write-wins race on the daily counter (no list/rollback)", async () => {
    const env = testEnv({ dailyTestsPerIp: "1" });
    const now = Date.UTC(2026, 8, 19);
    const [first, second] = await Promise.all([
      consumeDailyTest(env, "same-hash", now),
      consumeDailyTest(env, "same-hash", now),
    ]);
    const wins = [first, second].filter((result) => result.ok).length;
    expect(wins).toBeGreaterThanOrEqual(1);
    expect(env.kv.store.size).toBe(1);
    expect([...env.kv.store.values()]).toEqual(["1"]);
  });
});
