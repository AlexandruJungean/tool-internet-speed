import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE_TITLE } from "@/lib/env";

export const dynamic = "force-static";
export const alt = SITE_TITLE;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const body = await readFile(join(process.cwd(), "src/app/social-card.png"));
  return new Response(body, {
    headers: { "Content-Type": "image/png" },
  });
}
