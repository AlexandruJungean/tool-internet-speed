import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { FOOTER_LEGAL_LINKS, INDEXABLE_PATHS, LEGAL, LEGAL_DOCUMENTS, SITEMAP_LASTMOD } from "@/lib/legal";

describe("legal constants", () => {
  it("identifies the operator and contact without inventing a company", () => {
    expect(LEGAL.operatorLegalName).toBe("Jungean-Herman Marius-Alexandru");
    expect(LEGAL.operatorPublicName).toBe("Alexandru Jungean");
    expect(LEGAL.operatorCountry).toBe("Romania");
    expect(LEGAL.contactEmail).toBe("alex.jungean@gmail.com");
    expect(LEGAL.serviceUrl).toBe("https://speed.alexjungean.com");
    expect(LEGAL.measureUrl).toBe("https://speed-measure.alexandrujungean.workers.dev");
    expect(LEGAL.toolsIndexUrl).toBe("https://alexjungean.com/tools");
  });

  it("lists every public legal document on the sitemap path list", () => {
    const documentPaths = LEGAL_DOCUMENTS.map((document) => document.path);
    expect(INDEXABLE_PATHS).toEqual(["/", ...documentPaths]);
    expect(SITEMAP_LASTMOD.toISOString().startsWith("2026-09-19")).toBe(true);
    expect(sitemap().map((entry) => entry.url)).toEqual([
      "https://speed.alexjungean.com",
      "https://speed.alexjungean.com/privacy",
      "https://speed.alexjungean.com/terms",
      "https://speed.alexjungean.com/cookies",
      "https://speed.alexjungean.com/legal",
    ]);
  });

  it("keeps the footer on the four primary English legal links", () => {
    expect(FOOTER_LEGAL_LINKS.map((item) => item.href)).toEqual([
      "/privacy",
      "/terms",
      "/cookies",
      "/legal",
    ]);
    expect(FOOTER_LEGAL_LINKS.map((item) => item.label)).toEqual([
      "Privacy",
      "Terms",
      "Cookies",
      "Legal notice",
    ]);
  });

  it("does not claim files stay in the browser or a certified result", () => {
    const privacy = readFileSync("src/app/privacy/page.tsx", "utf8");
    expect(privacy).not.toMatch(/files stay in this browser/i);
    expect(privacy).not.toMatch(/zero-knowledge/);
    expect(privacy).toMatch(/hashed IP/);
    expect(privacy).toMatch(/not an open proxy/);
    expect(privacy).toMatch(/certified/);
    expect(privacy).toMatch(/LEGAL\.measureUrl/);
    expect(privacy).not.toMatch(/until that host is approved/i);
    expect(privacy).toMatch(/Search Console for the speed subdomain/);
    expect(privacy).toMatch(/DNS TXT/);
  });

  it("does not claim the Romanian legal text is a complete translation", () => {
    const source = readFileSync("src/components/legal/LegalDocument.tsx", "utf8");
    expect(source).not.toMatch(/traducerea completă/);
    expect(source).toMatch(/versiune rezumată în limba română/);
  });
});
