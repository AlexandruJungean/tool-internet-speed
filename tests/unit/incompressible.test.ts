import { describe, expect, it } from "vitest";
import { fillIncompressible, RANDOM_FILL_MAX } from "@/lib/incompressible";

describe("fillIncompressible", () => {
  it("overwrites zeros and fills past the getRandomValues 64 KiB cap", () => {
    const bytes = new Uint8Array(RANDOM_FILL_MAX + 16);
    fillIncompressible(bytes);
    expect(bytes.some((value) => value !== 0)).toBe(true);
    expect(bytes.slice(-16).some((value) => value !== 0)).toBe(true);
  });
});
