import { describe, expect, it } from "vitest";
import { displayLatencyMs, jitterMs, medianRttMs } from "@/lib/latency";

describe("latency math", () => {
  it("takes the median of four scored samples (PING_SAMPLES after warmup)", () => {
    const scored = [10, 12, 11, 13];
    expect(medianRttMs(scored)).toBe(11.5);
    expect(displayLatencyMs(scored)).toBe(12);
    expect(jitterMs(scored)).toBeCloseTo(5 / 3);
  });

  it("takes the median of an even sample set and displays an integer", () => {
    const scored = [20, 18, 22, 19, 21, 40];
    expect(medianRttMs(scored)).toBe(20.5);
    expect(displayLatencyMs(scored)).toBe(21);
  });

  it("uses the middle value when the scored count is odd", () => {
    expect(medianRttMs([9, 3, 6])).toBe(6);
    expect(displayLatencyMs([9, 3, 6])).toBe(6);
  });

  it("computes mean consecutive absolute difference", () => {
    expect(jitterMs([10, 14, 12])).toBe(3);
    expect(jitterMs([10])).toBeNull();
  });
});
