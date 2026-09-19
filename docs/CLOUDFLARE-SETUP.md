# Cloudflare setup

**Done:** Worker `speed-measure` (`/health`, `/session`, `/down`, `/ping`), KV
`speed-measure-rl` (`f35e8100543842678630a85921ac07e2`) bound as `RL`,
secrets `RATE_LIMIT_SALT` and `SESSION_HMAC_KEY`. Origin:
`https://speed-measure.alexandrujungean.workers.dev`.

**Not done:** vanity hostname; `worker:deploy` for `/up`. Stay on Workers Free.
`/up` is a 1 MiB stream-discard (5 MiB cap). Do **not** upgrade to Paid.

The UI stays on Netlify. Do not add zone `alexjungean.com` and do not change
that domain’s nameservers. Steps below are the record of how we got here.

Dashboard: [dash.cloudflare.com](https://dash.cloudflare.com). Left sidebar is
**Workers & Pages** (sometimes under **Compute**).

## 1. Workers Paid — do not upgrade

Stay on **Workers Free** ($0). Free can serve the 25 MiB static `/down` and
discard 1 MiB `/up` bodies inside the 10 ms CPU cap.

Do **not** open **Usage → Upgrade**. Paid is $5 / month per account and is
not required for this product. Free shows a daily cap like `0 / 100,000`.

## 2. Create the Worker

1. [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages).
2. **Create application**.
3. **Start with Hello World!** → **Get started**.
4. Name: `speed-measure` (not the `*.workers.dev` URL). Do not connect Git.
5. Leave **Protect with Cloudflare Access** off. Access would block the public test.
6. **Deploy**.

You get a `*.workers.dev` URL. That is only a placeholder until the custom
domain is attached. Leave the Hello World code; the real Worker is written in
this repo later.

## 3. KV namespace

Daily cap (5 tests / hashed IP).

Create the store:

1. [Workers KV](https://dash.cloudflare.com/?to=/:account/workers/kv/namespaces).
2. **Create instance**.
3. Name: `speed-measure-rl`.
4. **Create**.

Bind it to the Worker:

1. [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages) → `speed-measure`.
2. **Settings** → **Bindings** (or the **Bindings** tab).
3. **Add** → **KV Namespace**.
4. Variable name: `RL`.
5. Namespace: `speed-measure-rl`.
6. **Add binding** / **Deploy**.

Rate Limiting bindings are **not** in the dashboard. They go in `wrangler`
when we write the Worker.

## 4. Secrets

Cloudflare does not issue these. Generate two **different** random strings
on your machine:

```bash
openssl rand -base64 32
openssl rand -base64 32
```

Each line is 44 characters (32 bytes). That is enough for HMAC-SHA256.
100 mixed characters from a password manager is also fine. Do not invent
them by hand. Cloudflare allows up to 5 KB per secret; stay ASCII, no
newlines.

1. [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages) → `speed-measure`.
2. **Settings** → **Variables and Secrets** → **Add**.
3. Type **Secret**, name `RATE_LIMIT_SALT`, paste the first string → **Deploy**.
4. **Add** again. Type **Secret**, name `SESSION_HMAC_KEY`, paste the second → **Deploy**.

Names only are listed in `.env.example`. Values stay in the dashboard.

## 5. What to do with the Worker URL

Live placeholder:

`https://speed-measure.alexandrujungean.workers.dev`

That is the measurement host, not the public tool. The tool stays
`https://speed.alexjungean.com`. Prefer **https** (Cloudflare serves TLS on
`workers.dev`). The Hello World placeholder is already replaced.

**Do not**

- Put this URL in Search Console or on `alexjungean.com/tools`
- Add zone `alexjungean.com` or NS records for `speed-measure`

**Do**

- Re-run `npm run worker:deploy` after Worker changes (regenerates
  gitignored `payload.bin`). Secrets stay in the dashboard. Stay on
  Workers Free. KV id and `UP_RL` (6 / 60 s) are already in
  `worker/wrangler.jsonc`.
- The UI already defaults to this origin. A Netlify
  `NEXT_PUBLIC_SPEED_MEASUREMENT_BASE_URL` is optional and only useful as an
  override.

`speed-measure.alexjungean.com` is postponed. Cloudflare Add a site accepts
only an apex; do not move `alexjungean.com` nameservers.

Caps and routes: [MEASUREMENT-CONTRACT.md](MEASUREMENT-CONTRACT.md).
