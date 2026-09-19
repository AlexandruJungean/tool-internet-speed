# Where to configure what

`alexjungean.com` is a **Netlify DNS** zone. The UI is on Netlify. Cloudflare
is only for the measurement Worker, and only after that host is approved.
Do not change the apex nameservers.

| Thing | Where | Now |
|---|---|---|
| Site UI `https://speed.alexjungean.com` | [Netlify](https://app.netlify.com/projects/speed-alexjungean) | live |
| `speed` hostname + Search Console TXT | Netlify DNS → zone `alexjungean.com` | live |
| UI env (`NEXT_PUBLIC_SITE_URL`, later `SPEED_MEASUREMENT_BASE_URL`) | Netlify site env (you add) | none yet |
| Search Console **Verify** + sitemap | [Google Search Console](https://search.google.com/search-console) | TXT is in DNS; click Verify |
| Download / upload / ping / daily cap | Cloudflare Worker + KV | **not created** |
| `https://speed-measure.alexjungean.com` | Cloudflare Worker custom domain + a **delegated** subdomain zone | **not created** |

Do not open Cloudflare for this project until the measurement host is
explicitly approved. The $5/mo Workers Paid floor and the caps are in
[MEASUREMENT-CONTRACT.md](MEASUREMENT-CONTRACT.md).

## Do this now (not Cloudflare)

1. Search Console → URL-prefix `https://speed.alexjungean.com` → **Verify**.
2. Submit `https://speed.alexjungean.com/sitemap.xml`.
3. Leave Netlify env empty until you choose to add values.

## Later: Cloudflare (after approval)

Dashboard: [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages).

### 1. Account

Workers Paid on the same Cloudflare account ($5/mo floor, shared with any
other Workers there). Free is 10 ms CPU and cannot stream the contract.

Do **not** add zone `alexjungean.com` and do **not** replace Netlify
nameservers. That would move compress / convert / qr / password / speed with
it. Partial CNAME setup is Business-only; skip it.

### 2. Worker + store + limits

Create one Worker (name suggestion: `speed-measure`). Implement only the
routes in the contract: `/health`, `/session`, `/down`, `/up`, `/ping`.

Then in that Worker:

| Binding / secret | Where in the dashboard | Role |
|---|---|---|
| KV namespace | Settings → Bindings → KV | daily count `rl:v1:{date}:{ipHash}`, TTL 2 days |
| Rate Limiting | Settings → Bindings → Rate Limiting | burst on `/session` `/down` `/up` `/ping` |
| `RATE_LIMIT_SALT` | Settings → Variables → Encrypt | HMAC for the IP hash |
| Session HMAC key | Settings → Variables → Encrypt | `/session` token |

Never put those secrets in git or in Netlify.

### 3. Hostname `speed-measure.alexjungean.com`

Worker **Custom Domains** need an active Cloudflare zone. The apex zone is
Netlify, so give Cloudflare only the measurement subdomain:

1. Cloudflare → Add site → **`speed-measure.alexjungean.com`** (not
   `alexjungean.com`). Full / primary zone. Free zone is enough.
2. Copy the two Cloudflare nameservers.
3. Netlify → Domain management → `alexjungean.com` → Add two **NS** records:
   - name `speed-measure` → `*.ns.cloudflare.com` (first)
   - name `speed-measure` → `*.ns.cloudflare.com` (second)
4. Wait until the Cloudflare zone is **Active**.
5. Worker → Settings → Domains & Routes → Add → Custom domain →
   `speed-measure.alexjungean.com`.

Do not nest `measure.speed.alexjungean.com` under the Netlify `speed` record.
Do not CNAME `speed-measure` at Netlify to `*.workers.dev` (TLS will not
match). Do not attach a Custom Domain to `speed.alexjungean.com`.

`*.workers.dev` is only for smoke tests. Production origin stays
`https://speed-measure.alexjungean.com`.

### 4. After the Worker URL exists

In the Netlify UI (not git), set `SPEED_MEASUREMENT_BASE_URL` to
`https://speed-measure.alexjungean.com` and rebuild the UI. CORS on the
Worker allows only that UI origin and `http://localhost:3000`.

## Never

- Throughput inside a Netlify Function
- Cloudflare nameservers on `alexjungean.com`
- A Cloudflare record for `speed.alexjungean.com`
- Worker env values committed to the repo
- Listing on `alexjungean.com/tools` before Start is real
