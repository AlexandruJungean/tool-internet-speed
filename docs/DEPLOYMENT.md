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
`https://speed-measure.alexandrujungean.workers.dev`. `npm run build`
rewrites `netlify.toml` `connect-src` to that origin.

Git-triggered Netlify builds are connected. That republishes the **UI only**.
It does not deploy the Worker and does not change the daily cap.

Daily tests / IP is Worker var `DAILY_TESTS_PER_IP` in
`worker/wrangler.jsonc`. A Netlify `SPEED_TEST_DAILY_LIMIT_PER_IP` does
nothing — the Next.js export never reads it. After changing the Worker var,
run `npm run worker:deploy`.

`netlify.toml` has Node 22. CI is `.github/workflows/ci.yml` (gitleaks +
quality/e2e, SHA-pinned, no deploy). Live IDs:
[CURRENT-STATE.md](CURRENT-STATE.md).

## Publish Worker changes

```bash
npm run worker:deploy
```

Then `npm run worker:smoke` (`GET /health` → 204, `POST /up` without a
session → **401**, not 404). Update
[CURRENT-STATE.md](CURRENT-STATE.md) with the new Worker version id.

CORS allows `https://speed.alexjungean.com`,
`https://speed-alexjungean.netlify.app`, `http://localhost:3000` (not
`127.0.0.1`), and Deploy Preview hosts
`https://<label>--speed-alexjungean.netlify.app`.

## UI publish path

1. `npm run build` → `out/`
2. `netlify deploy --dir=out --no-build --site speed-alexjungean` (draft)
3. Restore that draft to production (same exact-artifact path as the other tools)
4. Update [CURRENT-STATE.md](CURRENT-STATE.md) with the new deploy id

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

Listing on `alexjungean.com/tools` as **Open** is applied in
`AlexandruJungean/alexandru-jungean-website` (`tools.html`). Merge
https://github.com/AlexandruJungean/alexandru-jungean-website/pull/8
to publish the row.

```text
https://github.com/AlexandruJungean/tool-internet-speed.git
```

Remote is HTTPS. Use GitHub CLI (`gh auth login` / `gh auth setup-git`) if
push asks for credentials.
