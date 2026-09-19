# Current state

**Date:** 2026-09-19
**Stage:** Phase 1 implemented in this tree (Start + download-only). Worker Hello World is not replaced until `npm run worker:deploy`. Production UI is still Phase 0.5 chrome until a Netlify publish.

| Item | Status |
|---|---|
| GitHub | private `AlexandruJungean/tool-internet-speed` |
| Local path | `~/projects/tool-internet-speed` |
| origin | `https://github.com/AlexandruJungean/tool-internet-speed.git` |
| Suite chrome | copied from `tool-compression` |
| App | Next.js 16 static export; homepage is `h1.sr-only` + Start + download-only |
| Worker code | `worker/` — `/health`, `/session`, `/down`, CORS, KV daily cap, burst bindings |
| Netlify site | `speed-alexjungean` (`d83091cf-ae85-453a-8c5e-1bb0f66b819d`) |
| Production URL | `https://speed.alexjungean.com` |
| Default host URL | `https://speed-alexjungean.netlify.app` |
| Published deploy | `6aae65037a3d3dcb00bf8137` (Phase 0.5 chrome; Start not live yet) |
| Env vars in Netlify | none (UI defaults to the workers.dev origin; optional `NEXT_PUBLIC_SPEED_MEASUREMENT_BASE_URL`) |
| Git-triggered builds | not connected |
| Measurement host | Hello World still at `https://speed-measure.alexandrujungean.workers.dev` until deploy |
| Worker / KV / secrets | `speed-measure` / `speed-measure-rl` as `RL` / `RATE_LIMIT_SALT` + `SESSION_HMAC_KEY` |
| Workers Paid | confirm in dashboard (Free cannot stream `/down`) |
| Vanity measure host | postponed |
| Search Console | DNS TXT present on `speed.alexjungean.com`; Verify + sitemap still need the Google UI |
| `/tools` | do not list until Start is live on production (**Open**) |

## Production evidence

| Check | Result |
|---|---|
| `https://speed.alexjungean.com` | 200, title `Internet Speed Test - Tool - by Alexandru Jungean` |
| Canonical / sitemap | `https://speed.alexjungean.com` and `/privacy` `/terms` `/cookies` `/legal` |
| `robots.txt` | `Allow: /` + sitemap URL |
| HTTP → HTTPS | 301 to `https://speed.alexjungean.com/` |
| Security headers | CSP (connect-src now includes the Worker origin in this tree), `nosniff`, `X-Frame-Options: DENY` |
| DNS | managed NETLIFY record + Search Console TXT on `speed.alexjungean.com` |

## Phase 0 lock (do not change without a revision)

- Host: Cloudflare Worker (VPS and download-only CDN rejected)
- Download: 50 MiB / 8 s, one stream
- Upload: 25 MiB / 8 s, sequential POSTs ≤ 8 MiB each
- Latency: HTTP RTT, 7 samples, drop first, median of 6
- Rate limit: 5 hashed-IP tests per UTC day (KV), fail closed
- Cost: Workers Paid list floor **$5/mo**; Cloudflare does not bill Worker egress

## Phase 1 leftovers (operator)

1. Confirm Workers Paid.
2. Put the `speed-measure-rl` namespace id in `worker/wrangler.jsonc`.
3. `npm run worker:deploy` (secrets stay in the dashboard).
4. Publish the UI (`npm run build` → `netlify deploy`). Do not set
   `NEXT_PUBLIC_SPEED_MEASUREMENT_BASE_URL` in Netlify unless you override the default.
5. Search Console: **Verify** + submit `https://speed.alexjungean.com/sitemap.xml`.
6. Do not list on `/tools` until production Start works. Do not move `alexjungean.com` nameservers.

Next: Phase 2 (upload + latency/jitter + remaining rate-limit routes).
