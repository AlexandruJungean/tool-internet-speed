# Internet Speed Test — implementation plan

**Repository:** `tool-internet-speed`
**Production domain:** `https://speed.alexjungean.com`
**Status:** approved planning scaffold; implementation not started
**Updated:** 2026-09-11

## 1. Product decision

Build a public, one-action browser speed test for personal use, then a row on
`alexjungean.com/tools` (**Open**). Other speed-test sites define the
category; their code, brand, and UI are not sources.

## 2. MVP scope

- `/` is the tool. Start runs download, then upload, then reports latency.
- Show Mbps down, Mbps up, and RTT in milliseconds. Optional jitter.
- One measurement region. Label it (for example “this server”).
- Client-side progress while the test runs. Results stay on the page; no
  account.
- Rate limit by IP. Cap duration and payload size.
- Copy chrome from `tool-compression` (`docs/SHARED-SUITE.md`).

## 3. Explicit non-goals

- Accounts, saved history, or social sharing cards as a product requirement
- “Certified” ISP results or Ookla-compatible servers
- A global server picker
- Unbounded tests that can run up a bandwidth bill
- Implementing throughput inside Netlify Functions

## 4. Routes

- `/` — Start + live results
- `/privacy`, `/terms`, `/cookies`, `/legal`
- Measurement endpoints live on the approved measurement host, not as an
  open proxy

## 5. Technical boundaries

- Next.js on Netlify for the UI.
- Phase 0 must pick **one** approved measurement approach and document cost:
  1. Cloudflare Worker that streams download bytes and accepts upload POST, or
  2. A small dedicated host, or
  3. Download-only against a same-origin/CDN payload (weaker; upload missing)
- Do not provision Workers, DNS, or paid egress without explicit approval.
- Never log full client IPs next to results in committed artifacts.

## 6. Phases

### Phase 0

Write the measurement contract: payload sizes, duration caps, formulas for
Mbps, latency method (HTTP RTT vs WebSocket), rate limits, and cost estimate.
No application scaffold until that contract exists.

### Phase 0.5 — shared chrome

Copy `SiteHeader`, `SiteFooter`, `.page-shell`, tokens, and fonts from
`tool-compression`. See `docs/SHARED-SUITE.md`.

### Phase 1

UI + download-only measurement against the approved host. Honest numbers.

### Phase 2

Upload + latency/jitter. Rate limits. Production domain after tests pass.

## 7. Definition of done

- Start is the first useful action; keyboard accessible.
- Results show units (Mbps, ms) and the region caveat.
- A second Start replaces the previous result; it does not average silently.
- Footer contract passes. Lint, typecheck, tests, and production build pass.
- Not listed on `/tools` until live.
