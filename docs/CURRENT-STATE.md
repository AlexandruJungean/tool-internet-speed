# Current state

**Date:** 2026-09-19
**Stage:** Repo is **Workers Free only** (Start + 25 MiB download + 1 MiB upload posts + HTTP latency). Do not add Workers Paid. Production UI/Worker still need a republish for `/up`.

| Item | Status |
|---|---|
| GitHub | private `AlexandruJungean/tool-internet-speed` |
| Local path | `~/projects/tool-internet-speed` |
| origin | `https://github.com/AlexandruJungean/tool-internet-speed.git` |
| Suite chrome | copied from `tool-compression` |
| App | Next.js 16 static export; homepage is `h1.sr-only` + Start + download + upload + ping; 1200×630 OG card |
| Worker code | `worker/` — `/health`, `/session`, `/down`, `/up`, `/ping`, CORS, KV daily cap |
| Netlify site | `speed-alexjungean` (`d83091cf-ae85-453a-8c5e-1bb0f66b819d`) |
| Production URL | `https://speed.alexjungean.com` |
| Default host URL | `https://speed-alexjungean.netlify.app` |
| Published deploy | `6aae7f34f08a71f91959a9ac` (older Phase 2 download + latency; republish for `/up` + OG) |
| Env vars in Netlify | none (UI defaults to the workers.dev origin; optional `NEXT_PUBLIC_SPEED_MEASUREMENT_BASE_URL`) |
| Git-triggered builds | not connected |
| Measurement host | live at `https://speed-measure.alexandrujungean.workers.dev` (`/health` 204, `/session`, `/down`, `/ping`; `/up` after the next `worker:deploy`) |
| Worker version | `11c92517-0b79-43c2-8607-772bd152c1b8` (pre-`/up` until redeployed) |
| Worker / KV / secrets | `speed-measure` / `speed-measure-rl` (`f35e8100543842678630a85921ac07e2`) as `RL` / `RATE_LIMIT_SALT` + `SESSION_HMAC_KEY` |
| Workers plan | **Free** (25 MiB static `/down`, 1 MiB `/up`). Do not upgrade to Paid. |
| Vanity measure host | postponed |
| Search Console | DNS TXT present on `speed.alexjungean.com`; Verify + sitemap still need the Google UI |
| `/tools` | listing is a separate operator step (Start is live) |

## Production evidence

| Check | Result |
|---|---|
| `https://speed.alexjungean.com` | 200, title `Internet Speed Test - Tool - by Alexandru Jungean` |
| Start (2026-09-19) | Production still scores download (example 455.3 Mbps) and latency (example 52 ms, jitter 1 ms) to colo OTP. Upload Mbps is in this repo; it goes live after `worker:deploy` + UI publish. |
| Canonical / sitemap | `https://speed.alexjungean.com` and `/privacy` `/terms` `/cookies` `/legal` |
| `robots.txt` | `Allow: /` + sitemap URL |
| HTTP → HTTPS | 301 to `https://speed.alexjungean.com/` |
| Security headers | CSP `connect-src` includes `https://speed-measure.alexandrujungean.workers.dev`, `nosniff`, `X-Frame-Options: DENY` |
| Worker `/health` | GET 204 |
| Worker `/ping` without session | 401 |
| Worker `/payload.bin` | 404 |
| Worker `/down` without session | 401 |
| DNS | managed NETLIFY record + Search Console TXT on `speed.alexjungean.com` |

## Phase 0 lock, Free-only revision (2026-09-19)

- Host: Cloudflare Worker on **Free**
- Download: **25 MiB** static asset / 8 s, one stream
- Upload: **1 MiB** per POST, **5 MiB** cap, sequential, stream-discard (10 ms CPU)
- Latency: HTTP RTT, 7 samples, first discarded, median of the rest
- Rate limit: 5 hashed-IP tests per UTC day (KV), fail closed
- Cost: **$0**. Free = 100k Worker requests/day + 10 ms CPU (session/gate + 1 MiB discard)

## Leftovers (operator)

1. `npm run worker:deploy` so production `/up` is live, then publish the UI.
2. Search Console: **Verify** + submit `https://speed.alexjungean.com/sitemap.xml`.
3. List on `alexjungean.com/tools` as **Open** when you want the public row.
4. Do not move `alexjungean.com` nameservers. Vanity `speed-measure.alexjungean.com` stays postponed.
5. Do not add Workers Paid.

Handoff for a new chat: copy `START-PROMPT.md`.
