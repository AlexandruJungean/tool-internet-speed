import { describe, expect, it, vi } from "vitest";
import { MeasurementError } from "@/lib/measurement-error";
import { runSpeedTest } from "@/lib/run-download-test";

function sessionJson() {
  return {
    token: "test-token",
    expiresAt: Math.floor(Date.now() / 1000) + 45,
    colo: "IAD",
    regionLabel: "Cloudflare edge IAD",
    limits: {
      downloadMaxBytes: 12_500_000,
      uploadMaxBytes: 1_048_576,
      uploadRequestMaxBytes: 1_048_576,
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

function mockHost(fetchFn: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>) {
  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    if (url.includes("/up")) {
      return new Response(null, { status: 204 });
    }
    return fetchFn(input, init);
  });
}

describe("runSpeedTest", () => {
  it("scores measurement bytes after discarding warmup", async () => {
    const fetchFn = mockHost(async (input: RequestInfo | URL) => {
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
    let idle = 10_000;
    const result = await runSpeedTest("https://speed-measure.example", {
      fetch: (async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes("/down") && !url.includes("bytes=262144")) {
          measuring = true;
        } else if (url.includes("/up") || url.includes("/ping")) {
          measuring = false;
        }
        return fetchFn(input, init);
      }) as typeof fetch,
      now: () => {
        if (measuring) {
          measureTick += 1;
          return measureTick <= 2 ? 0 : 1000;
        }
        idle += 200;
        return idle;
      },
      resourceTiming: () => ({ requestStart: 10, responseStart: 10 }),
    });

    expect(result.downloadMbps).toBe(100);
    expect(result.bytes).toBe(12_500_000);
    expect(result.elapsedSeconds).toBe(1);
    expect(result.uploadBytes).toBe(1_048_576);
    expect(result.uploadMbps).toBeCloseTo(41.94304);
    expect(result.regionLabel).toBe("Cloudflare edge IAD");
    expect(result.latencyMs).toBe(0);
    expect(result.jitterMs).toBe(0);
    expect(fetchFn).toHaveBeenCalledTimes(12);
  });

  it("scores a 1 MiB upload over one second as 8.388608 Mbps", async () => {
    const fetchFn = mockHost(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/session")) {
        return new Response(JSON.stringify(sessionJson()), { status: 200 });
      }
      if (url.includes("/ping")) {
        return new Response(null, { status: 204 });
      }
      return new Response(streamOf(12_500_000), { status: 200 });
    });

    let uploadCalls = 0;
    const result = await runSpeedTest("https://speed-measure.example", {
      fetch: (async (input: RequestInfo | URL, init?: RequestInit) => {
        if (String(input).includes("/up")) {
          uploadCalls += 1;
        }
        return fetchFn(input, init);
      }) as typeof fetch,
      now: (() => {
        let t = 0;
        return () => {
          t += 1000;
          return t;
        };
      })(),
    });

    expect(uploadCalls).toBe(2);
    expect(result.uploadBytes).toBe(1_048_576);
    expect(result.uploadMbps).toBeCloseTo(8.388608);
  });

  it("maps a daily 429 to rate-limited-daily", async () => {
    const fetchFn = vi.fn(async () => {
      return new Response(JSON.stringify({ error: "rate_limited", scope: "daily" }), {
        status: 429,
        headers: { "Retry-After": "3600" },
      });
    });

    await expect(
      runSpeedTest("https://speed-measure.example", { fetch: fetchFn as typeof fetch }),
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
      runSpeedTest("https://speed-measure.example", {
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
    const fetchFn = mockHost(async (input: RequestInfo | URL, init?: RequestInit) => {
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
    let idle = 10_000;
    const result = await runSpeedTest("https://speed-measure.example", {
      fetch: (async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes("/down") && sessions >= 2 && !url.includes("bytes=262144")) {
          measuring = true;
        } else if (url.includes("/up") || url.includes("/ping")) {
          measuring = false;
        }
        return fetchFn(input, init);
      }) as typeof fetch,
      now: () => {
        if (measuring) {
          measureTick += 1;
          return measureTick <= 2 ? 0 : 1000;
        }
        idle += 200;
        return idle;
      },
    });
    expect(result.downloadMbps).toBe(10);
    expect(sessions).toBe(2);
  });

  it("scores latency from resource timing after discarding the first ping", async () => {
    const fetchFn = mockHost(async (input: RequestInfo | URL) => {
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
    const result = await runSpeedTest("https://speed-measure.example", {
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
