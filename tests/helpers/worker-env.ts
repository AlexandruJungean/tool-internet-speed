import type { Env, RateLimiter, WorkerRequest } from "../../worker/src/types";

export class MemoryKv {
  store = new Map<string, string>();
  throwOnGet = false;
  throwOnPut = false;

  async get(key: string): Promise<string | null> {
    if (this.throwOnGet) {
      throw new Error("kv get failed");
    }
    return this.store.get(key) ?? null;
  }

  async put(key: string, value: string): Promise<void> {
    if (this.throwOnPut) {
      throw new Error("kv put failed");
    }
    this.store.set(key, value);
  }
}

export class MemoryRateLimit implements RateLimiter {
  counts = new Map<string, number>();
  throwOnLimit = false;

  constructor(private readonly max: number) {}

  async limit({ key }: { key: string }): Promise<{ success: boolean }> {
    if (this.throwOnLimit) {
      throw new Error("rate limit failed");
    }
    const next = (this.counts.get(key) ?? 0) + 1;
    this.counts.set(key, next);
    return { success: next <= this.max };
  }
}

export function testEnv(overrides?: Partial<{ kv: MemoryKv; sessionLimit: number; downLimit: number }>): Env & {
  kv: MemoryKv;
  sessionRl: MemoryRateLimit;
  downRl: MemoryRateLimit;
} {
  const kv = overrides?.kv ?? new MemoryKv();
  const sessionRl = new MemoryRateLimit(overrides?.sessionLimit ?? 100);
  const downRl = new MemoryRateLimit(overrides?.downLimit ?? 100);
  return {
    RL: kv,
    RATE_LIMIT_SALT: "test-rate-limit-salt",
    SESSION_HMAC_KEY: "test-session-hmac-key",
    SESSION_RL: sessionRl,
    DOWN_RL: downRl,
    kv,
    sessionRl,
    downRl,
  };
}

export function workerRequest(
  url: string,
  init: RequestInit & { ip?: string; colo?: string; origin?: string | null } = {},
): WorkerRequest {
  const headers = new Headers(init.headers);
  if (init.ip) {
    headers.set("CF-Connecting-IP", init.ip);
  }
  if (init.origin) {
    headers.set("Origin", init.origin);
  }
  const request = new Request(url, { ...init, headers }) as WorkerRequest;
  if (init.colo !== undefined) {
    request.cf = { colo: init.colo };
  } else {
    request.cf = { colo: "IAD" };
  }
  return request;
}
