# Current state

**Date:** 2026-09-19
**Stage:** Phase 0.5 chrome is live on Netlify; Worker Hello World is up; no measurement routes yet

| Item | Status |
|---|---|
| GitHub | private `AlexandruJungean/tool-internet-speed` |
| Local path | `~/projects/tool-internet-speed` |
| origin | `https://github.com/AlexandruJungean/tool-internet-speed.git` |
| Suite chrome | copied from `tool-compression` |
| App | Next.js 16 static export; homepage is `h1.sr-only` + idle hint |
| Netlify site | `speed-alexjungean` (`d83091cf-ae85-453a-8c5e-1bb0f66b819d`) |
| Production URL | `https://speed.alexjungean.com` |
| Default host URL | `https://speed-alexjungean.netlify.app` |
| Published deploy | `6aae65037a3d3dcb00bf8137` (local `out/`, restored) |
| Env vars in Netlify | none (you add them) |
| Git-triggered builds | not connected |
| Measurement host | Hello World at `https://speed-measure.alexandrujungean.workers.dev`; no `/down` yet |
| Search Console | DNS TXT present on `speed.alexjungean.com`; Verify + sitemap still need the Google UI |
| `/tools` | do not list until Start is live (**Open**) |

## Production evidence

| Check | Result |
|---|---|
| `https://speed.alexjungean.com` | 200, title `Internet Speed Test - Tool - by Alexandru Jungean` |
| Canonical / sitemap | `https://speed.alexjungean.com` and `/privacy` `/terms` `/cookies` `/legal` |
| `robots.txt` | `Allow: /` + sitemap URL |
| HTTP → HTTPS | 301 to `https://speed.alexjungean.com/` |
| Security headers | CSP, `nosniff`, `X-Frame-Options: DENY` |
| DNS | managed NETLIFY record + Search Console TXT on `speed.alexjungean.com` |

## Phase 0 lock (do not change without a revision)

- Host: Cloudflare Worker (VPS and download-only CDN rejected)
- Download: 50 MiB / 8 s, one stream
- Upload: 25 MiB / 8 s, sequential POSTs ≤ 8 MiB each
- Latency: HTTP RTT, 7 samples, drop first, median of 6
- Rate limit: 5 hashed-IP tests per UTC day (KV), fail closed
- Cost: Workers Paid list floor **$5/mo**; Cloudflare does not bill Worker egress

Next: click **Verify** in Search Console, then submit
`https://speed.alexjungean.com/sitemap.xml`. Phase 1 writes the real Worker
against `https://speed-measure.alexandrujungean.workers.dev`. Do not move
`alexjungean.com` nameservers.
