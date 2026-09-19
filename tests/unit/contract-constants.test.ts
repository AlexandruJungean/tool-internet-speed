import { describe, expect, it } from "vitest";
import {
  CLIENT_PHASE_TIMEOUT_MS,
  DOWNLOAD_JS_COPY_MAX_BYTES,
  DOWNLOAD_MAX_BYTES,
  DOWNLOAD_WARMUP_LAPS,
  PHASE_MAX_MS,
  PING_SAMPLES,
  SESSION_TTL_MS,
  UPLOAD_MAX_BYTES,
  UPLOAD_REQUEST_MAX_BYTES,
  WARMUP_DOWNLOAD_BYTES,
  WARMUP_UPLOAD_BYTES,
} from "@/lib/contract";
import {
  DOWNLOAD_JS_COPY_MAX_BYTES as workerJsCopyMax,
  DOWNLOAD_MAX_BYTES as workerDownloadMax,
  PHASE_MAX_MS as workerPhaseMax,
  SESSION_TTL_MS as workerSessionTtl,
  UPLOAD_MAX_BYTES as workerUploadMax,
  UPLOAD_REQUEST_MAX_BYTES as workerUploadRequestMax,
  WARMUP_DOWNLOAD_BYTES as workerWarmupDownload,
} from "../../worker/src/constants";

describe("shared measurement caps", () => {
  it("keeps the Next client and Worker on the same Free-only numbers", () => {
    expect(PHASE_MAX_MS).toBe(workerPhaseMax);
    expect(DOWNLOAD_MAX_BYTES).toBe(workerDownloadMax);
    expect(UPLOAD_MAX_BYTES).toBe(workerUploadMax);
    expect(UPLOAD_REQUEST_MAX_BYTES).toBe(workerUploadRequestMax);
    expect(SESSION_TTL_MS).toBe(workerSessionTtl);
    expect(WARMUP_DOWNLOAD_BYTES).toBe(workerWarmupDownload);
    expect(DOWNLOAD_JS_COPY_MAX_BYTES).toBe(workerJsCopyMax);
    expect(DOWNLOAD_MAX_BYTES).toBe(25 * 1024 * 1024);
    expect(DOWNLOAD_WARMUP_LAPS).toBe(1);
    expect(WARMUP_DOWNLOAD_BYTES).toBe(3 * 1024 * 1024);
    expect(DOWNLOAD_JS_COPY_MAX_BYTES).toBe(256 * 1024);
    expect(UPLOAD_MAX_BYTES).toBe(48 * 1024 * 1024);
    expect(UPLOAD_REQUEST_MAX_BYTES).toBe(1 * 1024 * 1024);
    expect(WARMUP_UPLOAD_BYTES).toBe(1 * 1024 * 1024);
    expect(PING_SAMPLES).toBe(5);
  });

  it("keeps the session token alive for all four client phase timeouts", () => {
    expect(SESSION_TTL_MS).toBeGreaterThanOrEqual(4 * CLIENT_PHASE_TIMEOUT_MS);
    expect(SESSION_TTL_MS).toBe(90_000);
  });
});
