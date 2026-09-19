# Internet Speed Test — implementation plan

**Repository:** `tool-internet-speed`
**Production domain:** `https://speed.alexjungean.com`
**Status:** Phase 1 coded on Workers Free (Start + 25 MiB static download). Deploy Worker + publish UI next; then Phase 2.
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
- Measurement endpoints live on
  `https://speed-measure.alexandrujungean.workers.dev`, not as an open proxy

## 5. Technical boundaries

- Next.js on Netlify for the UI.
- Phase 0 picked **Cloudflare Worker** (option 1). Caps, Mbps math, HTTP RTT,
  rate limits, and cost are in [docs/MEASUREMENT-CONTRACT.md](docs/MEASUREMENT-CONTRACT.md).
- Options 2 (VPS) and 3 (download-only CDN) are rejected for MVP.
- Worker `speed-measure` exists. Phase 1 script is in `worker/`; the live
  URL is Hello World until deploy. Stay on Workers Free. Do not move
  `alexjungean.com` nameservers. Vanity `speed-measure.alexjungean.com` is
  postponed (`docs/CLOUDFLARE-SETUP.md`).
- Never log full client IPs next to results in committed artifacts.

## 6. Phases

### Phase 0

Done: [docs/MEASUREMENT-CONTRACT.md](docs/MEASUREMENT-CONTRACT.md). Host is
a Cloudflare Worker. **Free revision (2026-09-19):** 25 MiB static download.
Do not reopen the host pick. Do not add Paid unless upload or a 50 MiB
generated stream is approved.

### Phase 0.5 — shared chrome

Done and published at `https://speed.alexjungean.com`. See
`docs/SHARED-SUITE.md` and `docs/CURRENT-STATE.md`.

### Phase 1 — coded, not published

Start + download-only in this repo, **Workers Free**. Worker script is
`worker/` (`/health`, `/session`, `/down` via static `payload.bin`, CORS,
KV daily + session/down burst). UI defaults to
`https://speed-measure.alexandrujungean.workers.dev`. Replace Hello World
with `npm run worker:deploy` after the KV id is set. Do not upgrade to
Paid for this phase. Publish the UI before calling production Start live.

### Phase 2

After production Start is live: `/ping` + latency/jitter in the UI, still on
Workers Free. **Do not implement `/up` on Free.** Upload needs Paid or a
later shrink. Still no `/tools` row until Start is real.

## 7. Definition of done

- Start is the first useful action; keyboard accessible.
- Results show units (Mbps, ms) and the region caveat.
- A second Start replaces the previous result; it does not average silently.
- Footer contract passes. Lint, typecheck, tests, and production build pass.
- Not listed on `/tools` until live.
