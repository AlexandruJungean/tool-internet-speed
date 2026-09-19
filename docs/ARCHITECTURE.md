# Architecture

## Runtime

```text
Browser `https://speed.alexjungean.com/`
  -> Start
  -> POST /session (Worker + KV)
  -> GET /down (session check, then 25 MiB static asset)
  -> POST /up (session check, stream-discard 1 MiB posts, 5 MiB cap)
  -> GET /ping × 7 (HTTP RTT; first sample discarded)
  -> render download Mbps + upload Mbps + latency ms
```

The Worker script lives in `worker/`. Download is a 25 MiB static asset
behind `/session`. Upload is a 1 MiB discard so it stays inside Free 10 ms
CPU. The live `workers.dev` URL serves `/health`, `/session`, `/down`, and
`/ping`. `/up` is in this repo; the live Worker version is still pre-`/up`
until `npm run worker:deploy`.

## Why not Netlify Functions for throughput

Functions have short timeouts and small bodies. They cannot host a serious
download/upload test. UI can live on Netlify; bytes must not.

## Measurement host

**Picked: Cloudflare Worker.** VPS and download-only CDN are rejected for
MVP. Contract, caps, and cost:
[MEASUREMENT-CONTRACT.md](MEASUREMENT-CONTRACT.md).

Current origin: `https://speed-measure.alexandrujungean.workers.dev`.
Planned vanity (postponed): `https://speed-measure.alexjungean.com`.
Cloudflare Add a site rejects subdomains; do not onboard `alexjungean.com`.
UI origin stays `https://speed.alexjungean.com` on Netlify.

Dashboard clicks: [CLOUDFLARE-SETUP.md](CLOUDFLARE-SETUP.md).

## Rate limits and cost

A public speed test is an egress amplifier. Free revision: 25 MiB static
download / 8 s, 1 MiB upload posts (5 MiB cap), hashed-IP daily cap (default
5; Worker var `DAILY_TESTS_PER_IP`), fail closed. No Workers Paid.
See [MEASUREMENT-CONTRACT.md](MEASUREMENT-CONTRACT.md).

## Independence

No shared auth with other Jungean tools. No accounts in MVP.
