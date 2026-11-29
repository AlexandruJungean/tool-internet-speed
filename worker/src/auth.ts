import { OPERATOR_KEY_HEADER, OPERATOR_KEY_MIN_LENGTH } from "./constants";
import { hmacHex, hashIp, timingSafeEqual } from "./crypto";
import { unavailableResponse, unauthorizedResponse } from "./rate-limit";
import { bearerToken, clientIp, verifySession } from "./session";
import type { Env, WorkerRequest } from "./types";

export type ClientIdentity = {
  ipHash: string;
};

function hasSecrets(env: Env): boolean {
  return Boolean(env.RATE_LIMIT_SALT && env.SESSION_HMAC_KEY);
}

export async function requireIdentity(
  request: WorkerRequest,
  env: Env,
): Promise<ClientIdentity | Response> {
  if (!hasSecrets(env)) {
    return unavailableResponse();
  }

  const ip = clientIp(request);
  if (!ip) {
    return unavailableResponse();
  }

  try {
    return { ipHash: await hashIp(env.RATE_LIMIT_SALT, ip) };
  } catch {
    return unavailableResponse();
  }
}

export async function requireSession(
  request: WorkerRequest,
  env: Env,
): Promise<ClientIdentity | Response> {
  const identity = await requireIdentity(request, env);
  if (identity instanceof Response) {
    return identity;
  }

  const token = bearerToken(request);
  if (!token || !(await verifySession(env.SESSION_HMAC_KEY, token, identity.ipHash))) {
    return unauthorizedResponse();
  }

  return identity;
}

/**
 * Internal-only gate for POST /session. Fails closed when OPERATOR_KEY is
 * missing or too short, so a deploy without the secret never opens the tool.
 * Both sides are HMAC-ed first so the comparison length does not leak.
 */
export async function hasOperatorKey(request: Request, env: Env): Promise<boolean> {
  const expected = env.OPERATOR_KEY?.trim() ?? "";
  if (expected.length < OPERATOR_KEY_MIN_LENGTH) {
    return false;
  }
  const given = request.headers.get(OPERATOR_KEY_HEADER)?.trim() ?? "";
  if (!given || given.length > 256) {
    return false;
  }
  const [left, right] = await Promise.all([
    hmacHex(env.SESSION_HMAC_KEY, `operator:${expected}`),
    hmacHex(env.SESSION_HMAC_KEY, `operator:${given}`),
  ]);
  return timingSafeEqual(left, right);
}
