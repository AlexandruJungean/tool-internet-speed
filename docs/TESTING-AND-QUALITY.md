# Testing and quality

Required scripts: `lint`, `typecheck`, `test`, `test:e2e`, `build`.
Worker: `worker:assets`, `worker:dev`, `worker:deploy`.

## Must cover

- Mbps math from known byte counts and durations (fixture, not live network).
  Canonical cases are in [MEASUREMENT-CONTRACT.md](MEASUREMENT-CONTRACT.md)
  §4 (`12_500_000` bytes / 1 s = 100 Mbps).
- Rate-limit behavior (5th `/session` in a UTC day → 429; KV failure → 503).
  Worker tests in `tests/unit/worker-*.test.ts` cover this without a live host.
- `/down` and `/up` require a session; `/payload.bin` is 404; `/up` over 1 MiB is 413.
- Start keyboard activation and result replacement
- Footer contract
- Error states: timeout, cap reached, blocked

Do not run unbounded live speed tests in CI. Use recorded/fixture timings.
Do not commit `worker/public/payload.bin` (25 MiB, gitignored). Generate it
with `npm run worker:assets` before wrangler.

Do not create application CI until we choose to; the repo already has a
lockfile and tests. Last local run: [CURRENT-STATE.md](CURRENT-STATE.md).
