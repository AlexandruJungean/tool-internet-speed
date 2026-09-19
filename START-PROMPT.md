# Prompt for a dedicated implementation conversation

Copy everything below the separator into a new Cursor conversation opened from
`~/projects/tool-internet-speed`.

---

You are continuing **Internet Speed Test** in the private repository
`tool-internet-speed` at `~/projects/tool-internet-speed` in Ubuntu/WSL.

Read `docs/CURRENT-STATE.md` first. Then `README.md`, `IMPLEMENTATION-PLAN.md`,
and every file under `docs/`. Inspect the repo before editing. Do not commit
unless I ask.

## Where things are

The tool is built for **Workers Free**: Start + **25 MiB** download +
**1 MiB** upload posts (5 MiB cap) + HTTP latency/jitter. Production Start
already works at `https://speed.alexjungean.com` for download + ping.
Worker `https://speed-measure.alexandrujungean.workers.dev` serves `/health`,
`/session`, `/down`, `/ping`. `/up` is in this repo; run `npm run worker:deploy`
then republish the UI. Do **not** add Workers Paid.

## Goal for this conversation

Ask what to do next. Useful leftovers, only if I ask:

- `npm run worker:deploy` then publish the UI (Free `/up` + OG)
- Search Console: Verify + submit `https://speed.alexjungean.com/sitemap.xml`
- **Open** row on `alexjungean.com/tools`

Do not move `alexjungean.com` nameservers. Changes may still be uncommitted.

## Hard constraints

- Next.js App Router + TypeScript + Tailwind CSS + Netlify (UI)
- Git origin remains `https://github.com/AlexandruJungean/tool-internet-speed.git`
- Production UI: `https://speed.alexjungean.com`
- Measurement origin now:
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
- Copy chrome already exists; do not recopy from `tool-compression`
- Other tools → `https://alexjungean.com/tools`
- Dashboard leftovers: `docs/CLOUDFLARE-SETUP.md`
- Update `docs/CURRENT-STATE.md` when the live Worker or production UI changes

Approved MVP: Start → download Mbps, upload Mbps, latency ms, honest caveat,
rate-limited. **Current public build is download + upload + ping on Free.**

Out of scope: accounts, history, global server map, certified results,
Workers Paid.

---
