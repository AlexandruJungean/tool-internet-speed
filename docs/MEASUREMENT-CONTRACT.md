# Measurement contract

**Status:** Free-only revision (2026-09-19). 25 MiB static download + 1 MiB upload posts. No Workers Paid.  
**Host:** Cloudflare Worker, **Workers Free**  
**Updated:** 2026-09-19 (3 MiB + discarded 25 MiB download warmup, upload until 8 s / 48 MiB)  
**Pricing snapshot:** Cloudflare Workers / KV docs as of 2026-07 / 2026-04

This is the source of truth for payload sizes, duration caps, Mbps math,
latency method, rate limits, and cost. Do not change them without a revision.
Do not move `alexjungean.com` nameservers.

## 1. Host pick

| Option | Decision | Why |
|---|---|---|
| **1. Cloudflare Worker** | **Pick** | Download is a static asset (no Worker CPU on the bytes). Upload is a **1 MiB** stream-discard so it stays inside Free 10 ms CPU. UI DNS stays on Netlify. |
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

> Measured to the nearest Cloudflare edge (for example IAD). Scored 25 MiB
> download after a 3 MiB warmup and one discarded 25 MiB lap. Sequential
> 1 MiB HTTP upload posts until 8 s or 48 MiB. Upload Mbps sums those
> posts, not the gaps between them. Not a multi-server ISP lab and not a
> certified result.

## 2. Endpoints

Only these routes. No open proxy: ignore any URL the client sends, and never
`fetch()` a caller-supplied origin.

| Method | Path | Purpose |
|---|---|---|
| `OPTIONS` | `/*` | CORS preflight. No rate-limit increment. |
| `GET` | `/health` | `204`. Uptime only. No session, no increment. |
| `POST` | `/session` | Rate-limit gate. Returns a short-lived session + colo label. |
| `GET` | `/down?bytes=N` | Stream `N` octets. Requires session. |
| `POST` | `/up` | Stream-discard the body (max 1 MiB). Requires session. |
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
    "uploadMaxBytes": 50331648,
    "uploadRequestMaxBytes": 1048576,
    "phaseMaxMs": 8000,
    "testsRemainingToday": 4
  }
}
```

Token: `base64url(exp,nonce,colo,ipHash)` + HMAC-SHA256 with a Worker secret.
TTL **90 seconds**. Bind to the hashed client IP. `/down`, `/up`, and `/ping`
without a valid `Authorization: Bearer` token return `401`.

A successful `/session` consumes one daily test immediately. Later `/down`,
`/up`, or `/ping` failures do not refund the slot. `SESSION_RL` is **2**
`limit()` per **60 s** on `/session` — one Start plus a retry in the same
minute. `/down`, `/up`, and `/ping` are gated by the session token, byte
caps, and the 90 s TTL. There are no per-route Rate Limiting bindings.

Do not store throughput next to the token, the IP, or the hash.

### Download (`/down`)

- `Content-Type: application/octet-stream`
- `Cache-Control: no-store, no-cache`
- `X-Content-Type-Options: nosniff`
- Requires a session. Do not serve `/payload.bin` on the public URL.
- Payload is a **pregenerated 25 MiB** Worker static asset (`worker/public/payload.bin`).
  Bytes are CSPRNG-filled (no repeated 64 KiB block) so a compressing hop
  cannot inflate Mbps.
  Static-asset requests do not spend the 10 ms Free CPU budget. The Worker
  only verifies the session, then `ASSETS.fetch()` (Range when `N` is below
  the file size). If the asset returns `206`, pass the body through. Assets
  often answer Range with `200` and no `Content-Length`. JS `limitBytes` is
  only a fallback for `N ≤ DOWNLOAD_JS_COPY_MAX_BYTES` (256 KiB). The 3 MiB
  warmup is not copied in the isolate: the Worker returns the asset stream
  and the client stops after 3 MiB. `N` above the warmup without `206` is
  `503`.
- Stop at `N`. The client aborts at the time cap.
- Direct `GET /payload.bin` is `404`.

### Upload (`/up`)

- **On Workers Free.** Discarding 8–25 MiB in one request can exceed 10 ms
  CPU. The Free shrink is **1 MiB per POST**. Sequential POSTs until
  `UPLOAD_MAX_BYTES` (48 MiB) or the 8 s phase time cap. Do not add Workers
  Paid for this.
- Stream `request.body` and discard it. Never `arrayBuffer()` / `text()`.
- Client fills each POST with `crypto.getRandomValues` (not zeros) so a
  compressing hop cannot inflate Mbps.
- `Content-Length` or received bytes over `UPLOAD_REQUEST_MAX_BYTES` → `413`.
- `204` when the stream finishes.

### Ping (`/ping`)

- `204` or `200` with a 0-byte body.
- No server “think” delay. Do not hit KV on this path.
- Echo `Timing-Allow-Origin` for the allowed `Origin` so
  `responseStart − requestStart` is visible cross-origin. Never `*`.

### CORS

Allow only:

- `https://speed.alexjungean.com`
- `https://speed-alexjungean.netlify.app` (default Netlify host)
- `http://localhost:3000` (not `127.0.0.1`)
- Deploy Preview / branch deploys:
  `https://<label>--speed-alexjungean.netlify.app`

Methods `GET, POST, OPTIONS`. Header `Authorization, Content-Type`.
`Access-Control-Allow-Origin` and `Timing-Allow-Origin` are the matching
origin, never `*`. No cookies.

## 3. Caps

| Constant | Value | Role |
|---|---|---|
| `PHASE_MAX_MS` | `8_000` | Client abort for download and for upload. |
| `DOWNLOAD_MAX_BYTES` | `25 * 1024 * 1024` (25 MiB) | Static-asset clamp on `/down`. Free-plan file-size max. |
| `UPLOAD_MAX_BYTES` | `48 * 1024 * 1024` (48 MiB) | Client cap across sequential `/up` POSTs (1 discarded 1 MiB warmup + up to 48 scored). 8 s usually wins first on home uploads. |
| `UPLOAD_REQUEST_MAX_BYTES` | `1 * 1024 * 1024` (1 MiB) | Server clamp on one `/up`. Keeps discard inside 10 ms CPU. |
| `WARMUP_DOWNLOAD_BYTES` | `3 * 1024 * 1024` (3 MiB) | Discarded BDP-scale warmup. Not scored. |
| `DOWNLOAD_WARMUP_LAPS` | `1` | Extra discarded full-size `/down` before the scored 25 MiB. |
| `DOWNLOAD_JS_COPY_MAX_BYTES` | `256 * 1024` | Worker JS-copy fallback only. Do not raise with the 3 MiB warmup. |
| `WARMUP_UPLOAD_BYTES` | `1 * 1024 * 1024` (1 MiB) | Discarded. Not scored. |
| `PING_SAMPLES` | `5` | First sample discarded (warmup). Median of the remaining 4. |
| `SESSION_TTL_MS` | `90_000` | Covers 4 × `CLIENT_PHASE_TIMEOUT_MS` (80 s) plus 10 s slack. |
| `CLIENT_PHASE_TIMEOUT_MS` | `20_000` | Error if a phase has not finished. |
| `DAILY_TESTS_PER_IP` | `5` (Worker var may be **1–5**, never higher) | UTC day. Fail closed. Worker env `DAILY_TESTS_PER_IP` (wrangler `vars`). Above 5, missing, or junk → 5. Do not raise to appear generous. Netlify env does not apply. |
| `PARALLEL_STREAMS` | `1` | One download stream, sequential uploads. |

A complete **Free** Start uses one session and this order:

1. `POST /session`
2. Warmup `GET /down?bytes=` the full 25 MiB asset (no Range). The client
   discards the first 3 MiB and cancels. Do not request `bytes=3145728`:
   that partial is what the asset host answers with `200`, and slicing it
   in the Worker can exceed the Free CPU cap.
3. Discarded warmup lap `/down` 25 MiB (abort at `PHASE_MAX_MS`)
4. Measurement `/down` 25 MiB (abort at `PHASE_MAX_MS` or when `DOWNLOAD_MAX_BYTES` arrive)
5. Warmup `POST /up` 1 MiB (discarded)
6. Sequential `POST /up` 1 MiB until `UPLOAD_MAX_BYTES` or `PHASE_MAX_MS`. An in-flight POST is aborted at the phase cap and is not scored.
7. `GET /ping` × 5 (first discarded)

A second Start opens a new session and **replaces** the previous numbers. Do
not average runs.

Single-stream TCP will under-read some multi-gigabit paths. The 3 MiB
warmup plus one discarded 25 MiB lap open the congestion window before the
scored 25 MiB. Upload keeps posting 1 MiB until **8 s** or **48 MiB**.
Gigabit paths can still finish the scored download in well under 8 s. That
is an accepted Free-plan limit. Say so in the UI.

Worker static assets allow **25 MiB per file** on Free and Paid. Requests to
those assets do not count against the 10 ms CPU cap. Free is **100,000
Worker requests / day** (session, health, `/down` gate, `/up`, `/ping`).
Static bytes themselves are not billed as Worker CPU.

Do not add Workers Paid. Do not raise CPU limits. Do not grow `/up` past
1 MiB per request without a contract revision and a CPU measurement.

## 4. Mbps formula

Use **SI megabits** (1 Mbps = 1,000,000 bit/s), not mebibits.

```text
throughputMbps = (bytes * 8) / (elapsedSeconds * 1_000_000)
```

`bytes` is the count the client actually transferred after warmup, including
only body octets (not TLS/HTTP headers).

`elapsedSeconds` for download is wall time for that phase. For upload it is
the **sum of each scored POST** (`response headers − fetch start`). Gaps
between sequential HTTP posts (random fill, next handshake) are not scored.
The 8 s phase cap is still wall time from the first scored fetch.

| Phase | Start | End |
|---|---|---|
| Download | first body chunk (`tFirst`) | last chunk or abort (`tEnd`) |
| Upload | sum of scored POST durations | abort an in-flight POST at the wall-clock phase cap; do not score it |

If download never yields a first chunk, fail that phase (timeout / blocked).
If upload never completes a scored POST, fail that phase. Do not fall back
to “0 Mbps”.

Display one decimal (example `94.3 Mbps`). Keep full precision in tests.

### Fixtures (unit tests, no network)

| bytes | elapsedSeconds | Mbps |
|---|---|---|
| `12_500_000` | `1` | `100` |
| `1_250_000` | `1` | `10` |
| `1_048_576` | `1` | `8.388608` |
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

Collect 5 samples. Discard the first. **Latency** is the median of the
remaining 4, displayed as an integer millisecond.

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
| Daily tests | Workers KV | One key per IP per UTC day: `rl:{YYYY-MM-DD}:{ipHash}`. GET the integer, increment, PUT. Max **5** successful `/session` per UTC day. Worker var may be 1–5; above 5 is ignored. Do not raise to appear generous (Usage → Upgrade). No `list`. A race may overshoot by 1 (last write wins). `expirationTtl` 172800. |
| Burst sessions | Rate Limiting binding `SESSION_RL` | **2** `limit()` per **60 s** per `ipHash` on `/session`. Only Rate Limiting binding. |
| Bytes / time | constants in §3 | Enforced even when the session burst allows `/session`. |

The Rate Limiting binding is **per Cloudflare location**, windows **10 or
60 seconds only**, and eventually consistent. It cannot express “5 per day”.
KV is the daily source of truth.

On `/session`:

1. If burst `limit()` fails → `429` + `Retry-After: 60`.
2. If KV get/put throws or the stored value is not an integer → `503`. **Fail closed.** Do not issue a token.
3. If the counter is already at the cap → `429` + `Retry-After` until next UTC midnight.
4. Else PUT `n+1` on `rl:{day}:{ipHash}` and issue a token. This burns the daily test even if a later phase fails.

Do not increment the daily count for `/down`, `/up`, `/ping`, warmup-only traffic, or `/health`.

### Client errors

| Condition | UI state |
|---|---|
| `429` daily | `rate-limited` — try tomorrow |
| `429` burst | `rate-limited` — wait and retry Start |
| `401` / expired session | restart Start (new session). Do not auto-retry `/session`. |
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
Worker CPU. KV Free is 100,000 reads / day and **1,000 writes / day**.
One Start is 1 write (no list). That write quota is the first global wall
(~1,000 tests / day), not the 100,000 Worker requests.

Do **not** upgrade to Workers Paid ($5 / month per account). Paid is not
required for the 25 MiB static `/down` or for 1 MiB `/up` discards.

**Cloudflare does not bill Workers data transfer (egress) or throughput.**
That is the list-price fact. Caps in §3 and §6 still exist for acceptable
use: a public 25 MiB file can be fetched outside `/session`. The Worker
must 404 `/payload.bin` and require a session on `/down`.

### Requests per Start

One Free Start is **11** Worker invocations plus scored `/up` posts (1
session, 3 downloads, 1 upload warmup, up to 48 scored uploads, 5 pings).
Worst case **58**. OPTIONS and `/health` extra.

| Volume | Tests / month | Requests (≤58) | KV writes (×1 `/session`) | Estimated bill |
|---|---|---|---|---|
| Solo / household | 150 | 8.7k | 150 | **$0** |
| Light public (100 IPs × 5/day) | 15k | 870k | 15k | **$0** (under 1,000 KV writes/day) |
| Busy public (1k IPs × 5/day) | 150k | 8.7M | 150k | **$0** until 1,000 KV writes/day or 100k requests/day, then 503 / 1027 |
| Uncapped abuse | unbounded | can hit 100k requests/day | hits 1,000 writes/day | fail closed; no Paid bill |

Worst-case payload per allowed UI test: **53 MiB down** (3 + 25 + 25) **+
48 MiB up**. At the daily cap of 5 that is **265 MiB down + 240 MiB
up / IP / day**. A cap of 50 would be 10× that and 10× the KV writes per
IP — do not raise `DAILY_TESTS_PER_IP` to appear generous. Direct fetches
of a leaked asset path are the residual abuse case — hence the 404 on
`/payload.bin`.

### What is already on the account vs later

Worker `speed-measure`, KV `speed-measure-rl` (bind `RL`, id in
`worker/wrangler.jsonc`), and secrets `RATE_LIMIT_SALT` + `SESSION_HMAC_KEY`
are on the account. Live route status:
[CURRENT-STATE.md](CURRENT-STATE.md). After Worker changes, re-run
`npm run worker:deploy` (regenerates gitignored `payload.bin`). Vanity
`speed-measure.alexjungean.com` stays postponed.

No Workers Paid, no Netlify throughput, no second region, no paid origin
egress.

## 8. Privacy and claims

- Results are browser measurements to this Worker. No ISP name, no VPN flag,
  no neighbor comparison, no Ookla/certification language.
- No third-party script receives samples.
- Fixture tests only in CI. No live unbounded speed test in CI.

## 9. Out of this contract

Publish status: [CURRENT-STATE.md](CURRENT-STATE.md). Suite index row:
[SEO-AND-CONTENT.md](SEO-AND-CONTENT.md).
