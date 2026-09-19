import { ALLOWED_ORIGINS, CORS_HEADERS, CORS_METHODS } from "./constants";

export function allowedOrigin(origin: string | null): string | null {
  if (!origin) {
    return null;
  }
  return (ALLOWED_ORIGINS as readonly string[]).includes(origin) ? origin : null;
}

export function corsHeaders(origin: string | null): Headers {
  const headers = new Headers();
  if (origin) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Vary", "Origin");
    headers.set("Access-Control-Allow-Methods", CORS_METHODS);
    headers.set("Access-Control-Allow-Headers", CORS_HEADERS);
    headers.set("Access-Control-Max-Age", "86400");
  }
  return headers;
}

export function withCors(response: Response, origin: string | null): Response {
  const headers = new Headers(response.headers);
  const extra = corsHeaders(origin);
  extra.forEach((value, key) => {
    headers.set(key, value);
  });
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
