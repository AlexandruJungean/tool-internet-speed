import type { Env, RateLimiter, WorkerRequest } from "../../worker/src/types";

export class MemoryKv {
  store = new Map<string, string>();
  throwOnGet = false;
  throwOnPut = false;
  throwOnList = false;
  throwOnDelete = false;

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

  async delete(key: string): Promise<void> {
    if (this.throwOnDelete) {
      throw new Error("kv delete failed");
    }
    this.store.delete(key);
  }

  async list(options: { prefix: string; cursor?: string; limit?: number }): Promise<{
    keys: { name: string }[];
    list_complete: boolean;
  }> {
    if (this.throwOnList) {
      throw new Error("kv list failed");
    }
    const names = [...this.store.keys()].filter((name) => name.startsWith(options.prefix)).sort();
    return { keys: names.map((name) => ({ name })), list_complete: true };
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

export class MemoryAssets {
  fail = false;
  honorRange = true;

  async fetch(input: RequestInfo | URL): Promise<Response> {
    if (this.fail) {
      throw new Error("assets fetch failed");
    }
    const request = input instanceof Request ? input : new Request(String(input));
    const range = request.headers.get("Range");
    const match = range ? /^bytes=(\d+)-(\d+)$/.exec(range) : null;
    const start = match ? Number(match[1]) : 0;
    const end = match ? Number(match[2]) : 1023;
    const length = end - start + 1;
    if (this.honorRange && match) {
      return new Response(new Uint8Array(length), {
        status: 206,
        headers: { "Content-Length": String(length) },
      });
    }
    return new Response(new Uint8Array(64), {
      status: 200,
      headers: { "Content-Length": "64" },
    });
  }
}

export function testEnv(overrides?: Partial<{ kv: MemoryKv; sessionLimit: number; downLimit: number; upLimit: number; pingLimit: number; dailyTestsPerIp: string; assets: MemoryAssets }>): Env & {
  kv: MemoryKv;
  sessionRl: MemoryRateLimit;
  downRl: MemoryRateLimit;
  upRl: MemoryRateLimit;
  pingRl: MemoryRateLimit;
  assets: MemoryAssets;
} {
  const kv = overrides?.kv ?? new MemoryKv();
  const sessionRl = new MemoryRateLimit(overrides?.sessionLimit ?? 100);
  const downRl = new MemoryRateLimit(overrides?.downLimit ?? 100);
  const upRl = new MemoryRateLimit(overrides?.upLimit ?? 100);
  const pingRl = new MemoryRateLimit(overrides?.pingLimit ?? 100);
  const assets = overrides?.assets ?? new MemoryAssets();
  return {
    RL: kv,
    RATE_LIMIT_SALT: "test-rate-limit-salt",
    SESSION_HMAC_KEY: "test-session-hmac-key",
    DAILY_TESTS_PER_IP: overrides?.dailyTestsPerIp,
    SESSION_RL: sessionRl,
    DOWN_RL: downRl,
    UP_RL: upRl,
    PING_RL: pingRl,
    ASSETS: assets,
    kv,
    sessionRl,
    downRl,
    upRl,
    pingRl,
    assets,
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
