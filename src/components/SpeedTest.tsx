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
  result: SpeedTestResult | null;
  errorKind: MeasurementErrorKind | null;
};

const idleState: UiState = {
  status: "idle",
  liveDownloadMbps: null,
  liveUploadMbps: null,
  result: null,
  errorKind: null,
};

function caveatText(result: SpeedTestResult | null): string {
  const example = result?.colo ? result.colo : "IAD";
  return `Measured to the nearest Cloudflare edge (for example ${example}). 25 MiB download, 1 MiB upload posts (5 MiB cap). Fast links finish quickly and the numbers are noisier. Not a multi-server ISP lab and not a certified result.`;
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
  const runId = useRef(0);
  const [state, setState] = useState<UiState>(idleState);

  async function start() {
    const id = ++runId.current;
    setState({
      status: "running",
      runningPhase: "session",
      liveDownloadMbps: null,
      liveUploadMbps: null,
      result: null,
      errorKind: null,
    });

    try {
      const result = await runTest(measurementBaseUrl, {
        onProgress(progress) {
          if (id !== runId.current) {
            return;
          }
          if (progress.phase === "download") {
            setState((current) => ({
              ...current,
              runningPhase: "download",
              liveDownloadMbps: progress.mbps,
            }));
            return;
          }
          if (progress.phase === "upload") {
            setState((current) => ({
              ...current,
              runningPhase: "upload",
              liveUploadMbps: progress.mbps,
            }));
            return;
          }
          setState((current) => ({ ...current, runningPhase: progress.phase }));
        },
      });
      if (id !== runId.current) {
        return;
      }
      setState({
        status: "result",
        liveDownloadMbps: null,
        liveUploadMbps: null,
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
      setState({
        status: kind.startsWith("rate-limited") ? "rate-limited" : "error",
        liveDownloadMbps: null,
        liveUploadMbps: null,
        result: null,
        errorKind: kind,
      });
    }
  }

  const running = state.status === "running";
  const showMetrics = state.status === "running" || state.status === "result";
  const downloadDisplay =
    state.status === "result" && state.result
      ? formatMbps(state.result.downloadMbps)
      : running && state.liveDownloadMbps !== null
        ? formatMbps(state.liveDownloadMbps)
        : "—";
  const uploadDisplay =
    state.status === "result" && state.result
      ? formatMbps(state.result.uploadMbps)
      : running && state.liveUploadMbps !== null
        ? formatMbps(state.liveUploadMbps)
        : "—";
  const latencyDisplay =
    state.status === "result" && state.result ? String(state.result.latencyMs) : "—";
  const jitterDisplay =
    state.status === "result" && state.result && state.result.jitterMs !== null
      ? Math.round(state.result.jitterMs)
      : null;

  return (
    <div className="flex max-w-3xl flex-col items-start gap-6">
      <button
        type="button"
        className={startButtonClass}
        onClick={() => void start()}
        disabled={running}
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

        {state.status === "result" && state.result ? (
          <p className="text-sm text-text-muted">{caveatText(state.result)}</p>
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
