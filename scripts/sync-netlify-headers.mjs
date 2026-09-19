import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { contentSecurityPolicy } from "../shared/csp.ts";

const DEFAULT_ORIGIN = "https://speed-measure.alexandrujungean.workers.dev";
const origin = process.env.NEXT_PUBLIC_SPEED_MEASUREMENT_BASE_URL?.trim() || DEFAULT_ORIGIN;
const csp = contentSecurityPolicy(origin);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tomlPath = join(root, "netlify.toml");
const toml = readFileSync(tomlPath, "utf8");
const next = toml.replace(/Content-Security-Policy = "[^"]*"/, `Content-Security-Policy = "${csp}"`);
if (next === toml && !toml.includes(`Content-Security-Policy = "${csp}"`)) {
  throw new Error("netlify.toml is missing a Content-Security-Policy header to update");
}
writeFileSync(tomlPath, next);
console.log(`netlify.toml CSP connect-src → ${origin}`);
