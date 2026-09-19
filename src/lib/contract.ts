/** Client-side copy of docs/MEASUREMENT-CONTRACT.md §3. */
export const PHASE_MAX_MS = 8_000;
export const DOWNLOAD_MAX_BYTES = 25 * 1024 * 1024;
export const UPLOAD_MAX_BYTES = 5 * 1024 * 1024;
export const UPLOAD_REQUEST_MAX_BYTES = 1 * 1024 * 1024;
export const WARMUP_DOWNLOAD_BYTES = 256 * 1024;
export const WARMUP_UPLOAD_BYTES = 64 * 1024;
export const CLIENT_PHASE_TIMEOUT_MS = 20_000;
export const SESSION_TTL_MS = 45_000;
export const PING_SAMPLES = 7;

export const DEFAULT_MEASUREMENT_BASE_URL = "https://speed-measure.alexandrujungean.workers.dev";

export type SessionResponse = {
  token: string;
  expiresAt: number;
  colo: string;
  regionLabel: string;
  limits: {
    downloadMaxBytes: number;
    uploadMaxBytes: number;
    uploadRequestMaxBytes?: number;
    phaseMaxMs: number;
    testsRemainingToday: number;
  };
};
