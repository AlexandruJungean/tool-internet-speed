/** Median of scored HTTP RTT samples. Contract §5. */
export function medianRttMs(samples: number[]): number {
  if (samples.length === 0) {
    throw new Error("median requires at least one sample");
  }
  const sorted = [...samples].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const high = sorted[mid];
  if (high === undefined) {
    throw new Error("median requires at least one sample");
  }
  if (sorted.length % 2 === 0) {
    const low = sorted[mid - 1];
    if (low === undefined) {
      throw new Error("median requires at least one sample");
    }
    return (low + high) / 2;
  }
  return high;
}

/** Mean consecutive absolute difference. Null unless at least two samples. */
export function jitterMs(samples: number[]): number | null {
  if (samples.length < 2) {
    return null;
  }
  let sum = 0;
  for (let i = 1; i < samples.length; i += 1) {
    const current = samples[i];
    const previous = samples[i - 1];
    if (current === undefined || previous === undefined) {
      continue;
    }
    sum += Math.abs(current - previous);
  }
  return sum / (samples.length - 1);
}

export function displayLatencyMs(samples: number[]): number {
  return Math.round(medianRttMs(samples));
}
