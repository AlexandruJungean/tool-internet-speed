import { describe, expect, it } from "vitest";
import { DOWNLOAD_MAX_BYTES, WARMUP_DOWNLOAD_BYTES } from "../../worker/src/constants";
import { handleRequest } from "../../worker/src/index";
import { MemoryAssets, testEnv, workerRequest } from "../helpers/worker-env";

const origin = "https://speed.alexjungean.com";

async function token(env: ReturnType<typeof testEnv>, ip = "203.0.113.8") {
  const response = await handleRequest(
    workerRequest("https://speed-measure.example/session", {
      method: "POST",
      origin,
      ip,
      colo: "ORD",
    }),
    env,
  );
  const body = (await response.json()) as { token: string };
  return body.token;
}

describe("Worker /down", () => {
  it("requires a bearer session", async () => {
    const env = testEnv();
    const response = await handleRequest(
      workerRequest("https://speed-measure.example/down?bytes=64", {
        method: "GET",
        origin,
        ip: "203.0.113.8",
      }),
      env,
    );
    expect(response.status).toBe(401);
  });

  it("streams exactly N octets with no-store headers", async () => {
    const env = testEnv();
    const auth = await token(env);
    const response = await handleRequest(
      workerRequest("https://speed-measure.example/down?bytes=1000", {
        method: "GET",
        origin,
        ip: "203.0.113.8",
        headers: { Authorization: `Bearer ${auth}` },
      }),
      env,
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("application/octet-stream");
    expect(response.headers.get("Cache-Control")).toMatch(/no-store/);
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect((await response.arrayBuffer()).byteLength).toBe(1000);
  });

  it("rejects a bytes query outside 1…DOWNLOAD_MAX_BYTES", async () => {
    const env = testEnv();
    const auth = await token(env);
    for (const bytes of ["0", "abc", "01", String(DOWNLOAD_MAX_BYTES + 1)]) {
      const response = await handleRequest(
        workerRequest(`https://speed-measure.example/down?bytes=${bytes}`, {
          method: "GET",
          origin,
          ip: "203.0.113.8",
          headers: { Authorization: `Bearer ${auth}` },
        }),
        env,
      );
      expect(response.status, bytes).toBe(400);
    }
  });

  it("rate-limits /down bursts after a valid session", async () => {
    const env = testEnv({ downLimit: 4 });
    const auth = await token(env);
    for (let i = 0; i < 4; i += 1) {
      const response = await handleRequest(
        workerRequest("https://speed-measure.example/down?bytes=8", {
          method: "GET",
          origin,
          ip: "203.0.113.8",
          headers: { Authorization: `Bearer ${auth}` },
        }),
        env,
      );
      expect(response.status).toBe(200);
      await response.arrayBuffer();
    }
    const blocked = await handleRequest(
      workerRequest("https://speed-measure.example/down?bytes=8", {
        method: "GET",
        origin,
        ip: "203.0.113.8",
        headers: { Authorization: `Bearer ${auth}` },
      }),
      env,
    );
    expect(blocked.status).toBe(429);
    expect(await blocked.json()).toEqual({ error: "rate_limited", scope: "burst" });
  });

  it("does not JS-copy a large /down when Range is ignored", async () => {
    const assets = new MemoryAssets();
    assets.honorRange = false;
    const env = testEnv({ assets });
    const auth = await token(env);
    const response = await handleRequest(
      workerRequest(`https://speed-measure.example/down?bytes=${DOWNLOAD_MAX_BYTES - 1}`, {
        method: "GET",
        origin,
        ip: "203.0.113.8",
        headers: { Authorization: `Bearer ${auth}` },
      }),
      env,
    );
    expect(response.status).toBe(503);
  });

  it("may JS-copy only a warmup-sized body when Range is ignored", async () => {
    const assets = new MemoryAssets();
    assets.honorRange = false;
    const env = testEnv({ assets });
    const auth = await token(env);
    const response = await handleRequest(
      workerRequest(`https://speed-measure.example/down?bytes=${WARMUP_DOWNLOAD_BYTES}`, {
        method: "GET",
        origin,
        ip: "203.0.113.8",
        headers: { Authorization: `Bearer ${auth}` },
      }),
      env,
    );
    expect(response.status).toBe(200);
    expect((await response.arrayBuffer()).byteLength).toBe(64);
  });

  it("does not expose the static payload path", async () => {
    const env = testEnv();
    const response = await handleRequest(
      workerRequest("https://speed-measure.example/payload.bin", {
        method: "GET",
        origin,
        ip: "203.0.113.8",
      }),
      env,
    );
    expect(response.status).toBe(404);
  });
});
