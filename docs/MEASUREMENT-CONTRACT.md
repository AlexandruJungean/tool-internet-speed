# Measurement contract (Phase 0)

**Status:** Free-plan revision (2026-09-19). Download is a 25 MiB static asset. Upload waits for Paid.  
**Picked host:** Cloudflare Worker (option 1), **Workers Free**  
**Updated:** 2026-09-19  
**Pricing snapshot:** Cloudflare Workers / KV docs as of 2026-07 / 2026-04

This is the source of truth for payload sizes, duration caps, Mbps math,
latency method, rate limits, and cost. Implement these numbers.
Do not change them without a revision. Do not move `alexjungean.com`
nameservers.

## 1. Host pick

| Option | Decision | Why |
|---|---|---|
| **1. Cloudflare Worker** | **Pick** | Download is a static asset (no Worker CPU on the bytes). Upload needs Paid (10 ms Free CPU). UI DNS stays on Netlify. |
| 2. Small VPS | Rejected for MVP | Full control and a single named city, but you pay the box, patch it, terminate TLS, and eat egress after the host allotment. Revisit only if Cloudflare refuses the workload. |
| 3. Download-only CDN file | Rejected | No upload. Fails the approved MVP. |

UI stays on Netlify at `https://speed.alexjungean.com`. Bytes never run inside
a Netlify Function.

Current measurement origin:

```text
https://speed-measure.alexandrujungean.workers.dev
```

Planned vanity (postponed — Cloudflare Add a site accepts only an apex):

```text
https://speed-measure.alexjungean.com
```

Do not nest `measure.speed.alexjungean.com` under the Netlify `speed` record.
Do not connect zone `alexjungean.com` to Cloudflare.

The Worker is one host. Anycast serves the nearest Cloudflare colo. Label
results with `request.cf.colo` when present, otherwise “this Cloudflare
edge”. Example UI caveat:

> Measured to the nearest Cloudflare edge (for example IAD), not a
> multi-server ISP lab and not a certified result.

## 2. Endpoints

Only these routes. No open proxy: ignore any URL the client sends, and never
`fetch()` a caller-supplied origin.

| Method | Path | Purpose |
|---|---|---|
| `OPTIONS` | `/*` | CORS preflight. No rate-limit increment. |
| `GET` | `/health` | `204`. Uptime only. No session, no increment. |
| `POST` | `/session` | Rate-limit gate. Returns a short-lived session + colo label. |
| `GET` | `/down?bytes=N` | Stream `N` octets. Requires session. |
| `POST` | `/up` | Stream-discard the body. Requires session. |
| `GET` | `/ping` | Empty body. Requires session. HTTP RTT sample. |

`N` is an integer `1 … DOWNLOAD_MAX_BYTES`. Default `DOWNLOAD_MAX_BYTES`.
Anything else is `400`.

### Session

`POST /session` is the only place a daily test is consumed.

Response `200`:

```json
{
  "token": "<compact HMAC token>",
  "expiresAt": 1726740000,
  "colo": "IAD",
  "regionLabel": "Cloudflare edge IAD",
  "limits": {
        "downloadMaxBytes": 26214400,
    "uploadMaxBytes": 26214400,
    "phaseMaxMs": 8000,
    "testsRemainingToday": 4
  }
}
```

Token: `base64url(exp,nonce,colo,ipHash)` + HMAC-SHA256 with a Worker secret.
TTL **45 seconds**. Bind to the hashed client IP. `/down`, `/up`, and `/ping`
without a valid `Authorization: Bearer` token return `401`.

Do not store throughput next to the token, the IP, or the hash.

### Download (`/down`)

- `Content-Type: application/octet-stream`
- `Cache-Control: no-store, no-cache`
- `X-Content-Type-Options: nosniff`
- Requires a session. Do not serve `/payload.bin` on the public URL.
- Payload is a **pregenerated 25 MiB** Worker static asset (`worker/public/payload.bin`).
  Static-asset requests do not spend the 10 ms Free CPU budget. The Worker
  only verifies the session, then `ASSETS.fetch()` (Range when `N` is below
  the file size). Do not generate or copy tens of mebibytes in JavaScript.
- Stop at `N`. The client aborts at the time cap.
- Direct `GET /payload.bin` is `404`.

### Upload (`/up`)

- **Not on Workers Free.** Discarding an 8–25 MiB body can exceed 10 ms CPU.
  Phase 2 + Workers Paid, or a later shrink. Do not implement `/up` on Free.
- When Paid exists: stream `request.body` and discard it. Never
  `arrayBuffer()` / `text()`. Per request max **8 MiB**. Over = `413`. `204`
  when the stream finishes. Sequential POSTs until the upload byte cap or
  the phase time cap.

### Ping (`/ping`)

- `204` or `200` with a 0-byte body.
- No server “think” delay. Do not hit KV on this path.

### CORS

Allow only:

- `https://speed.alexjungean.com`
- `http://localhost:3000`

Methods `GET, POST, OPTIONS`. Header `Authorization, Content-Type`.
`Access-Control-Allow-Origin` is the matching origin, never `*`.
No cookies.

## 3. Caps

| Constant | Value | Role |
|---|---|---|
| `PHASE_MAX_MS` | `8_000` | Client abort for download and for upload. |
| `DOWNLOAD_MAX_BYTES` | `25 * 1024 * 1024` (25 MiB) | Static-asset clamp on `/down`. Free-plan file-size max. |
| `UPLOAD_MAX_BYTES` | `25 * 1024 * 1024` (25 MiB) | Phase 2 + Paid only. Not served on Free. |
| `UPLOAD_REQUEST_MAX_BYTES` | `8 * 1024 * 1024` (8 MiB) | Server clamp on one `/up`. |
| `WARMUP_DOWNLOAD_BYTES` | `256 * 1024` | Discarded. Not scored. |
| `WARMUP_UPLOAD_BYTES` | `64 * 1024` | Discarded. Not scored. |
| `PING_SAMPLES` | `7` | First sample discarded (warmup). |
| `SESSION_TTL_MS` | `45_000` | Covers warmup + both phases + pings. |
| `CLIENT_PHASE_TIMEOUT_MS` | `20_000` | Error if a phase has not finished. |
| `DAILY_TESTS_PER_IP` | `5` | UTC day. Fail closed. |
| `PARALLEL_STREAMS` | `1` | One download stream, sequential uploads. |

A complete **Free / Phase 1** Start uses one session and this order:

1. `POST /session`
2. Warmup `/down?bytes=262144` (discarded)
3. Measurement `/down` (abort at `PHASE_MAX_MS` or when `DOWNLOAD_MAX_BYTES` arrive)

Upload and the remaining pings wait for Phase 2. A second Start opens a new
session and **replaces** the previous numbers. Do not average runs.

Single-stream TCP will under-read some multi-gigabit paths. **25 MiB**
finishes in well under a second above ~250 Mbps, so the number is noisier
than a 50 MiB Paid stream. That is an accepted Free-plan limit. Say so in
the UI.

Worker static assets allow **25 MiB per file** on Free and Paid. Requests to
those assets do not count against the 10 ms CPU cap. Free is **100,000
Worker requests / day** (session, health, and the `/down` gate). Static
bytes themselves are not billed as Worker CPU.

Workers Paid ($5/mo) is postponed. It is required for a 50 MiB generated
stream and for a serious `/up`. Do not raise CPU limits.

## 4. Mbps formula

Use **SI megabits** (1 Mbps = 1,000,000 bit/s), not mebibits.

```text
throughputMbps = (bytes * 8) / (elapsedSeconds * 1_000_000)
```

`bytes` is the count the client actually transferred after warmup, including
only body octets (not TLS/HTTP headers).

`elapsedSeconds` is wall time for that phase:

| Phase | Start | End |
|---|---|---|
| Download | first body chunk (`tFirst`) | last chunk or abort (`tEnd`) |
| Upload | `fetch` start (`t0`) | response headers (`tEnd`) |

If download never yields a first chunk, fail that phase (timeout / blocked).
Do not fall back to “0 Mbps”.

Display one decimal (example `94.3 Mbps`). Keep full precision in tests.

### Fixtures (unit tests, no network)

| bytes | elapsedSeconds | Mbps |
|---|---|---|
| `12_500_000` | `1` | `100` |
| `1_250_000` | `1` | `10` |
| `52_428_800` | `8` | `52.4288` |
| `0` | `1` | invalid (do not report) |
| `12_500_000` | `0` | invalid (do not report) |

## 5. Latency method: HTTP RTT

**HTTP RTT, not WebSocket.**

WebSocket would be one billed request plus extra client state, and we do not
need a persistent channel. Small HTTP GETs match the rest of the host and
are enough for a personal ping number.

For each `/ping`:

1. Prefer `PerformanceResourceTiming`:
   `rttMs = responseStart - requestStart` (TTFB).
2. If that entry is missing, use
   `rttMs = performance.now() after headers − performance.now() before fetch`.

Collect 7 samples. Discard the first. **Latency** is the median of the
remaining 6, displayed as an integer millisecond.

**Jitter** (optional, same samples): mean consecutive absolute difference

```text
jitterMs = mean(|s[i] − s[i−1]|) for i in 1..n−1
```

Show jitter only when at least two scored samples exist. Do not invent ISP
or Wi-Fi diagnoses from it.

## 6. Rate limits (fail closed)

Anonymous tool, so the actor is the client IP. Cloudflare’s Rate Limiting
API [discourages raw IPs](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/)
because of CGNAT; one mobile network may share a bucket. Accept that for
MVP. Still hash before storage.

Read `CF-Connecting-IP` only inside the Worker. Key:

```text
ipHash = hex(HMAC-SHA256(RATE_LIMIT_SALT, ip))[:32]
```

Never write the raw IP to KV, logs, analytics, git, or support dumps. Never
store Mbps/ms next to `ipHash`.

### Layers

| Layer | Mechanism | Rule |
|---|---|---|
| Daily tests | Workers KV | `rl:v1:{YYYY-MM-DD}:{ipHash}` count. Max **5** successful `/session` per UTC day. `expirationTtl` 172800. |
| Burst sessions | Rate Limiting binding | **2** `limit()` per **60 s** per `ipHash` on `/session`. |
| Download burst | Rate Limiting binding | **4** `/down` per **60 s** per `ipHash`. |
| Upload burst | Rate Limiting binding | **6** `/up` per **60 s** per `ipHash`. |
| Ping burst | Rate Limiting binding | **20** `/ping` per **60 s** per `ipHash`. |
| Bytes / time | constants in §3 | Enforced even when rate limit allows the request. |

The Rate Limiting binding is **per Cloudflare location**, windows **10 or
60 seconds only**, and eventually consistent. It cannot express “5 per day”.
KV is the daily source of truth.

On `/session`:

1. If burst `limit()` fails → `429` + `Retry-After: 60`.
2. If KV get/put throws → `503`. **Fail closed.** Do not issue a token.
3. If count ≥ 5 → `429` + `Retry-After` until next UTC midnight.
4. Else increment and issue the token.

Do not increment the daily count for warmup-only traffic or for `/health`.

### Client errors

| Condition | UI state |
|---|---|
| `429` daily | `rate-limited` — try tomorrow |
| `429` burst | `rate-limited` — wait and retry Start |
| `401` / expired session | restart Start (new session) |
| Abort / `CLIENT_PHASE_TIMEOUT_MS` | `error` — timeout |
| Failed CORS / blocked Worker / 1102 | `error` — blocked |
| KV/`503` | `error` — cap check failed (same as fail closed) |

## 7. Cost note

Sources:

- [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) (updated 2026-07-07)
- [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) (updated 2026-09-05)
- [KV pricing](https://developers.cloudflare.com/kv/platform/pricing/) (updated 2026-04-21)

**This revision stays on Workers Free ($0).** Free includes 100,000 Worker
requests / day and 10 ms CPU per invocation. Static-asset bytes are not
Worker CPU. KV Free is enough for a hashed daily counter.

Workers Paid is **$5 / month per account** if we later want a 50 MiB
generated `/down` or a real `/up`. Included then: 10 million requests, 30
million CPU-ms, 10 million KV reads, 1 million KV writes.

**Cloudflare does not bill Workers data transfer (egress) or throughput.**
That is the list-price fact. Caps in §3 and §6 still exist for acceptable
use: a public 25 MiB file can be fetched outside `/session`. The Worker
must 404 `/payload.bin` and require a session on `/down`.

### Requests per Start

Phase 1 on Free: about **3** Worker invocations (1 session, 2 downloads).
OPTIONS and `/health` extra. A later full Start is about **12**.

| Volume | Tests / month | Requests (×12) | KV writes (×1 `/session`) | Estimated bill |
|---|---|---|---|---|
| Solo / household | 150 | 1.8k | 150 | **$5** (floor) |
| Light public (100 IPs × 5/day) | 15k | 180k | 15k | **$5** |
| Busy public (1k IPs × 5/day) | 150k | 1.8M | 150k | **$5** |
| Uncapped abuse | unbounded | can exit the included 10M | can exit 1M writes | requests + KV + fair-use risk |

CPU stays in the included 30M ms if `/down` reuses a 64 KiB buffer (expect
low tens of milliseconds per stream, not seconds). Do not generate fresh
random for every chunk.

Worst-case payload per allowed UI test on Free: **25 MiB down**. At the
daily cap that is **125 MiB / IP / day** through `/down`. Direct fetches of
a leaked asset path are the residual abuse case — hence the 404 on
`/payload.bin`.

### What is already on the account vs later

Already: Worker `speed-measure` (Hello World), KV `speed-measure-rl` (bind
`RL`), secrets `RATE_LIMIT_SALT` and `SESSION_HMAC_KEY` in the dashboard.
See [CLOUDFLARE-SETUP.md](CLOUDFLARE-SETUP.md).

Still needed before a real `/down`:

1. `npm run worker:assets` (writes gitignored `payload.bin`).
2. Put the KV id in `worker/wrangler.jsonc`.
3. `npm run worker:deploy`. Rate Limiting bindings go in wrangler.
4. Vanity `speed-measure.alexjungean.com` stays postponed.
5. Workers Paid only if we later want upload or a 50 MiB generated stream.

No Netlify throughput, no second region, no paid origin egress.

## 8. Privacy and claims

- Results are browser measurements to this Worker. No ISP name, no VPN flag,
  no neighbor comparison, no Ookla/certification language.
- No third-party script receives samples.
- Fixture tests only in CI. No live unbounded speed test in CI.

## 9. Out of this contract

Listing on `alexjungean.com/tools` waits until Start is live. Chrome and
the Netlify UI already exist. See
[IMPLEMENTATION-PLAN.md](../IMPLEMENTATION-PLAN.md).
