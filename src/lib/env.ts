import { DEFAULT_MEASUREMENT_BASE_URL } from "@/lib/contract";

function readPublic(name: "NEXT_PUBLIC_SITE_URL" | "NEXT_PUBLIC_PRODUCT_NAME", fallback = ""): string {
  const value = process.env[name]?.trim();
  if (!value) {
    return fallback;
  }
  return value;
}

export const SITE_URL = readPublic("NEXT_PUBLIC_SITE_URL", "https://speed.alexjungean.com");
export const PRODUCT_NAME = readPublic("NEXT_PUBLIC_PRODUCT_NAME", "Internet Speed Test");
export const SITE_TITLE = `${PRODUCT_NAME} - Tool - by Alexandru Jungean`;
export const SITE_DESCRIPTION =
  "Start a test. See download Mbps, upload Mbps, and HTTP latency to one Cloudflare edge. Not a certified ISP result.";

/** Build-time origin. Netlify env is optional; the Worker URL is the default. */
export const MEASUREMENT_BASE_URL =
  process.env.NEXT_PUBLIC_SPEED_MEASUREMENT_BASE_URL?.trim() || DEFAULT_MEASUREMENT_BASE_URL;

/** CSP `connect-src` origin. Same value the UI fetches. */
export const MEASUREMENT_CONNECT_SRC = MEASUREMENT_BASE_URL;
