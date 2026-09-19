# Prompt for a dedicated implementation conversation

Copy everything below the separator into a new Cursor conversation opened from
`~/projects/tool-internet-speed`.

---

You are continuing **Internet Speed Test** in the private repository
`tool-internet-speed` at `~/projects/tool-internet-speed` in Ubuntu/WSL.

Read `docs/CURRENT-STATE.md` first, then
`docs/MEASUREMENT-CONTRACT.md`. Those two are the source of truth. Other
`docs/` files are supporting — do not recopy suite chrome, do not delete
legal pages. Inspect the repo before editing. Do not commit unless I ask.

## Where things are

The product is **Workers Free**: one Start action scores download (25 MiB
static after a 3 MiB warmup and one discarded 25 MiB lap), upload (1 MiB
POSTs until 8 s or 48 MiB, stream-discard), and HTTP
latency/jitter. Do **not** add Workers Paid.

Live IDs, leftover operator work, and repo-vs-production are only in
`docs/CURRENT-STATE.md`. Search Console is done.

## Goal for this conversation

Ask what to do next. Do not start leftover operator work unless I ask.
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
- CORS allowlist: `https://speed.alexjungean.com`,
  `https://speed-alexjungean.netlify.app`, `http://localhost:3000`
  (not `127.0.0.1`), plus `https://<label>--speed-alexjungean.netlify.app`
- Suite chrome is already copied; do not recopy from `tool-compression`
- Other tools → `https://alexjungean.com/tools`
- Worker ops: `docs/CLOUDFLARE-SETUP.md`
- Update `docs/CURRENT-STATE.md` when the live Worker or production UI changes

Approved MVP: Start → download Mbps, upload Mbps, latency ms, honest caveat,
rate-limited. Leftovers: `docs/CURRENT-STATE.md`.

Out of scope: accounts, history, global server map, certified results,
Workers Paid.

---
