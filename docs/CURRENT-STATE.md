# Current state

**Date:** 2026-09-19
**Stage:** Phase 0.5 shared chrome scaffolded; no measurement host

| Item | Status |
|---|---|
| GitHub | private `AlexandruJungean/tool-internet-speed` |
| Local path | `~/projects/tool-internet-speed` |
| origin | `https://github.com/AlexandruJungean/tool-internet-speed.git` |
| Suite chrome | copied from `tool-compression` (`SiteHeader`, `SiteFooter`, `.page-shell` 113.75rem, tokens, Clash Display + Inter, logos) |
| App | Next.js 16 App Router + Tailwind 4 static export; `npm run dev` at `http://localhost:3000` |
| Homepage | `h1.sr-only` + idle hint. No Start, no live test |
| Legal | `/privacy`, `/terms`, `/cookies`, `/legal` |
| Measurement contract | [MEASUREMENT-CONTRACT.md](MEASUREMENT-CONTRACT.md) — unchanged |
| Measurement host | not provisioned (needs approval) |
| Netlify / DNS | not provisioned |
| Production URL | planned `https://speed.alexjungean.com` |
| Measure origin | planned `https://speed-measure.alexjungean.com` |
| `/tools` | do not list until live (**Open**) |

Quality on this machine: `lint`, `typecheck`, `test` (12), `test:e2e` (6), `build` all passed. Footer contract holds on every public route. CSP `connect-src` is still `'self'` until the Worker is approved.

## Phase 0 lock (do not change without a revision)

- Host: Cloudflare Worker (VPS and download-only CDN rejected)
- Download: 50 MiB / 8 s, one stream
- Upload: 25 MiB / 8 s, sequential POSTs ≤ 8 MiB each
- Latency: HTTP RTT, 7 samples, drop first, median of 6
- Rate limit: 5 hashed-IP tests per UTC day (KV), fail closed; burst bindings on `/session` `/down` `/up` `/ping`
- Cost: Workers Paid list floor **$5/mo**; Cloudflare does not bill Worker egress
- CORS: `https://speed.alexjungean.com` and `http://localhost:3000` only

Next: Phase 1 UI + download-only against an **approved** host. Do not create the Worker, KV, or `speed-measure` DNS until that approval exists.
