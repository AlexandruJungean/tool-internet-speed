export interface RateLimiter {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

export interface KvStore {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

export interface Env {
  RL: KvStore;
  RATE_LIMIT_SALT: string;
  SESSION_HMAC_KEY: string;
  SESSION_RL: RateLimiter;
  DOWN_RL: RateLimiter;
}

export type WorkerRequest = Request & {
  cf?: { colo?: string };
};

export type RateLimitScope = "daily" | "burst";
