# Current state

**Date:** 2026-09-19
**Stage:** Phase 1 implemented on **Workers Free** (Start + 25 MiB static download). Worker Hello World is not replaced until `npm run worker:deploy`. Production UI is still Phase 0.5 chrome until a Netlify publish.

| Item | Status |
|---|---|
| GitHub | private `AlexandruJungean/tool-internet-speed` |
| Local path | `~/projects/tool-internet-speed` |
| origin | `https://github.com/AlexandruJungean/tool-internet-speed.git` |
| Suite chrome | copied from `tool-compression` |
| App | Next.js 16 static export; homepage is `h1.sr-only` + Start + download-only |
| Worker code | `worker/` — `/health`, `/session`, `/down` via static `payload.bin`, CORS, KV daily cap |
| Netlify site | `speed-alexjungean` (`d83091cf-ae85-453a-8c5e-1bb0f66b819d`) |
| Production URL | `https://speed.alexjungean.com` |
| Default host URL | `https://speed-alexjungean.netlify.app` |
| Published deploy | `6aae65037a3d3dcb00bf8137` (Phase 0.5 chrome; Start not live yet) |
| Env vars in Netlify | none (UI defaults to the workers.dev origin; optional `NEXT_PUBLIC_SPEED_MEASUREMENT_BASE_URL`) |
| Git-triggered builds | not connected |
| Measurement host | Hello World still at `https://speed-measure.alexandrujungean.workers.dev` until deploy |
| Worker / KV / secrets | `speed-measure` / `speed-measure-rl` as `RL` / `RATE_LIMIT_SALT` + `SESSION_HMAC_KEY` |
| Workers plan | **Free** (25 MiB static `/down`). Paid postponed. |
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
| Security headers | CSP (connect-src includes the Worker origin in this tree), `nosniff`, `X-Frame-Options: DENY` |
| DNS | managed NETLIFY record + Search Console TXT on `speed.alexjungean.com` |

## Phase 0 lock, Free revision (2026-09-19)

- Host: Cloudflare Worker on **Free**
- Download: **25 MiB** static asset / 8 s, one stream
- Upload: not on Free (Phase 2 + Paid, or a later shrink)
- Latency: HTTP RTT, 7 samples — Phase 2
- Rate limit: 5 hashed-IP tests per UTC day (KV), fail closed
- Cost: **$0**. Free = 100k Worker requests/day + 10 ms CPU (session/gate only)

## Phase 1 leftovers (operator)

1. Put the `speed-measure-rl` namespace id in `worker/wrangler.jsonc`.
2. `npm run worker:deploy` (generates gitignored `payload.bin`, then wrangler).
3. Publish the UI (`npm run build` → `netlify deploy`). Do not set
   `NEXT_PUBLIC_SPEED_MEASUREMENT_BASE_URL` in Netlify unless you override the default.
4. Search Console: **Verify** + submit `https://speed.alexjungean.com/sitemap.xml`.
5. Do not list on `/tools` until production Start works. Do not move `alexjungean.com` nameservers.

Handoff for a new chat: copy `START-PROMPT.md`. Next is Phase 1 go-live
(Worker deploy + UI publish), then Phase 2 latency on Free. Upload needs
Paid or another shrink.
