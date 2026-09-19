# Deployment

| Env | URL |
|---|---|
| Local | `http://localhost:3000` |
| Preview | Netlify Deploy Preview / draft URL |
| Default host | `https://speed-alexjungean.netlify.app` |
| Production | `https://speed.alexjungean.com` |
| Measurement | `https://speed-measure.alexandrujungean.workers.dev` |

Netlify site: `speed-alexjungean` (`d83091cf-ae85-453a-8c5e-1bb0f66b819d`).  
Admin: <https://app.netlify.com/projects/speed-alexjungean>

The UI is a static export (`output: "export"`). Throughput never runs inside a
Netlify Function. Do not add environment variables in git.
`NEXT_PUBLIC_SITE_URL` falls back to `https://speed.alexjungean.com`.
`NEXT_PUBLIC_SPEED_MEASUREMENT_BASE_URL` falls back to
`https://speed-measure.alexandrujungean.workers.dev`.

Git-triggered Netlify builds are connected. That republishes the **UI only**.
It does not deploy the Worker and does not change the daily cap.

Daily tests / IP is Worker var `DAILY_TESTS_PER_IP` in
`worker/wrangler.jsonc` (live value `50`). A Netlify
`SPEED_TEST_DAILY_LIMIT_PER_IP` does nothing — the Next.js export never
reads it. After changing the Worker var, run `npm run worker:deploy`.

`netlify.toml` has Node 22. CI is `.github/workflows/ci.yml` (gitleaks +
quality/e2e, SHA-pinned, no deploy).

## Live IDs (2026-09-19)

| Piece | Id | Note |
|---|---|---|
| UI | `6aae86eb3851a70008597ef1` | published 12:58:47Z — download · upload · ping + OG |
| Worker | `11c92517-0b79-43c2-8607-772bd152c1b8` | 12:24:50Z — `/up` not on this version |

## Publish Worker `/up` (leftover)

The UI already calls `/up`. Deploy the Worker before the next UI-only
publish that depends on new Worker routes.

```bash
npm run worker:deploy
```

Confirm `POST /up` without a session is **401** (not 404). Then update
[CURRENT-STATE.md](CURRENT-STATE.md) with the new Worker version id.

CORS for local testing is `http://localhost:3000`, not `http://127.0.0.1:3000`.

## UI publish path

1. `npm run build` → `out/`
2. `netlify deploy --dir=out --no-build --site speed-alexjungean` (draft)
3. Restore that draft to production (same exact-artifact path as the other tools)
4. Update [CURRENT-STATE.md](CURRENT-STATE.md) with the new deploy id

First UI restore used `6aae65037a3d3dcb00bf8137`. Current production is
`6aae86eb3851a70008597ef1`.

## DNS

`alexjungean.com` is a Netlify DNS zone. `speed.alexjungean.com` is a managed
NETLIFY record → `speed-alexjungean.netlify.app`. HTTP 301s to HTTPS.

Vanity `speed-measure.alexjungean.com` is postponed — Cloudflare Add a site
rejects subdomains; do not onboard `alexjungean.com`.
[CLOUDFLARE-SETUP.md](CLOUDFLARE-SETUP.md).

## Search Console

**Done.** Same method as convert / qr / compress / password: DNS TXT on the
subdomain. No HTML tag, no site env, no Analytics, no Tag Manager.

Property: URL-prefix `https://speed.alexjungean.com` (verified). Sitemap
`https://speed.alexjungean.com/sitemap.xml` submitted.

Listing on `alexjungean.com/tools` as **Open** is a separate operator step.

```text
https://github.com/AlexandruJungean/tool-internet-speed.git
```

Remote is HTTPS. Use GitHub CLI (`gh auth login` / `gh auth setup-git`) if
push asks for credentials.
