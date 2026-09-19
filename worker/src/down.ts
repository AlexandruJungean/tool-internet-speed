import { DOWNLOAD_MAX_BYTES } from "./constants";
import { unavailableResponse } from "./rate-limit";
import type { Env } from "./types";

export const PAYLOAD_ASSET = "/payload.bin";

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

function downloadHeaders(totalBytes: number): Headers {
  return new Headers({
    "Content-Type": "application/octet-stream",
    "Cache-Control": "no-store, no-cache",
    "X-Content-Type-Options": "nosniff",
    "Content-Length": String(totalBytes),
  });
}

/** Cap a stream in JS only when N is below the static file (warmup). Full-file /down must not copy bytes. */
export function limitBytes(source: ReadableStream<Uint8Array>, max: number): ReadableStream<Uint8Array> {
  const reader = source.getReader();
  let sent = 0;

  return new ReadableStream({
    async pull(controller) {
      if (sent >= max) {
        await reader.cancel();
        controller.close();
        return;
      }
      const { done, value } = await reader.read();
      if (done || !value) {
        controller.close();
        return;
      }
      const need = max - sent;
      if (value.byteLength <= need) {
        controller.enqueue(value);
        sent += value.byteLength;
        return;
      }
      controller.enqueue(value.subarray(0, need));
      sent = max;
      await reader.cancel();
      controller.close();
    },
    cancel() {
      return reader.cancel();
    },
  });
}

export async function downloadFromAsset(env: Env, bytes: number): Promise<Response> {
  if (!env.ASSETS) {
    return unavailableResponse();
  }

  const headers = new Headers();
  if (bytes < DOWNLOAD_MAX_BYTES) {
    headers.set("Range", `bytes=0-${bytes - 1}`);
  }

  let asset: Response;
  try {
    asset = await env.ASSETS.fetch(new Request(`https://assets.local${PAYLOAD_ASSET}`, { headers }));
  } catch {
    return unavailableResponse();
  }

  if ((!asset.ok && asset.status !== 206) || !asset.body) {
    return unavailableResponse();
  }

  const body = bytes < DOWNLOAD_MAX_BYTES ? limitBytes(asset.body, bytes) : asset.body;
  return new Response(body, { status: 200, headers: downloadHeaders(bytes) });
}
