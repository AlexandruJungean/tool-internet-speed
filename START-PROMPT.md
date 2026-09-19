# Prompt for a dedicated implementation conversation

Copy everything below the separator into a new Cursor conversation opened from
`~/projects/tool-internet-speed`.

---

You are continuing **Internet Speed Test** in the private repository
`tool-internet-speed` at `~/projects/tool-internet-speed` in Ubuntu/WSL.

Read `docs/CURRENT-STATE.md` first. Then `README.md` and every file under
`docs/`. Inspect the repo before editing. Do not commit unless I ask.

## Where things are

The product is **Workers Free**: one Start action scores download (25 MiB
static), upload (1 MiB POSTs, 5 MiB cap, stream-discard), and HTTP
latency/jitter. Do **not** add Workers Paid.

**Production UI is current.** `https://speed.alexjungean.com` (Netlify
`6aae86eb3851a70008597ef1`) shows download · upload · ping and the OG card.

**The Worker is one version behind.** 
`https://speed-measure.alexandrujungean.workers.dev` (version
`11c92517-0b79-43c2-8607-772bd152c1b8`) serves `/health`, `/session`,
`/down`, `/ping`. `POST /up` is in `worker/` and is **not** on that version.
Production Start will fail on upload until `npm run worker:deploy`.

Search Console is done (verified + sitemap submitted).

## Goal for this conversation

Ask what to do next. Do not start leftover operator work unless I ask.

Leftovers, only if I ask:

1. `npm run worker:deploy` so live `/up` and `DAILY_TESTS_PER_IP=50` match
   this repo (`docs/DEPLOYMENT.md` / `docs/CLOUDFLARE-SETUP.md`)
2. **Open** row on `alexjungean.com/tools`

Do not move `alexjungean.com` nameservers. Changes may still be uncommitted.

## Hard constraints

- Next.js App Router + TypeScript + Tailwind CSS + Netlify (UI)
- Git origin remains `https://github.com/AlexandruJungean/tool-internet-speed.git`
- Production UI: `https://speed.alexjungean.com`
- Measurement origin:
  `https://speed-measure.alexandrujungean.workers.dev`
- Vanity `speed-measure.alexjungean.com` is postponed
- Do **not** add Cloudflare zone `alexjungean.com` or change that domain’s
  nameservers (Netlify DNS)
- Homepage is the tool (`h1.sr-only`). No SEO landing or FAQ above the UI
- Do not run the throughput test inside a Netlify Function
- Do not claim ISP/Ookla certification
- Stay on Workers Free. Download is a 25 MiB static asset served via
  `ASSETS.fetch()` after a session check. `/up` discards at most 1 MiB per
  POST. `/payload.bin` must stay 404.
- Do not add Workers Paid
- Caps, Mbps math, CORS, rate limits: `docs/MEASUREMENT-CONTRACT.md`
  (Free-only revision, 2026-09-19)
- CORS allowlist is only `https://speed.alexjungean.com` and
  `http://localhost:3000` (not `127.0.0.1`)
- Suite chrome is already copied; do not recopy from `tool-compression`
- Other tools → `https://alexjungean.com/tools`
- Worker ops: `docs/CLOUDFLARE-SETUP.md`
- Update `docs/CURRENT-STATE.md` when the live Worker or production UI changes

Approved MVP: Start → download Mbps, upload Mbps, latency ms, honest caveat,
rate-limited. UI is live; Worker `/up` still needs leftover 1.

Out of scope: accounts, history, global server map, certified results,
Workers Paid.

---
