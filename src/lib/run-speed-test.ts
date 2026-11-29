import {
  CLIENT_PHASE_TIMEOUT_MS,
  DOWNLOAD_MAX_BYTES,
  DOWNLOAD_WARMUP_LAPS,
  WARMUP_DOWNLOAD_BYTES,
  PHASE_MAX_MS,
  PING_SAMPLES,
  UPLOAD_MAX_BYTES,
  UPLOAD_REQUEST_MAX_BYTES,
  WARMUP_UPLOAD_BYTES,
  type SessionResponse,
} from "@/lib/contract";
import { displayLatencyMs, jitterMs } from "@/lib/latency";
import { fillIncompressible } from "@/lib/incompressible";
import { errorFromResponse, MeasurementError, type SpeedTestPartial } from "@/lib/measurement-error";
import { throughputMbps } from "@/lib/throughput";

export type SpeedProgressPhase = "session" | "warmup" | "download" | "upload" | "latency";

export type SpeedProgress = {
  phase: SpeedProgressPhase;
  bytes: number;
  mbps: number | null;
  testsRemainingToday?: number;
};

export type ResourceTimingSample = {
  requestStart: number;
  responseStart: number;
};

export type SpeedTestHooks = {
  fetch?: typeof fetch;
  now?: () => number;
  signal?: AbortSignal;
  onProgress?: (progress: SpeedProgress) => void;
  resourceTiming?: (url: string) => ResourceTimingSample | null;
  /** Operator access key. The measurement host is internal-only. */
  operatorKey?: string;
};

export type SpeedTestResult = {
  downloadMbps: number;
  uploadMbps: number | null;
  bytes: number;
  uploadBytes: number;
  elapsedSeconds: number;
  uploadElapsedSeconds: number;
  latencyMs: number | null;
  jitterMs: number | null;
  colo: string;
  regionLabel: string;
  testsRemainingToday: number;
};

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

function mergeSignals(...signals: Array<AbortSignal | undefined>): AbortSignal | undefined {
  const live = signals.filter((signal): signal is AbortSignal => Boolean(signal));
  if (live.length === 0) {
    return undefined;
  }
  if (live.length === 1) {
    return live[0];
  }
  if (typeof AbortSignal.any === "function") {
    return AbortSignal.any(live);
  }
  const controller = new AbortController();
  for (const signal of live) {
    if (signal.aborted) {
      controller.abort();
      return controller.signal;
    }
    signal.addEventListener("abort", () => controller.abort(), { once: true });
  }
  return controller.signal;
}

function attachPartial(error: unknown, partial: SpeedTestPartial): unknown {
  if (isAbortError(error)) {
    return error;
  }
  if (error instanceof MeasurementError) {
    return error.withPartial(partial);
  }
  return error;
}

function measurementUrl(baseUrl: string, path: string, query?: Record<string, string>): string {
  const url = new URL(path, `${baseUrl.replace(/\/$/, "")}/`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      url.searchParams.set(key, value);
    }
  }
  return url.toString();
}

function defaultResourceTiming(url: string): ResourceTimingSample | null {
  if (typeof performance === "undefined" || typeof performance.getEntriesByName !== "function") {
    return null;
  }
  const entries = performance.getEntriesByName(url);
  for (let i = entries.length - 1; i >= 0; i -= 1) {
    const entry = entries[i];
    if (!entry || entry.entryType !== "resource") {
      continue;
    }
    const timing = entry as PerformanceResourceTiming;
    if (timing.responseStart > 0 && timing.requestStart >= 0) {
      return { requestStart: timing.requestStart, responseStart: timing.responseStart };
    }
  }
  return null;
}

function pingRttMs(
  url: string,
  wallMs: number,
  resourceTiming?: (url: string) => ResourceTimingSample | null,
): number | null {
  const timing = resourceTiming?.(url) ?? defaultResourceTiming(url);
  const rtt =
    timing && timing.responseStart > 0 && timing.requestStart >= 0
      ? timing.responseStart - timing.requestStart
      : wallMs;
  if (!Number.isFinite(rtt) || rtt < 0) {
    return null;
  }
  return rtt;
}

async function readDownloadStream(
  response: Response,
  options: {
    now: () => number;
    phaseMaxMs: number | null;
    clientTimeoutMs: number;
    maxBytes?: number | null;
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
        throw new MeasurementError("timeout", "The test timed out. Check your connection and try Start again.");
      }

      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      if (!value) {
        continue;
      }
      const arrived = options.now();
      if (tFirst === null) {
        tFirst = arrived;
      }
      const room = options.maxBytes != null ? options.maxBytes - bytes : value.byteLength;
      const chunk = value.byteLength > room ? value.subarray(0, room) : value;
      bytes += chunk.byteLength;
      const elapsedSeconds = (arrived - tFirst) / 1000;
      options.onChunk?.(bytes, elapsedSeconds);
      if (options.maxBytes != null && bytes >= options.maxBytes) {
        break;
      }
      if (options.phaseMaxMs !== null && arrived - tFirst >= options.phaseMaxMs) {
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
    throw new MeasurementError("timeout", "The test timed out. Check your connection and try Start again.");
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

async function runOnce(baseUrl: string, hooks: SpeedTestHooks): Promise<SpeedTestResult> {
  const fetchFn = hooks.fetch ?? fetch;
  const now = hooks.now ?? (() => performance.now());
  hooks.onProgress?.({ phase: "session", bytes: 0, mbps: null });

  let sessionResponse: Response;
  try {
    sessionResponse = await fetchFn(measurementUrl(baseUrl, "/session"), {
      method: "POST",
      headers: {
        Accept: "application/json",
        ...(hooks.operatorKey?.trim() ? { "X-Operator-Key": hooks.operatorKey.trim() } : {}),
      },
      signal: hooks.signal,
    });
  } catch (error) {
    if (error instanceof MeasurementError || (error instanceof DOMException && error.name === "AbortError")) {
      throw error;
    }
    throw new MeasurementError("blocked", "The measurement host is blocked. Try again later.");
  }

  const session = await parseSession(sessionResponse);
  const remaining = session.limits.testsRemainingToday;
  const downloadBytes = Math.min(session.limits.downloadMaxBytes || DOWNLOAD_MAX_BYTES, DOWNLOAD_MAX_BYTES);
  const auth = { Authorization: `Bearer ${session.token}` };

  const phaseMaxMs = session.limits.phaseMaxMs || PHASE_MAX_MS;

  async function fetchDown(bytes: number): Promise<Response> {
    let response: Response;
    try {
      response = await fetchFn(measurementUrl(baseUrl, "/down", { bytes: String(bytes) }), {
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
    if (!response.ok) {
      throw await errorFromResponse(response);
    }
    return response;
  }

  async function discardDown(bytes: number, stopAfterBytes?: number): Promise<void> {
    const response = await fetchDown(bytes);
    await readDownloadStream(response, {
      now,
      phaseMaxMs,
      clientTimeoutMs: CLIENT_PHASE_TIMEOUT_MS,
      signal: hooks.signal,
      maxBytes: stopAfterBytes,
    });
  }

  hooks.onProgress?.({ phase: "warmup", bytes: 0, mbps: null, testsRemainingToday: remaining });
  // Full-file request so the Worker does not Range-slice. Assets answer Range
  // with 200 and no Content-Length; slicing 3 MiB in the isolate blows Free CPU.
  await discardDown(DOWNLOAD_MAX_BYTES, WARMUP_DOWNLOAD_BYTES);
  for (let lap = 0; lap < DOWNLOAD_WARMUP_LAPS; lap += 1) {
    await discardDown(downloadBytes);
  }

  hooks.onProgress?.({ phase: "download", bytes: 0, mbps: null });
  const downResponse = await fetchDown(downloadBytes);

  const sample = await readDownloadStream(downResponse, {
    now,
    phaseMaxMs,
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
      hooks.onProgress?.({ phase: "download", bytes, mbps, testsRemainingToday: remaining });
    },
  });

  // performance.now() can report 0 ms for a tiny fixture body. 1 ms is the
  // clock quantum we accept rather than throwing a generic Error.
  const elapsedMs = sample.tEnd - sample.tFirst;
  const elapsedSeconds = (elapsedMs > 0 ? elapsedMs : 1) / 1000;

  const downloadMbps = throughputMbps(sample.bytes, elapsedSeconds);
  const downloadPartial: SpeedTestPartial = {
    downloadMbps,
    bytes: sample.bytes,
    elapsedSeconds,
    colo: session.colo,
    regionLabel: session.regionLabel,
    testsRemainingToday: session.limits.testsRemainingToday,
  };

  hooks.onProgress?.({ phase: "upload", bytes: 0, mbps: null });
  const uploadMax = Math.min(session.limits.uploadMaxBytes || UPLOAD_MAX_BYTES, UPLOAD_MAX_BYTES);
  const requestMax = Math.min(
    session.limits.uploadRequestMaxBytes || UPLOAD_REQUEST_MAX_BYTES,
    UPLOAD_REQUEST_MAX_BYTES,
  );
  const scratch = new Uint8Array(requestMax);

  async function postUp(
    bytes: number,
    extra?: AbortSignal,
  ): Promise<{ t0: number; tEnd: number } | "aborted"> {
    fillIncompressible(scratch.subarray(0, bytes));
    const t0 = now();
    let response: Response;
    try {
      response = await fetchFn(measurementUrl(baseUrl, "/up"), {
        method: "POST",
        headers: {
          ...auth,
          "Content-Type": "application/octet-stream",
        },
        body: scratch.subarray(0, bytes),
        signal: mergeSignals(hooks.signal, extra),
        cache: "no-store",
      });
    } catch (error) {
      if (isAbortError(error)) {
        if (hooks.signal?.aborted) {
          throw error;
        }
        if (extra?.aborted) {
          return "aborted";
        }
        throw error;
      }
      if (error instanceof MeasurementError) {
        throw error;
      }
      throw new MeasurementError("blocked", "The measurement host is blocked. Try again later.");
    }
    const tEnd = now();
    if (!response.ok) {
      throw await errorFromResponse(response);
    }
    return { t0, tEnd };
  }

  let uploadBytes = 0;
  let uploadPhaseStarted: number | null = null;
  let uploadTransferMs = 0;
  let uploadElapsedSeconds = 0;
  let uploadMbps: number | null = null;

  try {
    const uploadStarted = now();
    await postUp(Math.min(WARMUP_UPLOAD_BYTES, requestMax));

    const uploadPhaseMax = phaseMaxMs;

    while (uploadBytes < uploadMax) {
      if (now() - uploadStarted > CLIENT_PHASE_TIMEOUT_MS) {
        throw new MeasurementError("timeout", "The test timed out. Check your connection and try Start again.");
      }
      if (uploadPhaseStarted !== null && now() - uploadPhaseStarted >= uploadPhaseMax) {
        break;
      }
      const remainingMs =
        uploadPhaseStarted === null ? uploadPhaseMax : uploadPhaseMax - (now() - uploadPhaseStarted);
      if (remainingMs <= 0) {
        break;
      }
      const chunk = Math.min(requestMax, uploadMax - uploadBytes);
      const phaseAbort = new AbortController();
      const timer = setTimeout(() => phaseAbort.abort(), remainingMs);
      let posted: { t0: number; tEnd: number } | "aborted";
      try {
        posted = await postUp(chunk, phaseAbort.signal);
      } finally {
        clearTimeout(timer);
      }
      if (posted === "aborted") {
        break;
      }
      if (uploadPhaseStarted === null) {
        uploadPhaseStarted = posted.t0;
      }
      const postedMs = posted.tEnd - posted.t0;
      uploadTransferMs += postedMs > 0 ? postedMs : 1;
      uploadBytes += chunk;
      const uploadElapsed = uploadTransferMs / 1000;
      let mbps: number | null = null;
      if (uploadElapsed >= 0.05 && uploadBytes > 0) {
        try {
          mbps = throughputMbps(uploadBytes, uploadElapsed);
        } catch {
          mbps = null;
        }
      }
      hooks.onProgress?.({ phase: "upload", bytes: uploadBytes, mbps, testsRemainingToday: remaining });
    }

    if (uploadPhaseStarted === null || uploadTransferMs <= 0 || uploadBytes <= 0) {
      throw new MeasurementError("timeout", "The test timed out. Check your connection and try Start again.");
    }
    uploadElapsedSeconds = uploadTransferMs / 1000;
    uploadMbps = throughputMbps(uploadBytes, uploadElapsedSeconds);
  } catch (error) {
    throw attachPartial(error, downloadPartial);
  }

  const uploadPartial: SpeedTestPartial = {
    ...downloadPartial,
    uploadMbps,
    uploadBytes,
    uploadElapsedSeconds,
  };

  hooks.onProgress?.({ phase: "latency", bytes: 0, mbps: null, testsRemainingToday: remaining });
  const pingStarted = now();
  const pingSamples: number[] = [];
  try {
    for (let i = 0; i < PING_SAMPLES; i += 1) {
      if (now() - pingStarted > CLIENT_PHASE_TIMEOUT_MS) {
        throw new MeasurementError("timeout", "The test timed out. Check your connection and try Start again.");
      }
      const pingUrl = measurementUrl(baseUrl, "/ping", { n: String(i) });
      const t0 = now();
      let pingResponse: Response;
      try {
        pingResponse = await fetchFn(pingUrl, {
          headers: auth,
          signal: hooks.signal,
          cache: "no-store",
        });
      } catch (error) {
        if (error instanceof MeasurementError || isAbortError(error)) {
          throw error;
        }
        throw new MeasurementError("blocked", "The measurement host is blocked. Try again later.");
      }
      const t1 = now();
      if (!pingResponse.ok) {
        throw await errorFromResponse(pingResponse);
      }
      try {
        await pingResponse.arrayBuffer();
      } catch {
        // 204 bodies may already be empty.
      }
      const rtt = pingRttMs(pingUrl, t1 - t0, hooks.resourceTiming);
      if (rtt !== null) {
        pingSamples.push(rtt);
      }
    }
  } catch (error) {
    throw attachPartial(error, uploadPartial);
  }

  const scored = pingSamples.slice(1);
  if (scored.length === 0) {
    throw new MeasurementError(
      "timeout",
      "The test timed out. Check your connection and try Start again.",
      undefined,
      uploadPartial,
    );
  }

  return {
    downloadMbps,
    uploadMbps,
    bytes: sample.bytes,
    uploadBytes,
    elapsedSeconds,
    uploadElapsedSeconds,
    latencyMs: displayLatencyMs(scored),
    jitterMs: jitterMs(scored),
    colo: session.colo,
    regionLabel: session.regionLabel,
    testsRemainingToday: session.limits.testsRemainingToday,
  };
}

export async function runSpeedTest(baseUrl: string, hooks: SpeedTestHooks = {}): Promise<SpeedTestResult> {
  return runOnce(baseUrl, hooks);
}
