import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MEASUREMENT_CONNECT_SRC } from "@/lib/env";
import { HTML_CACHE_CONTROL, IMMUTABLE_CACHE_CONTROL, SECURITY_HEADER_VALUES } from "@/lib/security-headers";

describe("security headers", () => {
  it("allows connect-src only to the configured measurement origin", () => {
    expect(SECURITY_HEADER_VALUES["Content-Security-Policy"]).toContain(
      `connect-src 'self' ${MEASUREMENT_CONNECT_SRC}`,
    );
    expect(SECURITY_HEADER_VALUES["Content-Security-Policy"]).not.toContain("*");
    expect(SECURITY_HEADER_VALUES["X-Frame-Options"]).toBe("DENY");
  });

  it("keeps netlify.toml as the only published header file", () => {
    const toml = readFileSync("netlify.toml", "utf8");
    for (const [name, value] of Object.entries(SECURITY_HEADER_VALUES)) {
      if (name === "Content-Security-Policy") {
        expect(toml).toMatch(/connect-src 'self' \S+/);
        continue;
      }
      expect(toml).toContain(value);
    }
    expect(toml).toContain(`connect-src 'self' ${MEASUREMENT_CONNECT_SRC}`);
    expect(toml).toContain(HTML_CACHE_CONTROL);
    expect(toml).toContain(IMMUTABLE_CACHE_CONTROL);
    expect(existsSync("public/_headers")).toBe(false);
  });
});
