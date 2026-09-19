import { CHUNK_BYTES, DOWNLOAD_MAX_BYTES } from "./constants";

let isolateBuffer: Uint8Array | null = null;

export function resetIsolateBuffer(): void {
  isolateBuffer = null;
}

function chunkBuffer(): Uint8Array {
  if (!isolateBuffer) {
    isolateBuffer = crypto.getRandomValues(new Uint8Array(CHUNK_BYTES));
  }
  return isolateBuffer;
}

export function parseDownloadBytes(raw: string | null): number | null {
  if (raw === null) {
    return DOWNLOAD_MAX_BYTES;
  }
  if (!/^[1-9]\d*$/.test(raw)) {
    return null;
  }
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < 1 || value > DOWNLOAD_MAX_BYTES) {
    return null;
  }
  return value;
}

export function downloadStream(totalBytes: number): ReadableStream<Uint8Array> {
  const source = chunkBuffer();
  let sent = 0;

  return new ReadableStream({
    pull(controller) {
      const remaining = totalBytes - sent;
      if (remaining <= 0) {
        controller.close();
        return;
      }
      if (remaining >= source.byteLength) {
        controller.enqueue(source);
        sent += source.byteLength;
        return;
      }
      controller.enqueue(source.subarray(0, remaining));
      sent += remaining;
      controller.close();
    },
  });
}

export function downloadResponse(totalBytes: number): Response {
  return new Response(downloadStream(totalBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/octet-stream",
      "Cache-Control": "no-store, no-cache",
      "X-Content-Type-Options": "nosniff",
      "Content-Length": String(totalBytes),
    },
  });
}
