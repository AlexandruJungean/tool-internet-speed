/** Mirrors docs/MEASUREMENT-CONTRACT.md §3. Do not change without a revision. */
export const PHASE_MAX_MS = 8_000;
export const DOWNLOAD_MAX_BYTES = 25 * 1024 * 1024;
export const UPLOAD_MAX_BYTES = 5 * 1024 * 1024;
export const UPLOAD_REQUEST_MAX_BYTES = 1 * 1024 * 1024;
export const SESSION_TTL_MS = 45_000;
export const DAILY_TESTS_PER_IP = 5;
export const KV_COUNT_TTL_SECONDS = 172_800;

/** Worker var `DAILY_TESTS_PER_IP`. Invalid or missing → contract default 5. */
export function parseDailyTestsPerIp(raw: string | undefined): number {
  if (raw === undefined || raw === "") {
    return DAILY_TESTS_PER_IP;
  }
  if (!/^[1-9]\d{0,3}$/.test(raw)) {
    return DAILY_TESTS_PER_IP;
  }
  return Number(raw);
}

export const ALLOWED_ORIGINS = [
  "https://speed.alexjungean.com",
  "http://localhost:3000",
] as const;

export const CORS_METHODS = "GET, POST, OPTIONS";
export const CORS_HEADERS = "Authorization, Content-Type";
