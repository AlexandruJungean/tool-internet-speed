export interface RateLimiter {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

export interface KvStore {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

export interface AssetFetcher {
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
}

export interface Env {
  RL: KvStore;
  RATE_LIMIT_SALT: string;
  SESSION_HMAC_KEY: string;
  /** Wrangler secret. When set, POST /session requires a matching X-Operator-Key. Unset = fail closed. */
  OPERATOR_KEY?: string;
  DAILY_TESTS_PER_IP?: string;
  SESSION_RL: RateLimiter;
  ASSETS: AssetFetcher;
}

export type WorkerRequest = Request & {
  cf?: { colo?: string };
};

export type RateLimitScope = "daily" | "burst";
