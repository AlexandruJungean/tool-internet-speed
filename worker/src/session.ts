import {
  DOWNLOAD_MAX_BYTES,
  PHASE_MAX_MS,
  SESSION_TTL_MS,
  UPLOAD_MAX_BYTES,
  UPLOAD_REQUEST_MAX_BYTES,
} from "./constants";
import { hmacBytes, randomNonce, timingSafeEqual, utf8ToBase64Url, bytesToBase64Url, base64UrlToBytes } from "./crypto";
import type { WorkerRequest } from "./types";

export type SessionClaims = {
  exp: number;
  nonce: string;
  colo: string;
  ipHash: string;
};

export function clientIp(request: Request): string | null {
  const ip = request.headers.get("CF-Connecting-IP")?.trim();
  return ip || null;
}

export function requestColo(request: WorkerRequest): string {
  const colo = request.cf?.colo?.trim();
  return colo || "";
}

export function regionLabel(colo: string): string {
  return colo ? `Cloudflare edge ${colo}` : "this Cloudflare edge";
}

export async function signSession(secret: string, claims: SessionClaims): Promise<string> {
  const payload = utf8ToBase64Url(`${claims.exp}.${claims.nonce}.${claims.colo}.${claims.ipHash}`);
  const signature = bytesToBase64Url(await hmacBytes(secret, payload));
  return `${payload}.${signature}`;
}

export async function verifySession(
  secret: string,
  token: string,
  ipHash: string,
  nowMs = Date.now(),
): Promise<SessionClaims | null> {
  const parts = token.split(".");
  if (parts.length !== 2) {
    return null;
  }
  const [payload, signature] = parts;
  if (!payload || !signature) {
    return null;
  }

  let expected: string;
  try {
    expected = bytesToBase64Url(await hmacBytes(secret, payload));
  } catch {
    return null;
  }
  if (!timingSafeEqual(signature, expected)) {
    return null;
  }

  let decoded: string;
  try {
    decoded = new TextDecoder().decode(base64UrlToBytes(payload));
  } catch {
    return null;
  }

  const [expRaw, nonce, colo, tokenHash] = decoded.split(".");
  const exp = Number(expRaw);
  if (!expRaw || !nonce || tokenHash === undefined || !Number.isFinite(exp)) {
    return null;
  }
  if (exp * 1000 <= nowMs) {
    return null;
  }
  if (tokenHash !== ipHash) {
    return null;
  }

  return { exp, nonce, colo: colo ?? "", ipHash: tokenHash };
}

export async function issueSessionToken(
  secret: string,
  ipHash: string,
  colo: string,
  nowMs = Date.now(),
): Promise<{ token: string; expiresAt: number }> {
  const expiresAt = Math.floor((nowMs + SESSION_TTL_MS) / 1000);
  const token = await signSession(secret, {
    exp: expiresAt,
    nonce: randomNonce(),
    colo,
    ipHash,
  });
  return { token, expiresAt };
}

export function bearerToken(request: Request): string | null {
  const header = request.headers.get("Authorization");
  if (!header?.startsWith("Bearer ")) {
    return null;
  }
  const token = header.slice("Bearer ".length).trim();
  return token || null;
}

export function sessionBody(input: {
  token: string;
  expiresAt: number;
  colo: string;
  testsRemainingToday: number;
}) {
  return {
    token: input.token,
    expiresAt: input.expiresAt,
    colo: input.colo,
    regionLabel: regionLabel(input.colo),
    limits: {
      downloadMaxBytes: DOWNLOAD_MAX_BYTES,
      uploadMaxBytes: UPLOAD_MAX_BYTES,
      uploadRequestMaxBytes: UPLOAD_REQUEST_MAX_BYTES,
      phaseMaxMs: PHASE_MAX_MS,
      testsRemainingToday: input.testsRemainingToday,
    },
  };
}
