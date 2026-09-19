import { describe, expect, it } from "vitest";
import { handleRequest } from "../../worker/src/index";
import { testEnv, workerRequest } from "../helpers/worker-env";

const origin = "https://speed.alexjungean.com";

async function token(env: ReturnType<typeof testEnv>, ip = "203.0.113.40") {
  const response = await handleRequest(
    workerRequest("https://speed-measure.example/session", {
      method: "POST",
      origin,
      ip,
      colo: "OTP",
    }),
    env,
  );
  const body = (await response.json()) as { token: string };
  return body.token;
}

describe("Worker /ping", () => {
  it("requires a bearer session", async () => {
    const env = testEnv();
    const response = await handleRequest(
      workerRequest("https://speed-measure.example/ping", {
        method: "GET",
        origin,
        ip: "203.0.113.40",
      }),
      env,
    );
    expect(response.status).toBe(401);
    expect(env.kv.store.size).toBe(0);
  });

  it("returns 204 with an empty body and does not write KV again", async () => {
    const env = testEnv();
    const auth = await token(env);
    expect(env.kv.store.size).toBe(1);
    const before = [...env.kv.store.values()];

    const response = await handleRequest(
      workerRequest("https://speed-measure.example/ping?n=0", {
        method: "GET",
        origin,
        ip: "203.0.113.40",
        headers: { Authorization: `Bearer ${auth}` },
      }),
      env,
    );
    expect(response.status).toBe(204);
    expect((await response.arrayBuffer()).byteLength).toBe(0);
    expect(response.headers.get("Cache-Control")).toMatch(/no-store/);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe(origin);
    expect(response.headers.get("Timing-Allow-Origin")).toBe(origin);
    expect([...env.kv.store.values()]).toEqual(before);
  });

  it("rate-limits /ping bursts after a valid session", async () => {
    const env = testEnv({ pingLimit: 30 });
    const auth = await token(env);
    for (let i = 0; i < 30; i += 1) {
      const response = await handleRequest(
        workerRequest("https://speed-measure.example/ping", {
          method: "GET",
          origin,
          ip: "203.0.113.40",
          headers: { Authorization: `Bearer ${auth}` },
        }),
        env,
      );
      expect(response.status).toBe(204);
    }
    const blocked = await handleRequest(
      workerRequest("https://speed-measure.example/ping", {
        method: "GET",
        origin,
        ip: "203.0.113.40",
        headers: { Authorization: `Bearer ${auth}` },
      }),
      env,
    );
    expect(blocked.status).toBe(429);
    expect(await blocked.json()).toEqual({ error: "rate_limited", scope: "burst" });
  });
});
