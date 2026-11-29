import { hasOperatorKey, requireIdentity, requireSession } from "./auth";
import { allowedOrigin, withCors } from "./cors";
import { downloadFromAsset, parseDownloadBytes, PAYLOAD_ASSET } from "./down";
import { discardUpload } from "./up";
import { allowBurst, consumeDailyTest, privateResponse, rateLimitedResponse, unavailableResponse } from "./rate-limit";
import { issueSessionToken, requestColo, sessionBody } from "./session";
import type { Env, WorkerRequest } from "./types";

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

async function handleSession(request: WorkerRequest, env: Env): Promise<Response> {
  const identity = await requireIdentity(request, env);
  if (identity instanceof Response) {
    return identity;
  }

  try {
    if (!(await allowBurst(env.SESSION_RL, identity.ipHash))) {
      return rateLimitedResponse("burst", 60);
    }
  } catch {
    return unavailableResponse();
  }

  // Internal-only: checked after the burst limiter so key guessing is capped
  // at the burst rate per IP, and before KV so strangers never spend KV writes.
  try {
    if (!(await hasOperatorKey(request, env))) {
      return privateResponse();
    }
  } catch {
    return unavailableResponse();
  }

  // Daily slot is burned here even if /down, /up, or /ping later fails.
  const consumed = await consumeDailyTest(env, identity.ipHash);
  if (!consumed.ok) {
    if (consumed.status === 429) {
      return rateLimitedResponse("daily", consumed.retryAfter ?? 60);
    }
    return unavailableResponse();
  }

  const colo = requestColo(request);
  const issued = await issueSessionToken(env.SESSION_HMAC_KEY, identity.ipHash, colo);
  return json(sessionBody({ ...issued, colo, testsRemainingToday: consumed.remaining }));
}

async function handleDown(request: WorkerRequest, env: Env): Promise<Response> {
  const bytes = parseDownloadBytes(new URL(request.url).searchParams.get("bytes"));
  if (bytes === null) {
    return json({ error: "bad_request" }, 400);
  }

  const authed = await requireSession(request, env);
  if (authed instanceof Response) {
    return authed;
  }

  return downloadFromAsset(env, bytes);
}

async function handleUp(request: WorkerRequest, env: Env): Promise<Response> {
  const authed = await requireSession(request, env);
  if (authed instanceof Response) {
    return authed;
  }

  return discardUpload(request);
}

async function handlePing(request: WorkerRequest, env: Env): Promise<Response> {
  const authed = await requireSession(request, env);
  if (authed instanceof Response) {
    return authed;
  }

  return new Response(null, {
    status: 204,
    headers: { "Cache-Control": "no-store, no-cache" },
  });
}

export async function handleRequest(request: WorkerRequest, env: Env): Promise<Response> {
  const originHeader = request.headers.get("Origin");
  const origin = allowedOrigin(originHeader);
  if (originHeader && !origin) {
    return new Response("Forbidden", { status: 403 });
  }

  if (request.method === "OPTIONS") {
    return withCors(new Response(null, { status: 204 }), origin);
  }

  const path = new URL(request.url).pathname;

  if (path === PAYLOAD_ASSET) {
    return withCors(new Response("Not found", { status: 404 }), origin);
  }

  if (request.method === "GET" && path === "/health") {
    return withCors(new Response(null, { status: 204 }), origin);
  }

  if (request.method === "POST" && path === "/session") {
    return withCors(await handleSession(request, env), origin);
  }

  if (request.method === "GET" && path === "/down") {
    return withCors(await handleDown(request, env), origin);
  }

  if (request.method === "POST" && path === "/up") {
    return withCors(await handleUp(request, env), origin);
  }

  if (request.method === "GET" && path === "/ping") {
    return withCors(await handlePing(request, env), origin);
  }

  return withCors(new Response("Not found", { status: 404 }), origin);
}

const worker = {
  fetch(request: Request, env: Env): Promise<Response> {
    return handleRequest(request, env);
  },
};

export default worker;
