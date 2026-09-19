# Internet Speed Test — implementation plan

**Repository:** `tool-internet-speed`
**Production domain:** `https://speed.alexjungean.com`
**Status:** Phase 0.5 chrome live on Netlify; measurement host not approved
**Updated:** 2026-09-19

## 1. Product decision

Build a public, one-action browser speed test for personal use, then a row on
`alexjungean.com/tools` (**Open**). Other speed-test sites define the
category; their code, brand, and UI are not sources.

## 2. MVP scope

- `/` is the tool. Start runs download, then upload, then reports latency.
- Show Mbps down, Mbps up, and RTT in milliseconds. Optional jitter.
- One measurement host. Label the Cloudflare colo (for example “edge IAD”).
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
- Phase 0 picked **Cloudflare Worker** (option 1). Caps, Mbps math, HTTP RTT,
  rate limits, and cost are in [docs/MEASUREMENT-CONTRACT.md](docs/MEASUREMENT-CONTRACT.md).
- Options 2 (VPS) and 3 (download-only CDN) are rejected for MVP.
- Do not provision Workers, DNS, KV, or paid egress without explicit approval.
- Never log full client IPs next to results in committed artifacts.

## 6. Phases

### Phase 0

Done on paper: [docs/MEASUREMENT-CONTRACT.md](docs/MEASUREMENT-CONTRACT.md).
Cloudflare Worker; 50 MiB / 8 s download, 25 MiB / 8 s upload, HTTP RTT,
5 tests per hashed IP per UTC day, Workers Paid ~$5/mo list price. No
Worker, DNS, or app scaffold until the host is approved.

### Phase 0.5 — shared chrome

Done: `SiteHeader`, `SiteFooter`, `.page-shell` (113.75rem), tokens, and fonts
copied from `tool-compression`. Legal routes exist. See `docs/SHARED-SUITE.md`.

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
