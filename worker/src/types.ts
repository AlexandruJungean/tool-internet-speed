export interface RateLimiter {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

export type KvListResult = {
  keys: { name: string }[];
  list_complete: boolean;
  cursor?: string;
};

export interface KvStore {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  delete(key: string): Promise<void>;
  list(options: { prefix: string; cursor?: string; limit?: number }): Promise<KvListResult>;
}

export interface AssetFetcher {
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
}

export interface Env {
  RL: KvStore;
  RATE_LIMIT_SALT: string;
  SESSION_HMAC_KEY: string;
  DAILY_TESTS_PER_IP?: string;
  SESSION_RL: RateLimiter;
  DOWN_RL: RateLimiter;
  UP_RL: RateLimiter;
  PING_RL: RateLimiter;
  ASSETS: AssetFetcher;
}

export type WorkerRequest = Request & {
  cf?: { colo?: string };
};

export type RateLimitScope = "daily" | "burst";
