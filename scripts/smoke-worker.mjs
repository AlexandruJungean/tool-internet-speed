const DEFAULT_ORIGIN = "https://speed-measure.alexandrujungean.workers.dev";
const origin = (process.env.NEXT_PUBLIC_SPEED_MEASUREMENT_BASE_URL?.trim() || DEFAULT_ORIGIN).replace(/\/$/, "");

async function check(name, url, init, expected) {
  const response = await fetch(url, init);
  if (response.status !== expected) {
    throw new Error(`${name}: expected ${expected}, got ${response.status} (${url})`);
  }
  console.log(`ok ${name} → ${response.status}`);
}

await check("GET /health", `${origin}/health`, { method: "GET" }, 204);
await check(
  "POST /up without session",
  `${origin}/up`,
  {
    method: "POST",
    headers: { "Content-Type": "application/octet-stream" },
    body: "x",
  },
  401,
);
console.log(`worker smoke passed (${origin})`);
