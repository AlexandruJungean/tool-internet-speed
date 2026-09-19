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

Git is not connected (same as the other static suite tools).
`netlify.toml` has Node 22 and a build command for a later Git link.

## Publish `/up` (leftover)

Do Worker first, then UI. If the UI ships `/up` before the Worker, Start 404s
on upload.

1. `npm run worker:deploy` — confirm `POST /up` without a session is **401**.
2. `npm run build` → `out/`
3. `netlify deploy --dir=out --no-build --site speed-alexjungean` (draft)
4. Restore that draft to production (same exact-artifact path as the other tools)
5. Update [CURRENT-STATE.md](CURRENT-STATE.md) with the new Worker version and deploy id

CORS for local testing is `http://localhost:3000`, not `http://127.0.0.1:3000`.

## First UI publish (already done)

1. `npm run build` → `out/`
2. `netlify deploy --dir=out --no-build --site speed-alexjungean` (draft)
3. `restoreSiteDeploy` of `6aae65037a3d3dcb00bf8137`

Live published id is now `6aae7f34f08a71f91959a9ac` (download + ping). See
[CURRENT-STATE.md](CURRENT-STATE.md).

## DNS

`alexjungean.com` is a Netlify DNS zone. `speed.alexjungean.com` is a managed
NETLIFY record → `speed-alexjungean.netlify.app`. HTTP 301s to HTTPS.

Vanity `speed-measure.alexjungean.com` is postponed — Cloudflare Add a site
rejects subdomains; do not onboard `alexjungean.com`.
[CLOUDFLARE-SETUP.md](CLOUDFLARE-SETUP.md).

## Search Console

Same method as convert / qr / compress / password: DNS TXT on the subdomain.
No HTML tag, no site env, no Analytics, no Tag Manager.

1. Add the URL-prefix property:
   [Search Console — add `https://speed.alexjungean.com`](https://search.google.com/search-console/welcome)
2. Verify with **DNS TXT** (not HTML tag). Netlify DNS → zone `alexjungean.com`
   → TXT on `speed.alexjungean.com` with `google-site-verification=…`.
3. After Verify, submit `https://speed.alexjungean.com/sitemap.xml`.

Listing on `alexjungean.com/tools` as **Open** is a separate operator step.

```text
https://github.com/AlexandruJungean/tool-internet-speed.git
```

Remote is HTTPS. Use GitHub CLI (`gh auth login` / `gh auth setup-git`) if
push asks for credentials.
