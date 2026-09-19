import { UPLOAD_REQUEST_MAX_BYTES } from "./constants";

function tooLarge(): Response {
  return new Response(JSON.stringify({ error: "payload_too_large" }), {
    status: 413,
    headers: { "Content-Type": "application/json" },
  });
}

function empty(): Response {
  return new Response(null, {
    status: 204,
    headers: { "Cache-Control": "no-store, no-cache" },
  });
}

/**
 * Stream-discard the upload body. Never arrayBuffer() / text().
 * 1 MiB max so discard stays inside the Free 10 ms CPU budget.
 */
export async function discardUpload(
  request: Request,
  maxBytes = UPLOAD_REQUEST_MAX_BYTES,
): Promise<Response> {
  const declared = request.headers.get("Content-Length");
  if (declared !== null && declared !== "") {
    if (!/^(0|[1-9]\d*)$/.test(declared)) {
      try {
        await request.body?.cancel();
      } catch {
        // Body may already be closed.
      }
      return new Response(JSON.stringify({ error: "bad_request" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }
    const n = Number(declared);
    if (n > maxBytes) {
      try {
        await request.body?.cancel();
      } catch {
        // Body may already be closed.
      }
      return tooLarge();
    }
  }

  const body = request.body;
  if (!body) {
    return empty();
  }

  const reader = body.getReader();
  let received = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      received += value?.byteLength ?? 0;
      if (received > maxBytes) {
        try {
          await reader.cancel();
        } catch {
          // Stream may already be cancelled.
        }
        return tooLarge();
      }
    }
  } finally {
    try {
      reader.releaseLock();
    } catch {
      // Lock may already be released.
    }
  }

  return empty();
}
