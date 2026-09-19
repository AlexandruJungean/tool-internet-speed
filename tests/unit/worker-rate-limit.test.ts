import { describe, expect, it } from "vitest";
import { parseDailyTestsPerIp } from "../../worker/src/constants";
import { handleRequest } from "../../worker/src/index";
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

describe("parseDailyTestsPerIp", () => {
  it("defaults to 5 and rejects junk", () => {
    expect(parseDailyTestsPerIp(undefined)).toBe(5);
    expect(parseDailyTestsPerIp("")).toBe(5);
    expect(parseDailyTestsPerIp("50")).toBe(50);
    expect(parseDailyTestsPerIp("0")).toBe(5);
    expect(parseDailyTestsPerIp("-1")).toBe(5);
    expect(parseDailyTestsPerIp("nope")).toBe(5);
  });
});

describe("Worker rate limits", () => {
  it("issues five sessions then 429 daily without incrementing further", async () => {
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
    expect([...env.kv.store.values()]).toEqual(["5"]);
    expect(env.kv.store.size).toBe(1);
  });

  it("honors DAILY_TESTS_PER_IP from the Worker env", async () => {
    const env = testEnv({ dailyTestsPerIp: "50" });
    for (let i = 0; i < 6; i += 1) {
      const response = await openSession(env);
      expect(response.status).toBe(200);
    }
    expect([...env.kv.store.values()]).toEqual(["6"]);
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

  it("returns burst 429 on /session without consuming the daily count", async () => {
    const env = testEnv({ sessionLimit: 2 });
    expect((await openSession(env)).status).toBe(200);
    expect((await openSession(env)).status).toBe(200);
    const blocked = await openSession(env);
    expect(blocked.status).toBe(429);
    expect(await blocked.json()).toEqual({ error: "rate_limited", scope: "burst" });
    expect(blocked.headers.get("Retry-After")).toBe("60");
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
});
