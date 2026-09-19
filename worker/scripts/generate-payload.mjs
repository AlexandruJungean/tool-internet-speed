import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DOWNLOAD_MAX_BYTES = 25 * 1024 * 1024;
const RANDOM_FILL_MAX = 65_536;

const publicDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
mkdirSync(publicDir, { recursive: true });

const payload = Buffer.alloc(DOWNLOAD_MAX_BYTES);
for (let offset = 0; offset < payload.length; offset += RANDOM_FILL_MAX) {
  crypto.getRandomValues(payload.subarray(offset, Math.min(offset + RANDOM_FILL_MAX, payload.length)));
}

const out = join(publicDir, "payload.bin");
writeFileSync(out, payload);
console.log(`wrote ${DOWNLOAD_MAX_BYTES} incompressible bytes to ${out}`);
