/** Worker-only settings plus shared Free caps. Do not change caps without a contract revision. */
export {
  DOWNLOAD_JS_COPY_MAX_BYTES,
  DOWNLOAD_MAX_BYTES,
  PHASE_MAX_MS,
  SESSION_TTL_MS,
  UPLOAD_MAX_BYTES,
  UPLOAD_REQUEST_MAX_BYTES,
  WARMUP_DOWNLOAD_BYTES,
} from "../../shared/measurement-caps";

export const DAILY_TESTS_PER_IP = 5;
export const KV_COUNT_TTL_SECONDS = 172_800;

/** Worker var `DAILY_TESTS_PER_IP`. Missing, invalid, or above 5 → contract default 5. */
export function parseDailyTestsPerIp(raw: string | undefined): number {
  if (raw === undefined || raw === "") {
    return DAILY_TESTS_PER_IP;
  }
  if (!/^[1-5]$/.test(raw)) {
    return DAILY_TESTS_PER_IP;
  }
  return Number(raw);
}

export const ALLOWED_ORIGINS = [
  "https://speed.alexjungean.com",
  "https://speed-alexjungean.netlify.app",
  "http://localhost:3000",
] as const;

/** Netlify Deploy Preview / branch deploys for this site only. */
const NETLIFY_PREVIEW_ORIGIN = /^https:\/\/[a-z0-9-]+--speed-alexjungean\.netlify\.app$/;

export function isAllowedOrigin(origin: string): boolean {
  if ((ALLOWED_ORIGINS as readonly string[]).includes(origin)) {
    return true;
  }
  return NETLIFY_PREVIEW_ORIGIN.test(origin);
}

export const CORS_METHODS = "GET, POST, OPTIONS";
export const CORS_HEADERS = "Authorization, Content-Type, X-Operator-Key";

/** Header carrying the operator access key on POST /session. */
export const OPERATOR_KEY_HEADER = "X-Operator-Key";
/** Shortest accepted OPERATOR_KEY secret. Shorter values fail closed. */
export const OPERATOR_KEY_MIN_LENGTH = 24;
