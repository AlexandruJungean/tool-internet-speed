/** Client view of docs/MEASUREMENT-CONTRACT.md §3. Shared caps live in `shared/measurement-caps.ts`. */
export {
  CLIENT_PHASE_TIMEOUT_MS,
  DOWNLOAD_MAX_BYTES,
  PHASE_MAX_MS,
  SESSION_TTL_MS,
  UPLOAD_MAX_BYTES,
  UPLOAD_REQUEST_MAX_BYTES,
} from "../../shared/measurement-caps";

export const WARMUP_DOWNLOAD_BYTES = 256 * 1024;
export const WARMUP_UPLOAD_BYTES = 64 * 1024;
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
