import { allowedOrigin, withCors } from "./cors";
import { hashIp } from "./crypto";
import { downloadFromAsset, parseDownloadBytes, PAYLOAD_ASSET } from "./down";
import { discardUpload } from "./up";
import {
  allowBurst,
  consumeDailyTest,
  rateLimitedResponse,
  unavailableResponse,
  unauthorizedResponse,
} from "./rate-limit";
import {
  bearerToken,
  clientIp,
  issueSessionToken,
  requestColo,
  sessionBody,
  verifySession,
} from "./session";
import type { Env, WorkerRequest } from "./types";

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function requireSecrets(env: Env): boolean {
  return Boolean(env.RATE_LIMIT_SALT && env.SESSION_HMAC_KEY);
}

async function handleSession(request: WorkerRequest, env: Env): Promise<Response> {
  if (!requireSecrets(env)) {
    return unavailableResponse();
  }

  const ip = clientIp(request);
  if (!ip) {
    return unavailableResponse();
  }

  let ipHash: string;
  try {
    ipHash = await hashIp(env.RATE_LIMIT_SALT, ip);
  } catch {
    return unavailableResponse();
  }

  try {
    if (!(await allowBurst(env.SESSION_RL, ipHash))) {
      return rateLimitedResponse("burst", 60);
    }
  } catch {
    return unavailableResponse();
  }

  const consumed = await consumeDailyTest(env, ipHash);
  if (!consumed.ok) {
    if (consumed.status === 429) {
      return rateLimitedResponse("daily", consumed.retryAfter ?? 60);
    }
    return unavailableResponse();
  }

  const colo = requestColo(request);
  const issued = await issueSessionToken(env.SESSION_HMAC_KEY, ipHash, colo);
  return json(sessionBody({ ...issued, colo, testsRemainingToday: consumed.remaining }));
}

async function handleDown(request: WorkerRequest, env: Env): Promise<Response> {
  if (!requireSecrets(env)) {
    return unavailableResponse();
  }

  const url = new URL(request.url);
  const bytes = parseDownloadBytes(url.searchParams.get("bytes"));
  if (bytes === null) {
    return json({ error: "bad_request" }, 400);
  }

  const ip = clientIp(request);
  if (!ip) {
    return unavailableResponse();
  }

  let ipHash: string;
  try {
    ipHash = await hashIp(env.RATE_LIMIT_SALT, ip);
  } catch {
    return unavailableResponse();
  }

  const token = bearerToken(request);
  if (!token || !(await verifySession(env.SESSION_HMAC_KEY, token, ipHash))) {
    return unauthorizedResponse();
  }

  try {
    if (!(await allowBurst(env.DOWN_RL, ipHash))) {
      return rateLimitedResponse("burst", 60);
    }
  } catch {
    return unavailableResponse();
  }

  return downloadFromAsset(env, bytes);
}

async function handleUp(request: WorkerRequest, env: Env): Promise<Response> {
  if (!requireSecrets(env)) {
    return unavailableResponse();
  }

  const ip = clientIp(request);
  if (!ip) {
    return unavailableResponse();
  }

  let ipHash: string;
  try {
    ipHash = await hashIp(env.RATE_LIMIT_SALT, ip);
  } catch {
    return unavailableResponse();
  }

  const token = bearerToken(request);
  if (!token || !(await verifySession(env.SESSION_HMAC_KEY, token, ipHash))) {
    return unauthorizedResponse();
  }

  try {
    if (!(await allowBurst(env.UP_RL, ipHash))) {
      return rateLimitedResponse("burst", 60);
    }
  } catch {
    return unavailableResponse();
  }

  return discardUpload(request);
}

async function handlePing(request: WorkerRequest, env: Env): Promise<Response> {
  if (!requireSecrets(env)) {
    return unavailableResponse();
  }

  const ip = clientIp(request);
  if (!ip) {
    return unavailableResponse();
  }

  let ipHash: string;
  try {
    ipHash = await hashIp(env.RATE_LIMIT_SALT, ip);
  } catch {
    return unavailableResponse();
  }

  const token = bearerToken(request);
  if (!token || !(await verifySession(env.SESSION_HMAC_KEY, token, ipHash))) {
    return unauthorizedResponse();
  }

  try {
    if (!(await allowBurst(env.PING_RL, ipHash))) {
      return rateLimitedResponse("burst", 60);
    }
  } catch {
    return unavailableResponse();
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
