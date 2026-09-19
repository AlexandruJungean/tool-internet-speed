# Current state

**Date:** 2026-09-19
**Stage:** Phase 0 measurement contract written; no application code

| Item | Status |
|---|---|
| GitHub | private `AlexandruJungean/tool-internet-speed` |
| Local path | `~/projects/tool-internet-speed` |
| origin | `https://github.com/AlexandruJungean/tool-internet-speed.git` |
| Suite chrome | must copy `tool-compression` (`docs/SHARED-SUITE.md`) |
| App | not started |
| Measurement contract | [MEASUREMENT-CONTRACT.md](MEASUREMENT-CONTRACT.md) — Cloudflare Worker pick, caps, formulas, rate limits, cost |
| Measurement host | not provisioned (needs approval) |
| Netlify / DNS | not provisioned |
| Production URL | planned `https://speed.alexjungean.com` |
| Measure origin | planned `https://speed-measure.alexjungean.com` |
| `/tools` | do not list until live (**Open**) |

Next: Phase 0.5 shared chrome from `tool-compression`, then Phase 1 UI +
download-only against an **approved** host. Do not create the Worker, KV,
or `speed-measure` DNS until that approval exists.
