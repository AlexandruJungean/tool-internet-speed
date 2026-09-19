import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fallbackSecurityHeaders, SECURITY_HEADER_VALUES } from "@/lib/security-headers";

describe("security headers", () => {
  it("allows connect-src only to the workers.dev measurement origin", () => {
    expect(SECURITY_HEADER_VALUES["Content-Security-Policy"]).toContain(
      "connect-src 'self' https://speed-measure.alexandrujungean.workers.dev",
    );
    expect(SECURITY_HEADER_VALUES["Content-Security-Policy"]).not.toContain("*");
    expect(SECURITY_HEADER_VALUES["X-Frame-Options"]).toBe("DENY");
  });

  it("keeps Netlify and _headers CSP aligned with the Worker origin", () => {
    const connect = "connect-src 'self' https://speed-measure.alexandrujungean.workers.dev";
    expect(readFileSync("netlify.toml", "utf8")).toContain(connect);
    expect(readFileSync("public/_headers", "utf8")).toContain(connect);
  });

  it("marks hashed static assets immutable", () => {
    expect(fallbackSecurityHeaders("/_next/static/chunk.js")["Cache-Control"]).toMatch(/immutable/);
    expect(fallbackSecurityHeaders("/")["Cache-Control"]).toMatch(/must-revalidate/);
  });
});
