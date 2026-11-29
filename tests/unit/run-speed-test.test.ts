import { describe, expect, it, vi } from "vitest";
import { DOWNLOAD_MAX_BYTES, DOWNLOAD_WARMUP_LAPS, WARMUP_DOWNLOAD_BYTES } from "@/lib/contract";
import { MeasurementError } from "@/lib/measurement-error";
import { runSpeedTest } from "@/lib/run-speed-test";

function isBdpWarmup(url: string): boolean {
  return url.includes("/down") && url.includes(`bytes=${DOWNLOAD_MAX_BYTES}`);
}

function sessionJson() {
  return {
    token: "test-token",
    expiresAt: Math.floor(Date.now() / 1000) + 90,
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

function timedDownloadNow() {
  let measuring = false;
  let measureTick = 0;
  let fullDowns = 0;
  return {
    mark(url: string) {
      if (url.includes("/down") && !isBdpWarmup(url)) {
        fullDowns += 1;
        measuring = fullDowns > DOWNLOAD_WARMUP_LAPS;
      } else if (url.includes("/up") || url.includes("/ping")) {
        measuring = false;
      }
    },
    now: () => {
      if (measuring) {
        measureTick += 1;
        return measureTick <= 3 ? 0 : 1000;
      }
      return performance.now();
    },
  };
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
      if (isBdpWarmup(url)) {
        return new Response(streamOf(WARMUP_DOWNLOAD_BYTES), { status: 200 });
      }
      return new Response(streamOf(12_500_000), { status: 200 });
    });

    let measuring = false;
    let measureTick = 0;
    let idle = 10_000;
    let fullDowns = 0;
    const result = await runSpeedTest("https://speed-measure.example", {
      fetch: (async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes("/down") && !isBdpWarmup(url)) {
          fullDowns += 1;
          measuring = fullDowns > DOWNLOAD_WARMUP_LAPS;
        } else if (url.includes("/up") || url.includes("/ping")) {
          measuring = false;
        }
        return fetchFn(input, init);
      }) as typeof fetch,
      now: () => {
        if (measuring) {
          measureTick += 1;
          return measureTick <= 3 ? 0 : 1000;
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
    expect(fetchFn).toHaveBeenCalledTimes(11);
    const firstDown = fetchFn.mock.calls.map((call) => String(call[0])).find((url) => url.includes("/down"));
    expect(firstDown).toContain(`bytes=${DOWNLOAD_MAX_BYTES}`);
  });

  it("scores only the second full-size download", async () => {
    let fullDowns = 0;
    const fetchFn = mockHost(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/session")) {
        return new Response(JSON.stringify(sessionJson()), { status: 200 });
      }
      if (url.includes("/ping")) {
        return new Response(null, { status: 204 });
      }
      if (isBdpWarmup(url)) {
        return new Response(streamOf(WARMUP_DOWNLOAD_BYTES), { status: 200 });
      }
      fullDowns += 1;
      return new Response(streamOf(fullDowns === 1 ? 2_000_000 : 12_500_000), { status: 200 });
    });

    const clock = timedDownloadNow();
    const result = await runSpeedTest("https://speed-measure.example", {
      fetch: (async (input: RequestInfo | URL, init?: RequestInit) => {
        clock.mark(String(input));
        return fetchFn(input, init);
      }) as typeof fetch,
      now: clock.now,
      resourceTiming: () => ({ requestStart: 10, responseStart: 10 }),
    });

    expect(fullDowns).toBe(2);
    expect(result.bytes).toBe(12_500_000);
    expect(result.downloadMbps).toBe(100);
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
    const uploadBodies: Uint8Array[] = [];
    const result = await runSpeedTest("https://speed-measure.example", {
      fetch: (async (input: RequestInfo | URL, init?: RequestInit) => {
        if (String(input).includes("/up")) {
          uploadCalls += 1;
          if (init?.body instanceof Uint8Array) {
            uploadBodies.push(Uint8Array.from(init.body));
          }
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
    expect(uploadBodies.length).toBe(2);
    expect(uploadBodies.every((body) => body.some((value) => value !== 0))).toBe(true);
    expect(result.uploadBytes).toBe(1_048_576);
    expect(result.uploadMbps).toBeCloseTo(8.388608);
  });

  it("sums scored POST durations and ignores gaps between them", async () => {
    const session = sessionJson();
    session.limits.uploadMaxBytes = 2_097_152;

    const fetchFn = mockHost(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/session")) {
        return new Response(JSON.stringify(session), { status: 200 });
      }
      if (url.includes("/ping")) {
        return new Response(null, { status: 204 });
      }
      return new Response(streamOf(12_500_000), { status: 200 });
    });

    let upCalls = 0;
    const result = await runSpeedTest("https://speed-measure.example", {
      fetch: (async (input: RequestInfo | URL, init?: RequestInit) => {
        if (String(input).includes("/up")) {
          upCalls += 1;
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
      resourceTiming: () => ({ requestStart: 0, responseStart: 12 }),
    });

    expect(upCalls).toBe(3);
    expect(result.uploadBytes).toBe(2_097_152);
    expect(result.uploadElapsedSeconds).toBe(2);
    expect(result.uploadMbps).toBeCloseTo(8.388608);
  });

  it("scores more than five 1 MiB upload posts when the session allows it", async () => {
    const session = sessionJson();
    session.limits.uploadMaxBytes = 8 * 1024 * 1024;

    let upCalls = 0;
    const fetchFn = mockHost(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/session")) {
        return new Response(JSON.stringify(session), { status: 200 });
      }
      if (url.includes("/ping")) {
        return new Response(null, { status: 204 });
      }
      if (isBdpWarmup(url)) {
        return new Response(streamOf(WARMUP_DOWNLOAD_BYTES), { status: 200 });
      }
      return new Response(streamOf(12_500_000), { status: 200 });
    });

    const result = await runSpeedTest("https://speed-measure.example", {
      fetch: (async (input: RequestInfo | URL, init?: RequestInit) => {
        if (String(input).includes("/up")) {
          upCalls += 1;
        }
        return fetchFn(input, init);
      }) as typeof fetch,
      now: (() => {
        let t = 0;
        return () => {
          t += 10;
          return t;
        };
      })(),
      resourceTiming: () => ({ requestStart: 0, responseStart: 12 }),
    });

    expect(upCalls).toBe(9);
    expect(result.uploadBytes).toBe(8 * 1024 * 1024);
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

  it("does not retry after a 401", async () => {
    let sessions = 0;
    const fetchFn = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/session")) {
        sessions += 1;
        return new Response(JSON.stringify(sessionJson()), { status: 200 });
      }
      return new Response(JSON.stringify({ error: "unauthorized" }), { status: 401 });
    });

    await expect(
      runSpeedTest("https://speed-measure.example", { fetch: fetchFn as typeof fetch }),
    ).rejects.toMatchObject({ kind: "expired" });
    expect(sessions).toBe(1);
  });

  it("treats a 0 ms scored download as 1 ms", async () => {
    const fetchFn = mockHost(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/session")) {
        return new Response(JSON.stringify(sessionJson()), { status: 200 });
      }
      if (url.includes("/ping")) {
        return new Response(null, { status: 204 });
      }
      if (isBdpWarmup(url)) {
        return new Response(streamOf(WARMUP_DOWNLOAD_BYTES), { status: 200 });
      }
      return new Response(streamOf(12_500_000), { status: 200 });
    });

    const result = await runSpeedTest("https://speed-measure.example", {
      fetch: fetchFn as typeof fetch,
      now: () => 0,
      resourceTiming: () => ({ requestStart: 0, responseStart: 12 }),
    });

    expect(result.elapsedSeconds).toBe(0.001);
    expect(result.downloadMbps).toBe(100_000);
    expect(result.uploadBytes).toBe(1_048_576);
    expect(result.uploadElapsedSeconds).toBe(0.001);
  });

  it("starts the download clock after the first chunk arrives", async () => {
    const delayMs = 80;
    const fetchFn = mockHost(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/session")) {
        return new Response(JSON.stringify(sessionJson()), { status: 200 });
      }
      if (url.includes("/ping")) {
        return new Response(null, { status: 204 });
      }
      if (isBdpWarmup(url)) {
        return new Response(streamOf(WARMUP_DOWNLOAD_BYTES), { status: 200 });
      }
      return new Response(
        new ReadableStream({
          async start(controller) {
            await new Promise((resolve) => setTimeout(resolve, delayMs));
            controller.enqueue(new Uint8Array(12_500_000));
            controller.close();
          },
        }),
        { status: 200 },
      );
    });

    const result = await runSpeedTest("https://speed-measure.example", {
      fetch: fetchFn as typeof fetch,
      resourceTiming: () => ({ requestStart: 0, responseStart: 12 }),
    });

    expect(result.bytes).toBe(12_500_000);
    expect(result.elapsedSeconds).toBeLessThan(delayMs / 1000);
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

    const rtts = [40, 10, 12, 11, 13];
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
    expect(result.jitterMs).toBeCloseTo(5 / 3);
  });

  it("keeps download Mbps on the error when /up fails", async () => {
    const fetchFn = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/session")) {
        return new Response(JSON.stringify(sessionJson()), { status: 200 });
      }
      if (url.includes("/up")) {
        return new Response(JSON.stringify({ error: "not_found" }), { status: 404 });
      }
      return new Response(streamOf(12_500_000), { status: 200 });
    });

    let measuring = false;
    let measureTick = 0;
    let idle = 10_000;
    let fullDowns = 0;
    await expect(
      runSpeedTest("https://speed-measure.example", {
        fetch: (async (input: RequestInfo | URL) => {
          const url = String(input);
          if (url.includes("/down") && !isBdpWarmup(url)) {
            fullDowns += 1;
            measuring = fullDowns > DOWNLOAD_WARMUP_LAPS;
          }
          return fetchFn(input);
        }) as typeof fetch,
        now: () => {
          if (measuring) {
            measureTick += 1;
            return measureTick <= 3 ? 0 : 1000;
          }
          idle += 200;
          return idle;
        },
      }),
    ).rejects.toMatchObject({
      kind: "invalid",
      partial: {
        downloadMbps: 100,
        bytes: 12_500_000,
        colo: "IAD",
        testsRemainingToday: 4,
      },
    });
  });

  it("aborts an in-flight scored POST when the phase ends and does not count it", async () => {
    const session = sessionJson();
    session.limits.phaseMaxMs = 40;
    session.limits.uploadMaxBytes = 2_097_152;

    let upCalls = 0;
    const fetchFn = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes("/session")) {
        return new Response(JSON.stringify(session), { status: 200 });
      }
      if (url.includes("/ping")) {
        return new Response(null, { status: 204 });
      }
      if (url.includes("/up")) {
        upCalls += 1;
        if (upCalls === 1) {
          return new Response(null, { status: 204 });
        }
        await new Promise<never>((_, reject) => {
          const signal = init?.signal;
          if (signal?.aborted) {
            reject(new DOMException("Aborted", "AbortError"));
            return;
          }
          signal?.addEventListener(
            "abort",
            () => reject(new DOMException("Aborted", "AbortError")),
            { once: true },
          );
        });
      }
      return new Response(streamOf(12_500_000), { status: 200 });
    });

    const clock = timedDownloadNow();
    await expect(
      runSpeedTest("https://speed-measure.example", {
        fetch: (async (input: RequestInfo | URL, init?: RequestInit) => {
          clock.mark(String(input));
          return fetchFn(input, init);
        }) as typeof fetch,
        now: clock.now,
      }),
    ).rejects.toMatchObject({
      kind: "timeout",
      partial: expect.objectContaining({
        downloadMbps: 100,
        colo: "IAD",
        testsRemainingToday: 4,
      }),
    });
    expect(upCalls).toBe(2);
  });

  it("keeps completed upload POSTs when a later in-flight POST is aborted", async () => {
    const session = sessionJson();
    session.limits.phaseMaxMs = 80;
    session.limits.uploadMaxBytes = 2_097_152;

    let upCalls = 0;
    const fetchFn = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes("/session")) {
        return new Response(JSON.stringify(session), { status: 200 });
      }
      if (url.includes("/ping")) {
        return new Response(null, { status: 204 });
      }
      if (url.includes("/up")) {
        upCalls += 1;
        if (upCalls <= 2) {
          return new Response(null, { status: 204 });
        }
        await new Promise<never>((_, reject) => {
          const signal = init?.signal;
          if (signal?.aborted) {
            reject(new DOMException("Aborted", "AbortError"));
            return;
          }
          signal?.addEventListener(
            "abort",
            () => reject(new DOMException("Aborted", "AbortError")),
            { once: true },
          );
        });
      }
      return new Response(streamOf(12_500_000), { status: 200 });
    });

    const clock = timedDownloadNow();
    const result = await runSpeedTest("https://speed-measure.example", {
      fetch: (async (input: RequestInfo | URL, init?: RequestInit) => {
        clock.mark(String(input));
        return fetchFn(input, init);
      }) as typeof fetch,
      now: clock.now,
      resourceTiming: () => ({ requestStart: 0, responseStart: 12 }),
    });

    expect(upCalls).toBe(3);
    expect(result.uploadBytes).toBe(1_048_576);
    expect(result.uploadMbps).not.toBeNull();
    expect(result.latencyMs).toBe(12);
  });

  it("rethrows a user abort during an in-flight POST", async () => {
    const controller = new AbortController();
    let upCalls = 0;
    const fetchFn = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes("/session")) {
        return new Response(JSON.stringify(sessionJson()), { status: 200 });
      }
      if (url.includes("/up")) {
        upCalls += 1;
        if (upCalls === 1) {
          return new Response(null, { status: 204 });
        }
        setTimeout(() => controller.abort(), 5);
        await new Promise<never>((_, reject) => {
          const signal = init?.signal;
          if (signal?.aborted) {
            reject(new DOMException("Aborted", "AbortError"));
            return;
          }
          signal?.addEventListener(
            "abort",
            () => reject(new DOMException("Aborted", "AbortError")),
            { once: true },
          );
        });
      }
      return new Response(streamOf(12_500_000), { status: 200 });
    });

    const clock = timedDownloadNow();
    await expect(
      runSpeedTest("https://speed-measure.example", {
        fetch: (async (input: RequestInfo | URL, init?: RequestInit) => {
          clock.mark(String(input));
          return fetchFn(input, init);
        }) as typeof fetch,
        now: clock.now,
        signal: controller.signal,
      }),
    ).rejects.toMatchObject({ name: "AbortError" });
  });
});

describe("runSpeedTest operator gate", () => {
  it("sends X-Operator-Key on /session and maps 403 private", async () => {
    const fetchFn = vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
      expect(new Headers(init?.headers).get("X-Operator-Key")).toBe("operator-key");
      return new Response(JSON.stringify({ error: "private" }), { status: 403 });
    });
    const failure = await runSpeedTest("https://speed-measure.example", {
      fetch: fetchFn as unknown as typeof fetch,
      operatorKey: " operator-key ",
    }).catch((error: unknown) => error);
    expect(failure).toBeInstanceOf(MeasurementError);
    expect((failure as MeasurementError).kind).toBe("private");
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });
});
