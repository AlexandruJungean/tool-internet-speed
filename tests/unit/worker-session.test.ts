import { describe, expect, it } from "vitest";
import { SESSION_TTL_MS } from "../../worker/src/constants";
import { hashIp } from "../../worker/src/crypto";
import { handleRequest } from "../../worker/src/index";
import { verifySession } from "../../worker/src/session";
import { TEST_OPERATOR_KEY, testEnv, workerRequest } from "../helpers/worker-env";

const origin = "https://speed.alexjungean.com";

describe("Worker session", () => {
  it("returns a bound token and colo label", async () => {
    const env = testEnv();
    const response = await handleRequest(
      workerRequest("https://speed-measure.example/session", {
        method: "POST",
        origin,
        ip: "198.51.100.20",
        colo: "IAD",
      }),
      env,
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe(origin);
    const body = (await response.json()) as {
      token: string;
      colo: string;
      regionLabel: string;
      expiresAt: number;
      limits: { uploadMaxBytes: number; uploadRequestMaxBytes: number };
    };
    expect(body.colo).toBe("IAD");
    expect(body.regionLabel).toBe("Cloudflare edge IAD");
    expect(body.limits.uploadMaxBytes).toBe(48 * 1024 * 1024);
    expect(body.limits.uploadRequestMaxBytes).toBe(1 * 1024 * 1024);
    expect(body.expiresAt).toBeGreaterThan(Math.floor(Date.now() / 1000));
    const ipHash = await hashIp(env.RATE_LIMIT_SALT, "198.51.100.20");
    const claims = await verifySession(env.SESSION_HMAC_KEY, body.token, ipHash);
    expect(claims?.ipHash).toBe(ipHash);
    expect(claims?.colo).toBe("IAD");
  });

  it("rejects a token from another IP on /down", async () => {
    const env = testEnv();
    const session = await handleRequest(
      workerRequest("https://speed-measure.example/session", {
        method: "POST",
        origin,
        ip: "198.51.100.20",
      }),
      env,
    );
    const { token } = (await session.json()) as { token: string };

    const denied = await handleRequest(
      workerRequest("https://speed-measure.example/down?bytes=64", {
        method: "GET",
        origin,
        ip: "198.51.100.21",
        headers: { Authorization: `Bearer ${token}` },
      }),
      env,
    );
    expect(denied.status).toBe(401);
  });

  it("rejects an expired token", async () => {
    const env = testEnv();
    const ipHash = await hashIp(env.RATE_LIMIT_SALT, "198.51.100.20");
    const issued = await handleRequest(
      workerRequest("https://speed-measure.example/session", {
        method: "POST",
        origin,
        ip: "198.51.100.20",
      }),
      env,
    );
    const { token } = (await issued.json()) as { token: string };
    const expired = await verifySession(
      env.SESSION_HMAC_KEY,
      token,
      ipHash,
      Date.now() + SESSION_TTL_MS + 1_000,
    );
    expect(expired).toBeNull();
    const stillValid = await verifySession(
      env.SESSION_HMAC_KEY,
      token,
      ipHash,
      Date.now() + 46_000,
    );
    expect(stillValid).not.toBeNull();
  });

  it("allows the advertised Netlify default host and preview origins", async () => {
    const env = testEnv();
    for (const origin of [
      "https://speed-alexjungean.netlify.app",
      "https://deploy-preview-8--speed-alexjungean.netlify.app",
    ]) {
      const response = await handleRequest(
        workerRequest("https://speed-measure.example/health", { method: "GET", origin }),
        env,
      );
      expect(response.status).toBe(204);
      expect(response.headers.get("Access-Control-Allow-Origin")).toBe(origin);
      expect(response.headers.get("Timing-Allow-Origin")).toBe(origin);
    }
  });

  it("forbids a disallowed origin and skips CORS on localhost-like aliases", async () => {
    const env = testEnv();
    const forbidden = await handleRequest(
      workerRequest("https://speed-measure.example/session", {
        method: "POST",
        origin: "https://evil.example",
        ip: "198.51.100.20",
      }),
      env,
    );
    expect(forbidden.status).toBe(403);
    expect(env.kv.store.size).toBe(0);

    const lookalike = await handleRequest(
      workerRequest("https://speed-measure.example/session", {
        method: "POST",
        origin: "https://evil-speed-alexjungean.netlify.app",
        ip: "198.51.100.20",
      }),
      env,
    );
    expect(lookalike.status).toBe(403);

    const local = await handleRequest(
      workerRequest("https://speed-measure.example/health", {
        method: "GET",
        origin: "http://localhost:3000",
      }),
      env,
    );
    expect(local.status).toBe(204);
    expect(local.headers.get("Access-Control-Allow-Origin")).toBe("http://localhost:3000");
  });

  describe("internal-only gate", () => {
    const sessionUrl = "https://speed-measure.example/session";

    it("returns 403 private without a key and spends no daily slot", async () => {
      const env = testEnv();
      const response = await handleRequest(
        workerRequest(sessionUrl, { method: "POST", origin, ip: "198.51.100.30", operatorKey: null }),
        env,
      );
      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({ error: "private" });
      expect(response.headers.get("Access-Control-Allow-Origin")).toBe(origin);
      expect(env.kv.store.size).toBe(0);
    });

    it("returns 403 private for a wrong key", async () => {
      const env = testEnv();
      const response = await handleRequest(
        workerRequest(sessionUrl, { method: "POST", origin, ip: "198.51.100.31", operatorKey: `${TEST_OPERATOR_KEY}x` }),
        env,
      );
      expect(response.status).toBe(403);
      expect(env.kv.store.size).toBe(0);
    });

    it("fails closed when OPERATOR_KEY is unset or too short", async () => {
      for (const configured of [undefined, "", "short-key"]) {
        const env = { ...testEnv(), OPERATOR_KEY: configured };
        const response = await handleRequest(
          workerRequest(sessionUrl, { method: "POST", origin, ip: "198.51.100.32", operatorKey: configured ?? "" }),
          env,
        );
        expect(response.status).toBe(403);
      }
    });

    it("caps key guessing with the burst limiter", async () => {
      const env = testEnv({ sessionLimit: 2 });
      const statuses: number[] = [];
      for (let i = 0; i < 3; i += 1) {
        const response = await handleRequest(
          workerRequest(sessionUrl, { method: "POST", origin, ip: "198.51.100.33", operatorKey: `guess-${i}` }),
          env,
        );
        statuses.push(response.status);
      }
      expect(statuses).toEqual([403, 403, 429]);
    });

    it("allows X-Operator-Key in CORS preflight", async () => {
      const response = await handleRequest(workerRequest(sessionUrl, { method: "OPTIONS", origin }), testEnv());
      expect(response.headers.get("Access-Control-Allow-Headers")).toContain("X-Operator-Key");
    });
  });
});
