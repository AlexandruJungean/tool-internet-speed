import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SITE_DESCRIPTION } from "@/lib/env";
import { OG_IMAGE, THEME_COLOR } from "@/lib/seo";

describe("social and icon metadata", () => {
  it("uses a designed 1200×630 card and does not claim upload is scored", () => {
    const card = readFileSync("src/app/social-card.png");
    expect(card.readUInt32BE(16)).toBe(1200);
    expect(card.readUInt32BE(20)).toBe(630);
    expect(THEME_COLOR).toBe("#222222");
    expect(OG_IMAGE.url).toBe("/opengraph-image");
    expect(OG_IMAGE.width).toBe(1200);
    expect(OG_IMAGE.height).toBe(630);

    const layout = readFileSync("src/app/layout.tsx", "utf8");
    expect(layout).toMatch(/summary_large_image/);
    expect(layout).toMatch(/themeColor: THEME_COLOR/);
    expect(SITE_DESCRIPTION).not.toMatch(/upload/i);
    expect(SITE_DESCRIPTION).toMatch(/download Mbps and HTTP latency/i);
  });
});
