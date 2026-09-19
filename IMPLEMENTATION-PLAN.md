# Internet Speed Test — implementation plan

**Repository:** `tool-internet-speed`
**Production domain:** `https://speed.alexjungean.com`
**Status:** Built for Workers Free (Start + 25 MiB download + 1 MiB upload posts + HTTP latency). No Paid. Production still needs `worker:deploy` + UI republish for `/up`.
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
- Stay on Workers Free. Upload is a 1 MiB discard, not a Paid stream.

## 3. Explicit non-goals

- Accounts, saved history, or social sharing cards as a product requirement
- “Certified” ISP results or Ookla-compatible servers
- A global server picker
- Unbounded tests that can run a bandwidth bill
- Implementing throughput inside Netlify Functions
- Workers Paid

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
- Worker `speed-measure` is live on Workers Free
  (`/health`, `/session`, `/down`, `/ping`). `/up` is in this repo (1 MiB
  discard). Do not move `alexjungean.com`
  nameservers. Vanity `speed-measure.alexjungean.com` is postponed
  (`docs/CLOUDFLARE-SETUP.md`).
- Never log full client IPs next to results in committed artifacts.

## 6. Phases

### Phase 0

Done: [docs/MEASUREMENT-CONTRACT.md](docs/MEASUREMENT-CONTRACT.md). Host is
a Cloudflare Worker. **Free-only revision (2026-09-19):** 25 MiB static
download + 1 MiB `/up`. Do not reopen the host pick. Do not add Paid.

### Phase 0.5 — shared chrome

Done and published at `https://speed.alexjungean.com`. See
`docs/SHARED-SUITE.md` and `docs/CURRENT-STATE.md`.

### Phase 1 — live

Start + download-only on **Workers Free**. Worker
`https://speed-measure.alexandrujungean.workers.dev` serves `/health`,
`/session`, `/down` (static `payload.bin`). Production UI
`https://speed.alexjungean.com` runs Start.

### Phase 2

**Done** on Free: `/ping` + latency/jitter, then `/up` as 1 MiB sequential
POSTs (5 MiB cap). Listing on `/tools` is a separate operator step.

## 7. Definition of done

- Start is the first useful action; keyboard accessible.
- Results show units (Mbps, ms) and the region caveat.
- A second Start replaces the previous result; it does not average silently.
- Footer contract passes. Lint, typecheck, tests, and production build pass.
- Listing on `/tools` is a separate operator step (Start is already live).
