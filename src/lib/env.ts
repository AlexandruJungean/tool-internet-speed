function readPublic(name: "NEXT_PUBLIC_SITE_URL" | "NEXT_PUBLIC_PRODUCT_NAME", fallback: string): string {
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
  "Start a test. See download, upload, and ping. A browser measurement to one Cloudflare edge, not a certified ISP result.";
