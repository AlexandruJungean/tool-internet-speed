import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_ORIGIN = "https://speed-measure.alexandrujungean.workers.dev";
const origin = process.env.NEXT_PUBLIC_SPEED_MEASUREMENT_BASE_URL?.trim() || DEFAULT_ORIGIN;
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tomlPath = join(root, "netlify.toml");
const toml = readFileSync(tomlPath, "utf8");
const next = toml.replace(/connect-src 'self' \S+/, `connect-src 'self' ${origin}`);
if (next === toml && !toml.includes(`connect-src 'self' ${origin}`)) {
  throw new Error("netlify.toml is missing a connect-src directive to update");
}
writeFileSync(tomlPath, next);
console.log(`netlify.toml connect-src → ${origin}`);
