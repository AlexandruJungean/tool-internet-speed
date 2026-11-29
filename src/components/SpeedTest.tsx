"use client";

import { useId, useRef, useState } from "react";
import { errorCopy, MeasurementError, type MeasurementErrorKind } from "@/lib/measurement-error";
import { runSpeedTest, type SpeedProgressPhase, type SpeedTestResult } from "@/lib/run-speed-test";
import { formatMbps } from "@/lib/throughput";

const startButtonClass =
  "min-h-11 rounded-lg bg-brand px-5 py-2 text-sm font-semibold text-background-deep transition-colors hover:bg-brand-light disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

type UiStatus = "idle" | "running" | "result" | "error" | "rate-limited";

type UiState = {
  status: UiStatus;
  runningPhase?: SpeedProgressPhase;
  liveDownloadMbps: number | null;
  liveUploadMbps: number | null;
  testsRemainingToday: number | null;
  result: SpeedTestResult | null;
  errorKind: MeasurementErrorKind | null;
};

const idleState: UiState = {
  status: "idle",
  liveDownloadMbps: null,
  liveUploadMbps: null,
  testsRemainingToday: null,
  result: null,
  errorKind: null,
};

function caveatText(result: SpeedTestResult | null): string {
  const example = result?.colo ? result.colo : "IAD";
  return `Measured to the nearest Cloudflare edge (for example ${example}). Scored 25 MiB download after a 3 MiB warmup and one discarded 25 MiB lap. Sequential 1 MiB HTTP upload posts until 8 s or 48 MiB. Upload Mbps sums those posts, not the gaps between them. Not a multi-server ISP lab and not a certified result.`;
}

function remainingCopy(count: number): string {
  if (count <= 0) {
    return "No tests remaining today.";
  }
  const head = count === 1 ? "1 test remaining today." : `${count} tests remaining today.`;
  return `${head} A retry in the same minute may need to wait.`;
}

function resultFromPartial(error: unknown): SpeedTestResult | null {
  if (!(error instanceof MeasurementError) || !error.partial) {
    return null;
  }
  const partial = error.partial;
  if (partial.downloadMbps == null || !partial.colo || !partial.regionLabel) {
    return null;
  }
  return {
    downloadMbps: partial.downloadMbps,
    uploadMbps: partial.uploadMbps ?? null,
    bytes: partial.bytes ?? 0,
    uploadBytes: partial.uploadBytes ?? 0,
    elapsedSeconds: partial.elapsedSeconds ?? 0,
    uploadElapsedSeconds: partial.uploadElapsedSeconds ?? 0,
    latencyMs: partial.latencyMs ?? null,
    jitterMs: partial.jitterMs ?? null,
    colo: partial.colo,
    regionLabel: partial.regionLabel,
    testsRemainingToday: partial.testsRemainingToday ?? 0,
  };
}

function runningCopy(phase?: SpeedProgressPhase): string {
  if (phase === "session") {
    return "Opening a test session…";
  }
  if (phase === "warmup") {
    return "Warming up…";
  }
  if (phase === "upload") {
    return "Measuring upload…";
  }
  if (phase === "latency") {
    return "Measuring latency…";
  }
  return "Measuring download…";
}

function metricValue(value: string, unit: string) {
  return (
    <>
      <span className="font-display text-3xl font-medium tabular-nums text-text">{value}</span>
      <span className="ml-1 text-sm text-text-muted">{unit}</span>
    </>
  );
}

export function SpeedTest({
  measurementBaseUrl,
  runTest = runSpeedTest,
}: {
  measurementBaseUrl: string;
  runTest?: typeof runSpeedTest;
}) {
  const hintId = useId();
  const keyId = useId();
  const runId = useRef(0);
  const [state, setState] = useState<UiState>(idleState);
  const [operatorKey, setOperatorKey] = useState("");

  async function start() {
    const id = ++runId.current;
    setState({
      status: "running",
      runningPhase: "session",
      liveDownloadMbps: null,
      liveUploadMbps: null,
      testsRemainingToday: null,
      result: null,
      errorKind: null,
    });

    try {
      const result = await runTest(measurementBaseUrl, {
        operatorKey,
        onProgress(progress) {
          if (id !== runId.current) {
            return;
          }
          setState((current) => ({
            ...current,
            runningPhase: progress.phase,
            testsRemainingToday: progress.testsRemainingToday ?? current.testsRemainingToday,
            liveDownloadMbps: progress.phase === "download" ? progress.mbps : current.liveDownloadMbps,
            liveUploadMbps: progress.phase === "upload" ? progress.mbps : current.liveUploadMbps,
          }));
        },
      });
      if (id !== runId.current) {
        return;
      }
      setState({
        status: "result",
        liveDownloadMbps: null,
        liveUploadMbps: null,
        testsRemainingToday: result.testsRemainingToday,
        result,
        errorKind: null,
      });
    } catch (error) {
      if (id !== runId.current) {
        return;
      }
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
      const kind = error instanceof MeasurementError ? error.kind : "invalid";
      if (kind === "private") {
        setOperatorKey("");
      }
      const partial = resultFromPartial(error);
      setState((current) => ({
        status: kind.startsWith("rate-limited") ? "rate-limited" : "error",
        liveDownloadMbps: null,
        liveUploadMbps: null,
        testsRemainingToday:
          kind === "rate-limited-daily" ? 0 : (partial?.testsRemainingToday ?? current.testsRemainingToday),
        result: partial,
        errorKind: kind,
      }));
    }
  }

  const running = state.status === "running";
  const showMetrics = running || state.result !== null;
  const downloadDisplay =
    state.result
      ? formatMbps(state.result.downloadMbps)
      : running && state.liveDownloadMbps !== null
        ? formatMbps(state.liveDownloadMbps)
        : "—";
  const uploadDisplay =
    state.result?.uploadMbps != null
      ? formatMbps(state.result.uploadMbps)
      : running && state.liveUploadMbps !== null
        ? formatMbps(state.liveUploadMbps)
        : "—";
  const latencyDisplay = state.result?.latencyMs != null ? String(state.result.latencyMs) : "—";
  const jitterDisplay =
    state.result?.jitterMs != null ? Math.round(state.result.jitterMs) : null;
  const remainingToday = state.result?.testsRemainingToday ?? state.testsRemainingToday;

  return (
    <div className="flex max-w-3xl flex-col items-start gap-6">
      <div className="flex flex-col gap-1">
        <label htmlFor={keyId} className="text-xs text-text-muted">
          Access key (private tool)
        </label>
        <input
          id={keyId}
          type="password"
          autoComplete="current-password"
          spellCheck={false}
          maxLength={256}
          value={operatorKey}
          disabled={running}
          // Kept in memory only: the cookie policy promises no localStorage.
          // The browser's password manager can remember it instead.
          onChange={(event) => setOperatorKey(event.target.value)}
          className="min-h-11 w-72 max-w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        />
      </div>

      <button
        type="button"
        className={startButtonClass}
        onClick={() => void start()}
        disabled={running || !operatorKey.trim()}
        aria-describedby={hintId}
      >
        Start
      </button>

      <p id={hintId} className="text-sm text-text-muted">
        download · upload · ping · one Cloudflare edge
      </p>

      <div aria-live="polite" className="w-full space-y-4">
        {running ? <p className="text-sm text-text-secondary">{runningCopy(state.runningPhase)}</p> : null}

        {showMetrics ? (
          <dl className="grid w-full gap-3 sm:grid-cols-3">
            <div className="rounded-lg bg-white/[0.03] px-4 py-3">
              <dt className="text-xs text-text-muted">Download</dt>
              <dd className="mt-1">{metricValue(downloadDisplay, "Mbps")}</dd>
            </div>
            <div className="rounded-lg bg-white/[0.03] px-4 py-3">
              <dt className="text-xs text-text-muted">Upload</dt>
              <dd className="mt-1">{metricValue(uploadDisplay, "Mbps")}</dd>
            </div>
            <div className="rounded-lg bg-white/[0.03] px-4 py-3">
              <dt className="text-xs text-text-muted">Latency</dt>
              <dd className="mt-1">{metricValue(latencyDisplay, "ms")}</dd>
              {jitterDisplay !== null ? (
                <p className="mt-1 text-xs text-text-muted">jitter {jitterDisplay} ms</p>
              ) : null}
            </div>
          </dl>
        ) : null}

        {state.result ? <p className="text-sm text-text-muted">{caveatText(state.result)}</p> : null}

        {remainingToday !== null ? (
          <p className="text-sm text-text-muted" data-testid="tests-remaining">
            {remainingCopy(remainingToday)}
          </p>
        ) : null}

        {state.errorKind ? (
          <p className="text-sm text-error" role="alert" data-testid="speed-test-error">
            {errorCopy(state.errorKind)}
          </p>
        ) : null}
      </div>
    </div>
  );
}
