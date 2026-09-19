import { hashIp } from "./crypto";
import {
  allowBurst,
  rateLimitedResponse,
  unavailableResponse,
  unauthorizedResponse,
} from "./rate-limit";
import { bearerToken, clientIp, verifySession } from "./session";
import type { Env, RateLimiter, WorkerRequest } from "./types";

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
  limiter: RateLimiter,
): Promise<ClientIdentity | Response> {
  const identity = await requireIdentity(request, env);
  if (identity instanceof Response) {
    return identity;
  }

  const token = bearerToken(request);
  if (!token || !(await verifySession(env.SESSION_HMAC_KEY, token, identity.ipHash))) {
    return unauthorizedResponse();
  }

  try {
    if (!(await allowBurst(limiter, identity.ipHash))) {
      return rateLimitedResponse("burst", 60);
    }
  } catch {
    return unavailableResponse();
  }

  return identity;
}
