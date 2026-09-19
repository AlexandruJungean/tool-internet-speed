# Current state

**Date:** 2026-09-19  
**Stage:** Live on **Workers Free**. Production UI is the latest export
(download + upload + ping + OG). Worker `/up` is still the pre-upload
version until `npm run worker:deploy`. Do not add Workers Paid.

| Item | Status |
|---|---|
| GitHub | private `AlexandruJungean/tool-internet-speed` |
| Local path | `~/projects/tool-internet-speed` |
| origin | `https://github.com/AlexandruJungean/tool-internet-speed.git` |
| Suite chrome | already copied from `tool-compression` — do not recopy |
| App (repo + UI) | Next.js 16 static export; Start UI scores download + upload + ping; 1200×630 OG card |
| Worker (repo) | `worker/` — `/health`, `/session`, `/down`, `/up`, `/ping`, CORS, KV daily cap |
| Netlify site | `speed-alexjungean` (`d83091cf-ae85-453a-8c5e-1bb0f66b819d`) |
| Production URL | `https://speed.alexjungean.com` |
| Default host URL | `https://speed-alexjungean.netlify.app` |
| Published UI | `6aae86eb3851a70008597ef1` (2026-09-19T12:58:47Z) — download · upload · ping + OG |
| Env vars in Netlify | optional UI only; `SPEED_TEST_DAILY_LIMIT_PER_IP` is ignored |
| Git-triggered builds | connected (UI only; does not deploy the Worker) |
| GitHub Actions | `.github/workflows/ci.yml` — gitleaks + quality/e2e; SHA-pinned; no deploy |
| Measurement host | `https://speed-measure.alexandrujungean.workers.dev` — `/health` 204, `/session`, `/down`, `/ping` live; `/up` not on this version |
| Worker version | `11c92517-0b79-43c2-8607-772bd152c1b8` (2026-09-19T12:24:50Z, pre-`/up`) |
| Worker / KV / secrets | `speed-measure` / `speed-measure-rl` (`f35e8100543842678630a85921ac07e2`) as `RL` / `RATE_LIMIT_SALT` + `SESSION_HMAC_KEY` |
| Workers plan | **Free**. Do not upgrade to Paid. |
| Vanity measure host | postponed |
| Search Console | **Done.** DNS TXT + Verify + sitemap `https://speed.alexjungean.com/sitemap.xml` |
| `/tools` | Open row applied in `alexandru-jungean-website` (merge that PR to publish) |

## Repo vs production

| Surface | In this repo | Live now |
|---|---|---|
| Start UI | download · upload · ping + OG card | same (`6aae86eb`) |
| Worker `/down` `/ping` `/session` `/health` | yes | yes |
| Worker `/up` | 1 MiB stream-discard, 5 MiB cap | **not published** (version `11c92517`) |
| Legal | v0.9, upload described | published with the UI |
| Search Console | DNS TXT | verified; sitemap submitted |

Until `npm run worker:deploy`, production Start will fail on the upload
phase (no `/up` on the live Worker).

## Production evidence

| Check | Result |
|---|---|
| `https://speed.alexjungean.com` | 200, title `Internet Speed Test - Tool - by Alexandru Jungean` |
| Homepage copy | `download · upload · ping · one Cloudflare edge`; description mentions upload Mbps |
| OG / Twitter | `/opengraph-image` and `/twitter-image` 200, `image/png` |
| Canonical / sitemap | `https://speed.alexjungean.com` and `/privacy` `/terms` `/cookies` `/legal` |
| `robots.txt` | `Allow: /` + sitemap URL |
| HTTP → HTTPS | 301 to `https://speed.alexjungean.com/` |
| Security headers | CSP `connect-src` includes `https://speed-measure.alexandrujungean.workers.dev`, `nosniff`, `X-Frame-Options: DENY` |
| Worker `/health` | GET 204 |
| Worker `/ping` or `/down` without session | 401 |
| Worker `/payload.bin` | 404 |
| Search Console | verified URL-prefix `https://speed.alexjungean.com`; sitemap submitted |
| DNS | managed NETLIFY record + Search Console TXT on `speed.alexjungean.com` |

## Free-only lock

- Host: Cloudflare Worker on **Free**
- Download: **25 MiB** static asset / 8 s, one stream
- Upload: **1 MiB** per POST, **5 MiB** cap, sequential, stream-discard (10 ms CPU)
- Latency: HTTP RTT, 7 samples, first discarded, median of the rest
- Rate limit: hashed-IP tests per UTC day (KV), fail closed. Default 5;
  live Worker var `DAILY_TESTS_PER_IP=50` after the next `worker:deploy`
- Cost: **$0**. Free = 100k Worker requests/day + 10 ms CPU

Numbers: [MEASUREMENT-CONTRACT.md](MEASUREMENT-CONTRACT.md).

## Local quality (2026-09-19)

| Command | Result |
|---|---|
| `npm run lint` | pass |
| `npm run typecheck` | pass |
| `npm test` | 16 files, 64 tests pass |
| `npm run test:e2e` | 12 passed |
| `npm run build` | pass |

## Leftovers (operator)

1. `npm run worker:deploy` so live Worker matches this repo: `/up`,
   `DAILY_TESTS_PER_IP=50`, session TTL 90 s, Timing-Allow-Origin, Netlify
   CORS, KV `rl:v2` slots, incompressible `payload.bin`, `limitBytes` only
   as a warmup fallback. Confirm `POST /up` without a session is **401**
   (not 404), then update this file with the new Worker version id.
2. Merge https://github.com/AlexandruJungean/alexandru-jungean-website/pull/8
   so the **Open** row is live on `alexjungean.com/tools`.
3. Do not move `alexjungean.com` nameservers. Vanity `speed-measure.alexjungean.com` stays postponed.
4. Do not add Workers Paid.

Handoff for a new chat: copy `START-PROMPT.md`.
