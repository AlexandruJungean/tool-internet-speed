/** SI megabits: 1 Mbps = 1,000,000 bit/s. See docs/MEASUREMENT-CONTRACT.md §4. */
export function throughputMbps(bytes: number, elapsedSeconds: number): number {
  if (!Number.isFinite(bytes) || !Number.isFinite(elapsedSeconds) || bytes <= 0 || elapsedSeconds <= 0) {
    throw new Error("invalid throughput sample");
  }
  return (bytes * 8) / (elapsedSeconds * 1_000_000);
}

export function formatMbps(mbps: number): string {
  return mbps.toFixed(1);
}
