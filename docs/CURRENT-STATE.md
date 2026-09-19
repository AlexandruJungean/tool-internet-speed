# Current state

**Date:** 2026-09-19  
**Stage:** Live on **Workers Free**. Production UI is the latest export
(download + upload + ping + OG). Worker is `e62eb48c` (`SESSION_RL` only).
Do not add Workers Paid.

Numbers and rate limits: [MEASUREMENT-CONTRACT.md](MEASUREMENT-CONTRACT.md).
Do not recopy suite chrome. Do not delete legal pages.

| Item | Status |
|---|---|
| GitHub | private `AlexandruJungean/tool-internet-speed` |
| Local path | `~/projects/tool-internet-speed` |
| origin | `https://github.com/AlexandruJungean/tool-internet-speed.git` |
| Suite chrome | already copied from `tool-compression` — do not recopy |
| App (repo + UI) | Next.js 16 static export; Start UI scores download + upload + ping; one 1200×630 OG PNG |
| Worker (repo) | `worker/` — `/health`, `/session`, `/down`, `/up`, `/ping`, CORS, KV GET+PUT daily cap, `SESSION_RL` only |
| Netlify site | `speed-alexjungean` (`d83091cf-ae85-453a-8c5e-1bb0f66b819d`) |
| Production URL | `https://speed.alexjungean.com` |
| Default host URL | `https://speed-alexjungean.netlify.app` |
| Published UI | `6aae86eb3851a70008597ef1` (2026-09-19T12:58:47Z) — download · upload · ping + OG |
| Env vars in Netlify | optional UI only (`NEXT_PUBLIC_*`). Daily cap is Worker var `DAILY_TESTS_PER_IP` |
| Git-triggered builds | connected (UI only; does not deploy the Worker) |
| GitHub Actions | `.github/workflows/ci.yml` — gitleaks + quality/e2e; SHA-pinned; no deploy |
| Measurement host | `https://speed-measure.alexandrujungean.workers.dev` — `/health` 204, `/session`, `/down`, `/up`, `/ping` live; `/payload.bin` 404 |
| Worker version | `e62eb48c-08fd-4c00-a7c2-c136d7d79a7f` (2026-09-19T14:53:13Z) |
| Worker / KV / secrets | `speed-measure` / `speed-measure-rl` (`f35e8100543842678630a85921ac07e2`) as `RL` / `RATE_LIMIT_SALT` + `SESSION_HMAC_KEY` |
| Workers plan | **Free**. Do not upgrade to Paid. |
| Vanity measure host | postponed |
| Search Console | **Done.** DNS TXT + Verify + sitemap `https://speed.alexjungean.com/sitemap.xml` |
| `/tools` | Open row merged (`AlexandruJungean/alexandru-jungean-website#8`, `73f8134c`). Publish follows that site’s deploy. |

## Repo vs production

| Surface | In this repo | Live now |
|---|---|---|
| Start UI | download · upload · ping + one OG PNG at `/opengraph-image` | same card (`6aae86eb`); live still also has `/twitter-image` until next UI publish |
| Ping samples | 5 (1 warmup + 4 scored) | live UI still 7 until next publish |
| Worker `/down` `/up` `/ping` `/session` `/health` | yes | yes (`e62eb48c`) |
| Daily KV | one key `rl:{day}:{ipHash}`, GET+PUT | same |
| Burst RL | `SESSION_RL` 2 / 60 s only | same |
| Legal | v0.9, upload described | published with the UI |
| CSP `object-src` separator | yes (`netlify.toml`) | next UI publish |
| Search Console | DNS TXT | verified; sitemap submitted |

## Production evidence

| Check | Result |
|---|---|
| `https://speed.alexjungean.com` | 200, title `Internet Speed Test - Tool - by Alexandru Jungean` |
| Homepage copy | `download · upload · ping · one Cloudflare edge`; description mentions upload Mbps |
| OG / Twitter | `/opengraph-image` 200, `image/png`. Repo Twitter card uses that URL |
| Canonical / sitemap | `https://speed.alexjungean.com` and `/privacy` `/terms` `/cookies` `/legal` |
| `robots.txt` | `Allow: /` + sitemap URL |
| HTTP → HTTPS | 301 to `https://speed.alexjungean.com/` |
| Security headers | CSP `connect-src` includes `https://speed-measure.alexandrujungean.workers.dev`, `nosniff`, `X-Frame-Options: DENY` |
| Worker `/health` | GET 204 |
| Worker `POST /up` without session | **401** `{"error":"unauthorized"}` |
| Worker `/ping` or `/down` without session | 401 |
| Worker `/payload.bin` | 404 |
| Search Console | verified URL-prefix `https://speed.alexjungean.com`; sitemap submitted |
| DNS | managed NETLIFY record + Search Console TXT on `speed.alexjungean.com` |

## Free-only lock

- Host: Cloudflare Worker on **Free**
- Download: **25 MiB** static asset / 8 s, one stream
- Upload: **1 MiB** per POST, **5 MiB** cap, sequential, stream-discard (10 ms CPU)
- Latency: HTTP RTT, 5 samples, first discarded, median of the remaining 4
- Rate limit: hashed-IP tests per UTC day, one KV key GET+PUT, fail closed.
  Default 5; live Worker var `DAILY_TESTS_PER_IP=50`. Burst: `SESSION_RL` 2 / 60 s
- Cost: **$0**. Free = 100k Worker requests/day + 10 ms CPU + 1,000 KV writes/day.
  One Start ≈ 14 Worker requests

Numbers: [MEASUREMENT-CONTRACT.md](MEASUREMENT-CONTRACT.md).

## Local quality (2026-09-19)

| Command | Result |
|---|---|
| `npm run lint` | pass |
| `npm run typecheck` | pass |
| `npm test` | 16 files, 65 tests pass |
| `npm run test:e2e` | 12 passed (prior; ping count is mocked) |
| `npm run headers:sync` | pass |
| `npm run worker:smoke` | pass (`/health` 204, `/up` 401) |

## Leftovers (operator)

1. Next UI publish picks up the CSP `object-src` semicolon, remaining-after-session
   copy, upload caveat (Mbps sums POST durations), `PING_SAMPLES` 5, and the
   single `/opengraph-image` card. Live UI is still `6aae86eb`.
2. Confirm the **Open** row on https://alexjungean.com/tools after that site’s
   deploy of merge `73f8134c`.
3. After further Worker deploys: `npm run worker:smoke`.
4. Do not move `alexjungean.com` nameservers. Vanity `speed-measure.alexjungean.com` stays postponed.
5. Do not add Workers Paid.

Handoff for a new chat: copy `START-PROMPT.md`.
