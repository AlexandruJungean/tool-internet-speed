# Cloudflare setup

The Worker already exists. Do **not** create a second one. Do **not**
upgrade to Workers Paid.

| Item | Value |
|---|---|
| Worker | `speed-measure` |
| Origin | `https://speed-measure.alexandrujungean.workers.dev` |
| Plan | **Free** ($0). Do not open **Usage → Upgrade**. |
| KV | `speed-measure-rl` (`f35e8100543842678630a85921ac07e2`) bound as `RL` |
| Secrets | `RATE_LIMIT_SALT`, `SESSION_HMAC_KEY` (dashboard only) |
| Vars | `DAILY_TESTS_PER_IP` in `worker/wrangler.jsonc` (not Netlify) |
| Rate limits | in `worker/wrangler.jsonc`: `SESSION_RL`, `DOWN_RL`, `UP_RL` (6 / 60 s), `PING_RL` |

**Live routes:** `/health`, `/session`, `/down`, `/ping`  
**In this repo, not on the live version (`11c92517`):** `POST /up` (1 MiB stream-discard, 5 MiB cap)

The UI stays on Netlify. Do not add zone `alexjungean.com` and do not change
that domain’s nameservers.

## Stay on Free

Free can serve the 25 MiB static `/down` and discard 1 MiB `/up` bodies
inside the 10 ms CPU cap. Paid is $5 / month per account and is not
required. Caps: [MEASUREMENT-CONTRACT.md](MEASUREMENT-CONTRACT.md).

## Publish Worker changes

```bash
npm run worker:deploy
```

This regenerates gitignored `worker/public/payload.bin` and deploys
`worker/`, including `vars.DAILY_TESTS_PER_IP`. Secrets stay in the
dashboard. After this leftover, confirm:

- `GET /health` → 204
- `POST /up` without a session → 401 (not 404)
- `GET /payload.bin` → 404

The UI already defaults to this origin. A Netlify
`NEXT_PUBLIC_SPEED_MEASUREMENT_BASE_URL` is optional.

## Do not

- Put the `workers.dev` URL in Search Console or on `alexjungean.com/tools`
- Add zone `alexjungean.com` or NS records for `speed-measure`
- Recreate KV, secrets, or the Worker

`speed-measure.alexjungean.com` is postponed. Cloudflare Add a site accepts
only an apex.
