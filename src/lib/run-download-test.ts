import {
  CLIENT_PHASE_TIMEOUT_MS,
  DOWNLOAD_MAX_BYTES,
  PHASE_MAX_MS,
  WARMUP_DOWNLOAD_BYTES,
  type SessionResponse,
} from "@/lib/contract";
import { errorFromResponse, MeasurementError } from "@/lib/measurement-error";
import { throughputMbps } from "@/lib/throughput";

export type DownloadProgressPhase = "session" | "warmup" | "download";

export type DownloadProgress = {
  phase: DownloadProgressPhase;
  bytes: number;
  mbps: number | null;
};

export type DownloadTestHooks = {
  fetch?: typeof fetch;
  now?: () => number;
  signal?: AbortSignal;
  onProgress?: (progress: DownloadProgress) => void;
};

export type DownloadTestResult = {
  downloadMbps: number;
  bytes: number;
  elapsedSeconds: number;
  colo: string;
  regionLabel: string;
  testsRemainingToday: number;
};

function measurementUrl(baseUrl: string, path: string, query?: Record<string, string>): string {
  const url = new URL(path, `${baseUrl.replace(/\/$/, "")}/`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      url.searchParams.set(key, value);
    }
  }
  return url.toString();
}

async function readDownloadStream(
  response: Response,
  options: {
    now: () => number;
    phaseMaxMs: number | null;
    clientTimeoutMs: number;
    signal?: AbortSignal;
    onChunk?: (bytes: number, elapsedSeconds: number) => void;
  },
): Promise<{ bytes: number; tFirst: number; tEnd: number }> {
  const reader = response.body?.getReader();
  if (!reader) {
    throw new MeasurementError("blocked", "The measurement host is blocked. Try again later.");
  }

  const started = options.now();
  let bytes = 0;
  let tFirst: number | null = null;

  try {
    while (true) {
      if (options.signal?.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }
      const current = options.now();
      if (current - started > options.clientTimeoutMs) {
        throw new MeasurementError("timeout", "The download timed out. Check your connection and try Start again.");
      }

      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      if (!value) {
        continue;
      }
      if (tFirst === null) {
        tFirst = current;
      }
      bytes += value.byteLength;
      const elapsedSeconds = (current - tFirst) / 1000;
      options.onChunk?.(bytes, elapsedSeconds);
      if (options.phaseMaxMs !== null && current - tFirst >= options.phaseMaxMs) {
        break;
      }
    }
  } finally {
    try {
      await reader.cancel();
    } catch {
      // The stream may already be closed.
    }
  }

  const tEnd = options.now();
  if (tFirst === null || bytes <= 0) {
    throw new MeasurementError("timeout", "The download timed out. Check your connection and try Start again.");
  }
  return { bytes, tFirst, tEnd };
}

async function parseSession(response: Response): Promise<SessionResponse> {
  if (!response.ok) {
    throw await errorFromResponse(response);
  }
  const body = (await response.json()) as SessionResponse;
  if (!body.token || !body.regionLabel) {
    throw new MeasurementError("invalid", "The test failed. Try Start again.");
  }
  return body;
}

async function runOnce(baseUrl: string, hooks: DownloadTestHooks): Promise<DownloadTestResult> {
  const fetchFn = hooks.fetch ?? fetch;
  const now = hooks.now ?? (() => performance.now());
  hooks.onProgress?.({ phase: "session", bytes: 0, mbps: null });

  let sessionResponse: Response;
  try {
    sessionResponse = await fetchFn(measurementUrl(baseUrl, "/session"), {
      method: "POST",
      headers: { Accept: "application/json" },
      signal: hooks.signal,
    });
  } catch (error) {
    if (error instanceof MeasurementError || (error instanceof DOMException && error.name === "AbortError")) {
      throw error;
    }
    throw new MeasurementError("blocked", "The measurement host is blocked. Try again later.");
  }

  const session = await parseSession(sessionResponse);
  const downloadBytes = Math.min(session.limits.downloadMaxBytes || DOWNLOAD_MAX_BYTES, DOWNLOAD_MAX_BYTES);
  const auth = { Authorization: `Bearer ${session.token}` };

  hooks.onProgress?.({ phase: "warmup", bytes: 0, mbps: null });
  let warmupResponse: Response;
  try {
    warmupResponse = await fetchFn(measurementUrl(baseUrl, "/down", { bytes: String(WARMUP_DOWNLOAD_BYTES) }), {
      headers: auth,
      signal: hooks.signal,
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof MeasurementError || (error instanceof DOMException && error.name === "AbortError")) {
      throw error;
    }
    throw new MeasurementError("blocked", "The measurement host is blocked. Try again later.");
  }
  if (!warmupResponse.ok) {
    throw await errorFromResponse(warmupResponse);
  }
  await readDownloadStream(warmupResponse, {
    now,
    phaseMaxMs: null,
    clientTimeoutMs: CLIENT_PHASE_TIMEOUT_MS,
    signal: hooks.signal,
  });

  hooks.onProgress?.({ phase: "download", bytes: 0, mbps: null });
  let downResponse: Response;
  try {
    downResponse = await fetchFn(measurementUrl(baseUrl, "/down", { bytes: String(downloadBytes) }), {
      headers: auth,
      signal: hooks.signal,
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof MeasurementError || (error instanceof DOMException && error.name === "AbortError")) {
      throw error;
    }
    throw new MeasurementError("blocked", "The measurement host is blocked. Try again later.");
  }
  if (!downResponse.ok) {
    throw await errorFromResponse(downResponse);
  }

  const sample = await readDownloadStream(downResponse, {
    now,
    phaseMaxMs: session.limits.phaseMaxMs || PHASE_MAX_MS,
    clientTimeoutMs: CLIENT_PHASE_TIMEOUT_MS,
    signal: hooks.signal,
    onChunk(bytes, elapsedSeconds) {
      let mbps: number | null = null;
      if (elapsedSeconds >= 0.05 && bytes > 0) {
        try {
          mbps = throughputMbps(bytes, elapsedSeconds);
        } catch {
          mbps = null;
        }
      }
      hooks.onProgress?.({ phase: "download", bytes, mbps });
    },
  });

  const elapsedSeconds = (sample.tEnd - sample.tFirst) / 1000;
  return {
    downloadMbps: throughputMbps(sample.bytes, elapsedSeconds),
    bytes: sample.bytes,
    elapsedSeconds,
    colo: session.colo,
    regionLabel: session.regionLabel,
    testsRemainingToday: session.limits.testsRemainingToday,
  };
}

export async function runDownloadOnly(baseUrl: string, hooks: DownloadTestHooks = {}): Promise<DownloadTestResult> {
  try {
    return await runOnce(baseUrl, hooks);
  } catch (error) {
    if (error instanceof MeasurementError && error.kind === "expired") {
      return await runOnce(baseUrl, hooks);
    }
    throw error;
  }
}
