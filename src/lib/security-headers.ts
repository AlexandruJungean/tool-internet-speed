import { MEASUREMENT_CONNECT_SRC } from "@/lib/env";
import { contentSecurityPolicy } from "../../shared/csp";

export { MEASUREMENT_CONNECT_SRC, contentSecurityPolicy };

/** Source of truth for Netlify `[[headers]]` in netlify.toml. Follows the build-time Worker URL. */
export const SECURITY_HEADER_VALUES = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
  "Content-Security-Policy": contentSecurityPolicy(MEASUREMENT_CONNECT_SRC),
  "Strict-Transport-Security": "max-age=31536000",
} as const;

export const HTML_CACHE_CONTROL = "public, max-age=0, must-revalidate";
export const IMMUTABLE_CACHE_CONTROL = "public, max-age=31536000, immutable";
