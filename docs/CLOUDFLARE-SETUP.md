# Cloudflare setup

The Worker already exists. Do **not** create a second one. Do **not**
upgrade to Workers Paid.

| Item | Value |
|---|---|
| Worker | `speed-measure` |
| Origin | `https://speed-measure.alexandrujungean.workers.dev` |
| Plan | **Free** ($0). Do not open **Usage → Upgrade**. |
| KV | `speed-measure-rl` (`f35e8100543842678630a85921ac07e2`) bound as `RL` |
| Secrets | `RATE_LIMIT_SALT`, `SESSION_HMAC_KEY`, `OPERATOR_KEY` (dashboard only) |
| Vars | `DAILY_TESTS_PER_IP=5` in `worker/wrangler.jsonc` (not Netlify). Stay at 5 or 3. Do not raise. |
| Rate limits | `SESSION_RL` only (2 / 60 s) in `worker/wrangler.jsonc`. Numbers: [MEASUREMENT-CONTRACT.md](MEASUREMENT-CONTRACT.md). |

Live routes vs this repo: [CURRENT-STATE.md](CURRENT-STATE.md).

The UI stays on Netlify. Do not add zone `alexjungean.com` and do not change
that domain’s nameservers.

## Internal-only access

`POST /session` requires header `X-Operator-Key` equal to the Worker secret
`OPERATOR_KEY` (at least 24 characters). Missing, short, or wrong keys get
`403 {"error":"private"}` before any KV read or write, so strangers cannot
spend the Free daily KV-write and request quota. Unset `OPERATOR_KEY` fails
closed: nobody can run a test. Key guessing is capped by `SESSION_RL`.

Set or rotate it before deploying the Worker:

```bash
openssl rand -base64 32   # copy the output
npx wrangler secret put OPERATOR_KEY --config worker/wrangler.jsonc
```

In the UI, paste the key into **Access key**. It lives only in page memory
(no localStorage, matching the cookie policy); let the browser's password
manager remember it. A rejected key clears the field.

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
dashboard. After a deploy:

```bash
npm run worker:smoke
```

That is two requests only: `GET /health` → 204 and `POST /up` without a
session → 401. It does not run a speed test. Then confirm
`GET /payload.bin` → 404 if you changed assets.

The UI already defaults to this origin. A Netlify
`NEXT_PUBLIC_SPEED_MEASUREMENT_BASE_URL` is optional.

## Do not

- Put the `workers.dev` URL in Search Console or on `alexjungean.com/tools`
- Add zone `alexjungean.com` or NS records for `speed-measure`
- Recreate KV, secrets, or the Worker

`speed-measure.alexjungean.com` is postponed. Cloudflare Add a site accepts
only an apex.
