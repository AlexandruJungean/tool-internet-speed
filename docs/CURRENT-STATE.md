# Current state

**Date:** 2026-09-19  
**Stage:** Repo is **Workers Free only**. Production is one publish behind
(`/up` + OG + upload UI). Do not add Workers Paid.

| Item | Status |
|---|---|
| GitHub | private `AlexandruJungean/tool-internet-speed` |
| Local path | `~/projects/tool-internet-speed` |
| origin | `https://github.com/AlexandruJungean/tool-internet-speed.git` |
| Suite chrome | already copied from `tool-compression` — do not recopy |
| App (repo) | Next.js 16 static export; Start scores download + upload + ping; 1200×630 OG card |
| Worker (repo) | `worker/` — `/health`, `/session`, `/down`, `/up`, `/ping`, CORS, KV daily cap |
| Netlify site | `speed-alexjungean` (`d83091cf-ae85-453a-8c5e-1bb0f66b819d`) |
| Production URL | `https://speed.alexjungean.com` |
| Default host URL | `https://speed-alexjungean.netlify.app` |
| Published UI | `6aae7f34f08a71f91959a9ac` (download + latency only; republish for `/up` + OG) |
| Env vars in Netlify | none (UI defaults to the workers.dev origin) |
| Git-triggered builds | not connected |
| Measurement host | `https://speed-measure.alexandrujungean.workers.dev` — `/health` 204, `/session`, `/down`, `/ping` live; `/up` after `worker:deploy` |
| Worker version | `11c92517-0b79-43c2-8607-772bd152c1b8` (pre-`/up`) |
| Worker / KV / secrets | `speed-measure` / `speed-measure-rl` (`f35e8100543842678630a85921ac07e2`) as `RL` / `RATE_LIMIT_SALT` + `SESSION_HMAC_KEY` |
| Workers plan | **Free**. Do not upgrade to Paid. |
| Vanity measure host | postponed |
| Search Console | DNS TXT present on `speed.alexjungean.com`; Verify + sitemap still need the Google UI |
| `/tools` | operator step (Start is already live for download + ping) |

## Repo vs production

| Surface | In this repo | Live now |
|---|---|---|
| Start UI | download · upload · ping + OG card | download + ping |
| Worker `/up` | 1 MiB stream-discard, 5 MiB cap | not published (expect 404) |
| Worker `/down` `/ping` `/session` | yes | yes |
| Legal | v0.9, upload described | older published pages until UI republish |

## Production evidence

| Check | Result |
|---|---|
| `https://speed.alexjungean.com` | 200, title `Internet Speed Test - Tool - by Alexandru Jungean` |
| Start (2026-09-19) | Download (example 455.3 Mbps) and latency (example 52 ms, jitter 1 ms) to colo OTP. Upload Mbps waits for leftover 1. |
| Canonical / sitemap | `https://speed.alexjungean.com` and `/privacy` `/terms` `/cookies` `/legal` |
| `robots.txt` | `Allow: /` + sitemap URL |
| HTTP → HTTPS | 301 to `https://speed.alexjungean.com/` |
| Security headers | CSP `connect-src` includes `https://speed-measure.alexandrujungean.workers.dev`, `nosniff`, `X-Frame-Options: DENY` |
| Worker `/health` | GET 204 |
| Worker `/ping` or `/down` without session | 401 |
| Worker `/payload.bin` | 404 |
| DNS | managed NETLIFY record + Search Console TXT on `speed.alexjungean.com` |

## Free-only lock

- Host: Cloudflare Worker on **Free**
- Download: **25 MiB** static asset / 8 s, one stream
- Upload: **1 MiB** per POST, **5 MiB** cap, sequential, stream-discard (10 ms CPU)
- Latency: HTTP RTT, 7 samples, first discarded, median of the rest
- Rate limit: 5 hashed-IP tests per UTC day (KV), fail closed
- Cost: **$0**. Free = 100k Worker requests/day + 10 ms CPU

Numbers: [MEASUREMENT-CONTRACT.md](MEASUREMENT-CONTRACT.md).

## Local quality (2026-09-19)

| Command | Result |
|---|---|
| `npm run lint` | pass |
| `npm run typecheck` | pass |
| `npm test` | 14 files, 49 tests pass |
| `npm run test:e2e` | 11 passed |
| `npm run build` | pass |

## Leftovers (operator)

1. `npm run worker:deploy`, then publish the UI (`docs/DEPLOYMENT.md`).
2. Search Console: **Verify** + submit `https://speed.alexjungean.com/sitemap.xml`.
3. List on `alexjungean.com/tools` as **Open** when you want the public row.
4. Do not move `alexjungean.com` nameservers. Vanity `speed-measure.alexjungean.com` stays postponed.
5. Do not add Workers Paid.

Handoff for a new chat: copy `START-PROMPT.md`.
