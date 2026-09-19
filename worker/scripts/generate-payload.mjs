import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DOWNLOAD_MAX_BYTES = 25 * 1024 * 1024;
const CHUNK_BYTES = 64 * 1024;

const publicDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
mkdirSync(publicDir, { recursive: true });

const chunk = Buffer.alloc(CHUNK_BYTES);
crypto.getRandomValues(chunk);

const parts = [];
let remaining = DOWNLOAD_MAX_BYTES;
while (remaining > 0) {
  const n = Math.min(remaining, CHUNK_BYTES);
  parts.push(n === CHUNK_BYTES ? chunk : chunk.subarray(0, n));
  remaining -= n;
}

const out = join(publicDir, "payload.bin");
writeFileSync(out, Buffer.concat(parts));
console.log(`wrote ${DOWNLOAD_MAX_BYTES} bytes to ${out}`);
