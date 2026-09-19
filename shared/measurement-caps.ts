/** Free-only caps from docs/MEASUREMENT-CONTRACT.md §3. One source for UI + Worker. */
export const PHASE_MAX_MS = 8_000;
export const DOWNLOAD_MAX_BYTES = 25 * 1024 * 1024;
export const UPLOAD_MAX_BYTES = 5 * 1024 * 1024;
export const UPLOAD_REQUEST_MAX_BYTES = 1 * 1024 * 1024;
export const WARMUP_DOWNLOAD_BYTES = 256 * 1024;
export const CLIENT_PHASE_TIMEOUT_MS = 20_000;
/** Must cover warmup + download + upload + ping, each up to CLIENT_PHASE_TIMEOUT_MS. */
export const SESSION_TTL_MS = 4 * CLIENT_PHASE_TIMEOUT_MS + 10_000;
