# Prompt for a dedicated implementation conversation

Copy everything below the separator into a new Cursor conversation opened from
`~/projects/tool-internet-speed`.

---

You are implementing **Internet Speed Test** in the private repository
`tool-internet-speed` at `~/projects/tool-internet-speed` in Ubuntu/WSL.

Goal: **Phase 2** per `IMPLEMENTATION-PLAN.md` — upload + latency/jitter
against the live measurement Worker. Read `docs/CURRENT-STATE.md` first.

Read `README.md`, `IMPLEMENTATION-PLAN.md`, and every file under `docs/`.

Hard constraints:

- Next.js App Router + TypeScript + Tailwind CSS + Netlify (UI)
- Git origin remains `https://github.com/AlexandruJungean/tool-internet-speed.git`
- Production UI: `https://speed.alexjungean.com`
- Measurement origin **now**: `https://speed-measure.alexandrujungean.workers.dev`
  (Phase 1 routes in `worker/`; deploy if Hello World is still live). Vanity
  `speed-measure.alexjungean.com` is postponed.
- Do **not** add Cloudflare zone `alexjungean.com` or change that domain’s
  nameservers (Netlify DNS).
- Homepage is the tool (`h1.sr-only`). No SEO landing or FAQ above the UI
- Do not run the throughput test inside a Netlify Function
- Do not claim ISP/Ookla certification
- UI already defaults to the workers.dev origin;
  `NEXT_PUBLIC_SPEED_MEASUREMENT_BASE_URL` in Netlify is optional
- Do not list on `alexjungean.com/tools` until Start is real
- Stay on Workers Free. Download is a 25 MiB static asset. Do not add
  Workers Paid unless we take upload / a 50 MiB generated stream.
- Copy chrome already exists; do not recopy from `tool-compression`
- Other tools → `https://alexjungean.com/tools`
- Caps, Mbps math, CORS, rate limits: `docs/MEASUREMENT-CONTRACT.md`
- Dashboard leftovers: `docs/CLOUDFLARE-SETUP.md`

Approved MVP: one Start action → download Mbps, upload Mbps, latency ms,
honest one-region caveat, rate-limited. Phase 1 is download-only (coded).
Phase 2 adds `/up`, `/ping`, and the remaining UI numbers.

Out of scope: accounts, history, global server map, certified results.

Inspect the repo before editing. Update `docs/CURRENT-STATE.md`. Do not
commit unless I ask.

---
