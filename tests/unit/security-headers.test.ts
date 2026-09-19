import { describe, expect, it } from "vitest";
import { fallbackSecurityHeaders, SECURITY_HEADER_VALUES } from "@/lib/security-headers";

describe("security headers", () => {
  it("keeps a same-origin connect-src until the measurement host is approved", () => {
    expect(SECURITY_HEADER_VALUES["Content-Security-Policy"]).toContain("connect-src 'self'");
    expect(SECURITY_HEADER_VALUES["Content-Security-Policy"]).not.toContain("speed-measure");
    expect(SECURITY_HEADER_VALUES["X-Frame-Options"]).toBe("DENY");
  });

  it("marks hashed static assets immutable", () => {
    expect(fallbackSecurityHeaders("/_next/static/chunk.js")["Cache-Control"]).toMatch(/immutable/);
    expect(fallbackSecurityHeaders("/")["Cache-Control"]).toMatch(/must-revalidate/);
  });
});
