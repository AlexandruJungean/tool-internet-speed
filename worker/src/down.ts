import { DOWNLOAD_JS_COPY_MAX_BYTES, DOWNLOAD_MAX_BYTES, WARMUP_DOWNLOAD_BYTES } from "./constants";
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

/** JS copy only for small bodies when Range is ignored. Do not use this for the 3 MiB warmup. */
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

  const ranged = asset.status === 206;
  if (bytes < DOWNLOAD_MAX_BYTES && !ranged) {
    // Static assets often answer Range with 200 and no Content-Length. Copying
    // the 3 MiB warmup in this isolate can exceed the Free 10 ms CPU cap, so
    // hand the asset stream through and let the client stop. Larger partials
    // stay 503 — do not read tens of MiB here.
    if (bytes <= DOWNLOAD_JS_COPY_MAX_BYTES) {
      return new Response(limitBytes(asset.body, bytes), { status: 200, headers: downloadHeaders(bytes) });
    }
    if (bytes > WARMUP_DOWNLOAD_BYTES) {
      try {
        await asset.body.cancel();
      } catch {
        // Best effort; do not copy tens of MiB in JS on Free.
      }
      return unavailableResponse();
    }
    return new Response(asset.body, { status: 200, headers: downloadHeaders(DOWNLOAD_MAX_BYTES) });
  }

  return new Response(asset.body, { status: 200, headers: downloadHeaders(bytes) });
}
