import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/env";
import { INDEXABLE_PATHS, SITEMAP_LASTMOD } from "@/lib/legal";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return INDEXABLE_PATHS.map((path) => ({
    url: path === "/" ? SITE_URL : `${SITE_URL}${path}`,
    lastModified: SITEMAP_LASTMOD,
  }));
}
