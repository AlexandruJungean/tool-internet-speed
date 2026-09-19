import { describe, expect, it, vi } from "vitest";
import { MeasurementError } from "@/lib/measurement-error";
import { runDownloadOnly } from "@/lib/run-download-test";

function sessionJson() {
  return {
    token: "test-token",
    expiresAt: Math.floor(Date.now() / 1000) + 45,
    colo: "IAD",
    regionLabel: "Cloudflare edge IAD",
    limits: {
      downloadMaxBytes: 12_500_000,
      uploadMaxBytes: 26214400,
      phaseMaxMs: 8_000,
      testsRemainingToday: 4,
    },
  };
}

function streamOf(bytes: number): ReadableStream<Uint8Array> {
  return new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array(bytes));
      controller.close();
    },
  });
}

describe("runDownloadOnly", () => {
  it("scores measurement bytes after discarding warmup", async () => {
    const fetchFn = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/session")) {
        return new Response(JSON.stringify(sessionJson()), { status: 200 });
      }
      if (url.includes("/ping")) {
        return new Response(null, { status: 204 });
      }
      if (url.includes("bytes=262144")) {
        return new Response(streamOf(262144), { status: 200 });
      }
      return new Response(streamOf(12_500_000), { status: 200 });
    });

    let measuring = false;
    let measureTick = 0;
    const fetchWithFlag = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      measuring = url.includes("/down") && !url.includes("bytes=262144");
      return fetchFn(input);
    });

    const result = await runDownloadOnly("https://speed-measure.example", {
      fetch: fetchWithFlag as typeof fetch,
      now: () => {
        if (!measuring) {
          return 0;
        }
        measureTick += 1;
        return measureTick <= 2 ? 0 : 1000;
      },
    });

    expect(result.downloadMbps).toBe(100);
    expect(result.bytes).toBe(12_500_000);
    expect(result.elapsedSeconds).toBe(1);
    expect(result.regionLabel).toBe("Cloudflare edge IAD");
    expect(result.latencyMs).toBe(0);
    expect(result.jitterMs).toBe(0);
    expect(fetchWithFlag).toHaveBeenCalledTimes(10);
  });

  it("maps a daily 429 to rate-limited-daily", async () => {
    const fetchFn = vi.fn(async () => {
      return new Response(JSON.stringify({ error: "rate_limited", scope: "daily" }), {
        status: 429,
        headers: { "Retry-After": "3600" },
      });
    });

    await expect(
      runDownloadOnly("https://speed-measure.example", { fetch: fetchFn as typeof fetch }),
    ).rejects.toMatchObject({ kind: "rate-limited-daily" } satisfies Partial<MeasurementError>);
  });

  it("fails the phase when the first chunk never arrives", async () => {
    const fetchFn = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/session")) {
        return new Response(JSON.stringify(sessionJson()), { status: 200 });
      }
      return new Response(new ReadableStream({ start(controller) { controller.close(); } }), { status: 200 });
    });

    await expect(
      runDownloadOnly("https://speed-measure.example", {
        fetch: fetchFn as typeof fetch,
        now: (() => {
          let t = 0;
          return () => {
            t += 1;
            return t;
          };
        })(),
      }),
    ).rejects.toMatchObject({ kind: "timeout" });
  });

  it("retries once after a 401 and then succeeds", async () => {
    let sessions = 0;
    const fetchFn = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes("/session")) {
        sessions += 1;
        return new Response(JSON.stringify(sessionJson()), { status: 200 });
      }
      if (url.includes("/ping")) {
        return new Response(null, { status: 204 });
      }
      if (sessions === 1 && init?.headers && "Authorization" in (init.headers as Record<string, string>)) {
        return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401 });
      }
      return new Response(streamOf(1_250_000), { status: 200 });
    });

    let measuring = false;
    let measureTick = 0;
    const result = await runDownloadOnly("https://speed-measure.example", {
      fetch: (async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        measuring = url.includes("/down") && sessions >= 2 && !url.includes("bytes=262144");
        return fetchFn(input, init);
      }) as typeof fetch,
      now: () => {
        if (!measuring) {
          return 0;
        }
        measureTick += 1;
        return measureTick <= 2 ? 0 : 1000;
      },
    });
    expect(result.downloadMbps).toBe(10);
    expect(sessions).toBe(2);
  });

  it("scores latency from resource timing after discarding the first ping", async () => {
    const fetchFn = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/session")) {
        return new Response(JSON.stringify(sessionJson()), { status: 200 });
      }
      if (url.includes("/ping")) {
        return new Response(null, { status: 204 });
      }
      return new Response(streamOf(12_500_000), { status: 200 });
    });

    const rtts = [40, 10, 12, 11, 13, 10, 14];
    const result = await runDownloadOnly("https://speed-measure.example", {
      fetch: fetchFn as typeof fetch,
      now: (() => {
        let t = 0;
        return () => {
          t += 500;
          return t;
        };
      })(),
      resourceTiming(url) {
        const n = Number(new URL(url).searchParams.get("n"));
        return { requestStart: 0, responseStart: rtts[n] ?? 0 };
      },
    });

    expect(result.latencyMs).toBe(12);
    expect(result.jitterMs).toBeCloseTo(2.4);
  });
});

