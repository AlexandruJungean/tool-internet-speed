import {
  CLIENT_PHASE_TIMEOUT_MS,
  DOWNLOAD_MAX_BYTES,
  PHASE_MAX_MS,
  PING_SAMPLES,
  UPLOAD_MAX_BYTES,
  UPLOAD_REQUEST_MAX_BYTES,
  WARMUP_DOWNLOAD_BYTES,
  WARMUP_UPLOAD_BYTES,
  type SessionResponse,
} from "@/lib/contract";
import { displayLatencyMs, jitterMs } from "@/lib/latency";
import { errorFromResponse, MeasurementError } from "@/lib/measurement-error";
import { throughputMbps } from "@/lib/throughput";

export type DownloadProgressPhase = "session" | "warmup" | "download" | "upload" | "latency";

export type DownloadProgress = {
  phase: DownloadProgressPhase;
  bytes: number;
  mbps: number | null;
};

export type ResourceTimingSample = {
  requestStart: number;
  responseStart: number;
};

export type DownloadTestHooks = {
  fetch?: typeof fetch;
  now?: () => number;
  signal?: AbortSignal;
  onProgress?: (progress: DownloadProgress) => void;
  resourceTiming?: (url: string) => ResourceTimingSample | null;
};

export type DownloadTestResult = {
  downloadMbps: number;
  uploadMbps: number;
  bytes: number;
  uploadBytes: number;
  elapsedSeconds: number;
  uploadElapsedSeconds: number;
  latencyMs: number;
  jitterMs: number | null;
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

  hooks.onProgress?.({ phase: "upload", bytes: 0, mbps: null });
  const uploadMax = Math.min(session.limits.uploadMaxBytes || UPLOAD_MAX_BYTES, UPLOAD_MAX_BYTES);
  const requestMax = Math.min(
    session.limits.uploadRequestMaxBytes || UPLOAD_REQUEST_MAX_BYTES,
    UPLOAD_REQUEST_MAX_BYTES,
  );
  const scratch = new Uint8Array(requestMax);

  async function postUp(bytes: number): Promise<{ t0: number; tEnd: number }> {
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
        signal: hooks.signal,
        cache: "no-store",
      });
    } catch (error) {
      if (error instanceof MeasurementError || (error instanceof DOMException && error.name === "AbortError")) {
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

  const uploadStarted = now();
  await postUp(Math.min(WARMUP_UPLOAD_BYTES, requestMax));

  let uploadBytes = 0;
  let uploadT0: number | null = null;
  let uploadTEnd: number | null = null;
  const uploadPhaseMax = session.limits.phaseMaxMs || PHASE_MAX_MS;

  while (uploadBytes < uploadMax) {
    if (now() - uploadStarted > CLIENT_PHASE_TIMEOUT_MS) {
      throw new MeasurementError("timeout", "The test timed out. Check your connection and try Start again.");
    }
    if (uploadT0 !== null && now() - uploadT0 >= uploadPhaseMax) {
      break;
    }
    const chunk = Math.min(requestMax, uploadMax - uploadBytes);
    const posted = await postUp(chunk);
    if (uploadT0 === null) {
      uploadT0 = posted.t0;
    }
    uploadTEnd = posted.tEnd;
    uploadBytes += chunk;
    const uploadElapsed = (uploadTEnd - uploadT0) / 1000;
    let mbps: number | null = null;
    if (uploadElapsed >= 0.05 && uploadBytes > 0) {
      try {
        mbps = throughputMbps(uploadBytes, uploadElapsed);
      } catch {
        mbps = null;
      }
    }
    hooks.onProgress?.({ phase: "upload", bytes: uploadBytes, mbps });
  }

  if (uploadT0 === null || uploadTEnd === null || uploadBytes <= 0) {
    throw new MeasurementError("timeout", "The test timed out. Check your connection and try Start again.");
  }
  const uploadElapsedSeconds = (uploadTEnd - uploadT0) / 1000;

  hooks.onProgress?.({ phase: "latency", bytes: 0, mbps: null });
  const pingStarted = now();
  const pingSamples: number[] = [];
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
      if (error instanceof MeasurementError || (error instanceof DOMException && error.name === "AbortError")) {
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

  const scored = pingSamples.slice(1);
  if (scored.length === 0) {
    throw new MeasurementError("timeout", "The test timed out. Check your connection and try Start again.");
  }

  return {
    downloadMbps: throughputMbps(sample.bytes, elapsedSeconds),
    uploadMbps: throughputMbps(uploadBytes, uploadElapsedSeconds),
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

export async function runSpeedTest(baseUrl: string, hooks: DownloadTestHooks = {}): Promise<DownloadTestResult> {
  try {
    return await runOnce(baseUrl, hooks);
  } catch (error) {
    if (error instanceof MeasurementError && error.kind === "expired") {
      return await runOnce(baseUrl, hooks);
    }
    throw error;
  }
}
