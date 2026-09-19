# Deployment

| Env | URL |
|---|---|
| Local | `http://localhost:3000` |
| Preview | Netlify Deploy Preview / draft URL |
| Default host | `https://speed-alexjungean.netlify.app` |
| Production | `https://speed.alexjungean.com` |
| Measurement (now) | `https://speed-measure.alexandrujungean.workers.dev` |

Netlify site: `speed-alexjungean` (`d83091cf-ae85-453a-8c5e-1bb0f66b819d`).
Admin: <https://app.netlify.com/projects/speed-alexjungean>

The UI is a static export (`output: "export"`). Throughput never runs inside a
Netlify Function. Do not add environment variables in git. Add them in the
Netlify UI if you need them. `NEXT_PUBLIC_SITE_URL` falls back to
`https://speed.alexjungean.com`. `NEXT_PUBLIC_SPEED_MEASUREMENT_BASE_URL` falls
back to `https://speed-measure.alexandrujungean.workers.dev`.

## First publish used

1. `npm run build` → `out/`
2. `netlify deploy --dir=out --no-build --site speed-alexjungean` (draft)
3. `restoreSiteDeploy` of `6aae65037a3d3dcb00bf8137`

`netlify.toml` has Node 22 and a build command for a later Git link. Git is
not connected yet (same as the other static suite tools).

## Worker publish (Phase 1) — done

`speed-measure-rl` id is in `worker/wrangler.jsonc`. `npm run worker:deploy`
replaced Hello World. Stay on Workers Free. Confirm
`https://speed-measure.alexandrujungean.workers.dev/health` is GET 204.
CORS for local testing is `http://localhost:3000`, not
`http://127.0.0.1:3000`. Re-run `npm run worker:deploy` after Worker
changes (it regenerates gitignored `payload.bin`).

## DNS

`alexjungean.com` is a Netlify DNS zone. `speed.alexjungean.com` is a managed
NETLIFY record → `speed-alexjungean.netlify.app`. HTTP 301s to HTTPS.

Measurement host is Worker `speed-measure` at
`https://speed-measure.alexandrujungean.workers.dev`. The Free build is a
25 MiB static `/down`, 1 MiB `/up` posts, plus `/ping`. Vanity
`speed-measure.alexjungean.com` is postponed — Cloudflare Add a site rejects
subdomains; do not onboard `alexjungean.com`. Clicks:
[CLOUDFLARE-SETUP.md](CLOUDFLARE-SETUP.md). Contract:
[MEASUREMENT-CONTRACT.md](MEASUREMENT-CONTRACT.md).

## Search Console

Same method as convert / qr / compress / password: DNS TXT on the subdomain.
No HTML tag, no site env, no Analytics, no Tag Manager.

1. Add the URL-prefix property:
   [Search Console — add `https://speed.alexjungean.com`](https://search.google.com/search-console/welcome)
2. Verify with **DNS TXT** (not HTML tag). Netlify DNS → zone `alexjungean.com`
   → TXT on `speed.alexjungean.com` with `google-site-verification=…`.
3. After Verify, submit `https://speed.alexjungean.com/sitemap.xml`.

Listing on `alexjungean.com/tools` as **Open** is a separate operator step.
Start is already live.

```text
https://github.com/AlexandruJungean/tool-internet-speed.git
```

Remote is HTTPS. Use GitHub CLI (`gh auth login` / `gh auth setup-git`) if
push asks for credentials.
