import { describe, expect, it } from "vitest";
import { formatMbps, throughputMbps } from "@/lib/throughput";

describe("throughputMbps", () => {
  it("matches the measurement-contract fixtures", () => {
    expect(throughputMbps(12_500_000, 1)).toBe(100);
    expect(throughputMbps(1_250_000, 1)).toBe(10);
    expect(throughputMbps(52_428_800, 8)).toBe(52.4288);
  });

  it("rejects samples that must not be reported", () => {
    expect(() => throughputMbps(0, 1)).toThrow("invalid throughput sample");
    expect(() => throughputMbps(12_500_000, 0)).toThrow("invalid throughput sample");
  });

  it("displays one decimal without changing fixture precision", () => {
    expect(formatMbps(94.34)).toBe("94.3");
    expect(throughputMbps(12_500_000, 1)).toBe(100);
  });
});
