import { describe, expect, it } from "vitest";
import {
  DOWNLOAD_MAX_BYTES,
  PHASE_MAX_MS,
  UPLOAD_MAX_BYTES,
  UPLOAD_REQUEST_MAX_BYTES,
} from "@/lib/contract";
import {
  DOWNLOAD_MAX_BYTES as workerDownloadMax,
  PHASE_MAX_MS as workerPhaseMax,
  UPLOAD_MAX_BYTES as workerUploadMax,
  UPLOAD_REQUEST_MAX_BYTES as workerUploadRequestMax,
} from "../../worker/src/constants";

describe("shared measurement caps", () => {
  it("keeps the Next client and Worker on the same Free-only numbers", () => {
    expect(PHASE_MAX_MS).toBe(workerPhaseMax);
    expect(DOWNLOAD_MAX_BYTES).toBe(workerDownloadMax);
    expect(UPLOAD_MAX_BYTES).toBe(workerUploadMax);
    expect(UPLOAD_REQUEST_MAX_BYTES).toBe(workerUploadRequestMax);
    expect(DOWNLOAD_MAX_BYTES).toBe(25 * 1024 * 1024);
    expect(UPLOAD_REQUEST_MAX_BYTES).toBe(1 * 1024 * 1024);
  });
});
