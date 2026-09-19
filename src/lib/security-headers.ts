import { DEFAULT_MEASUREMENT_BASE_URL } from "@/lib/contract";

export const MEASUREMENT_CONNECT_SRC = DEFAULT_MEASUREMENT_BASE_URL;

export const SECURITY_HEADER_VALUES = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "Content-Security-Policy": [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    "worker-src 'self' blob:",
    `connect-src 'self' ${MEASUREMENT_CONNECT_SRC}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join("; "),
  "Strict-Transport-Security": "max-age=31536000",
} as const;

export const HTML_CACHE_CONTROL = "public, max-age=0, must-revalidate";
export const IMMUTABLE_CACHE_CONTROL = "public, max-age=31536000, immutable";

export function fallbackSecurityHeaders(urlPath: string): Record<string, string> {
  return {
    ...SECURITY_HEADER_VALUES,
    "Cache-Control": urlPath.startsWith("/_next/static/")
      ? IMMUTABLE_CACHE_CONTROL
      : HTML_CACHE_CONTROL,
  };
}
