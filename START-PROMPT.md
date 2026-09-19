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

Phase 2 is **live** on **Workers Free**: Start + **25 MiB** download + HTTP
latency/jitter. Production Start works at `https://speed.alexjungean.com`.
Worker `https://speed-measure.alexandrujungean.workers.dev` serves `/health`,
`/session`, `/down`, `/ping`. Upload is **not** implemented and must **not**
be added on Free (10 ms CPU).

## Goal for this conversation

Ask what to do next. Useful leftovers, only if I ask:

- Search Console: Verify + submit `https://speed.alexjungean.com/sitemap.xml`
- **Open** row on `alexjungean.com/tools`
- 1200×630 `social-card.png` + `opengraph-image.tsx` (`docs/SEO-AND-CONTENT.md`)

Do **not** implement `/up` unless I explicitly approve Workers Paid or a
further shrink. Do not move `alexjungean.com` nameservers. Changes from
Phase 1–2 go-live may still be uncommitted.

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
  `ASSETS.fetch()` after a session check. `/payload.bin` must stay 404.
- Do not add Workers Paid unless I explicitly approve `/up` or a 50 MiB
  generated stream
- Caps, Mbps math, CORS, rate limits: `docs/MEASUREMENT-CONTRACT.md`
  (Free revision, 2026-09-19)
- CORS allowlist is only `https://speed.alexjungean.com` and
  `http://localhost:3000` (not `127.0.0.1`)
- Copy chrome already exists; do not recopy from `tool-compression`
- Other tools → `https://alexjungean.com/tools`
- Dashboard leftovers: `docs/CLOUDFLARE-SETUP.md`
- Update `docs/CURRENT-STATE.md` when the live Worker or production UI changes

Approved long-term MVP: Start → download Mbps, upload Mbps, latency ms,
honest caveat, rate-limited. **Current public build is download + ping.**

Out of scope: accounts, history, global server map, certified results.

---
