# Prompt for a dedicated implementation conversation

Copy everything below the separator into a new Cursor conversation opened from
`~/projects/tool-internet-speed`.

---

You are implementing **Internet Speed Test** in the private repository
`tool-internet-speed` at `~/projects/tool-internet-speed` in Ubuntu/WSL.

Goal: Phase 0 only per `IMPLEMENTATION-PLAN.md` — measurement contract, cost
note, and rate limits. Do not provision Workers, DNS, or paid egress.

Phase 0 output (2026-09-19): `docs/MEASUREMENT-CONTRACT.md`. Do not redo it
unless the pick or the numbers need a revision.

Read `README.md`, `IMPLEMENTATION-PLAN.md`, and every file under `docs/`.

Hard constraints:

- Next.js App Router + TypeScript + Tailwind CSS + Netlify (UI)
- Git origin remains `https://github.com/AlexandruJungean/tool-internet-speed.git`
- Production domain: `https://speed.alexjungean.com`
- Homepage is the tool (`h1.sr-only`). No SEO landing or FAQ above the UI
- Do not run the throughput test inside a Netlify Function
- Do not claim ISP/Ookla certification
- Use current stable npm versions; do not invent versions
- Copy chrome from `~/projects/tool-compression`: `SiteHeader`, `SiteFooter`, `globals.css` tokens, `.page-shell` (113.75rem), fonts, logos
- Same colors and layout as the matured tools; no unique product palette
- Other tools → `https://alexjungean.com/tools`
- Follow `docs/SHARED-SUITE.md` and `docs/UX-AND-INTERACTION.md`
- Do not add this tool to alexjungean.com/tools until it is live

Approved MVP: one Start action → download Mbps, upload Mbps, latency ms,
honest one-region caveat, rate-limited.

Out of scope: accounts, history, global server map, certified results.

Inspect the repo before editing. Update `docs/CURRENT-STATE.md`. Do not
commit unless I ask.

---
