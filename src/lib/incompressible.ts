/** crypto.getRandomValues rejects a view larger than this. */
export const RANDOM_FILL_MAX = 65_536;

export function fillIncompressible(
  bytes: Uint8Array,
  random: (dest: Uint8Array) => Uint8Array = (dest) => crypto.getRandomValues(dest),
): void {
  for (let offset = 0; offset < bytes.byteLength; offset += RANDOM_FILL_MAX) {
    random(bytes.subarray(offset, Math.min(offset + RANDOM_FILL_MAX, bytes.byteLength)));
  }
}
