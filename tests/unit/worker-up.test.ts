import { describe, expect, it } from "vitest";
import { UPLOAD_REQUEST_MAX_BYTES } from "../../worker/src/constants";
import { handleRequest } from "../../worker/src/index";
import { testEnv, workerRequest } from "../helpers/worker-env";

const origin = "https://speed.alexjungean.com";

async function token(env: ReturnType<typeof testEnv>, ip = "203.0.113.60") {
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

describe("Worker /up", () => {
  it("requires a bearer session", async () => {
    const env = testEnv();
    const response = await handleRequest(
      workerRequest("https://speed-measure.example/up", {
        method: "POST",
        origin,
        ip: "203.0.113.60",
        body: new Uint8Array(64),
      }),
      env,
    );
    expect(response.status).toBe(401);
  });

  it("discards a 1 MiB body and returns 204", async () => {
    const env = testEnv();
    const auth = await token(env);
    const response = await handleRequest(
      workerRequest("https://speed-measure.example/up", {
        method: "POST",
        origin,
        ip: "203.0.113.60",
        headers: {
          Authorization: `Bearer ${auth}`,
          "Content-Type": "application/octet-stream",
        },
        body: new Uint8Array(UPLOAD_REQUEST_MAX_BYTES),
      }),
      env,
    );
    expect(response.status).toBe(204);
    expect((await response.arrayBuffer()).byteLength).toBe(0);
    expect(response.headers.get("Cache-Control")).toMatch(/no-store/);
  });

  it("rejects a body larger than UPLOAD_REQUEST_MAX_BYTES", async () => {
    const env = testEnv();
    const auth = await token(env);
    const response = await handleRequest(
      workerRequest("https://speed-measure.example/up", {
        method: "POST",
        origin,
        ip: "203.0.113.60",
        headers: {
          Authorization: `Bearer ${auth}`,
          "Content-Type": "application/octet-stream",
          "Content-Length": String(UPLOAD_REQUEST_MAX_BYTES + 1),
        },
        body: new Uint8Array(UPLOAD_REQUEST_MAX_BYTES + 1),
      }),
      env,
    );
    expect(response.status).toBe(413);
    expect(await response.json()).toEqual({ error: "payload_too_large" });
  });

});
