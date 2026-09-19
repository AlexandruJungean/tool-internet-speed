# Testing and quality

Required scripts after scaffold: `lint`, `typecheck`, `test`, `test:e2e`, `build`.

## Must cover

- Mbps math from known byte counts and durations (fixture, not live network).
  Canonical cases are in [MEASUREMENT-CONTRACT.md](MEASUREMENT-CONTRACT.md)
  §4 (`12_500_000` bytes / 1 s = 100 Mbps).
- Rate-limit behavior (5th `/session` in a UTC day → 429; KV failure → 503).
  Worker tests in `tests/unit/worker-*.test.ts` cover this without a live host.
- Start keyboard activation and result replacement
- Footer contract
- Error states: timeout, cap reached

Do not run unbounded live speed tests in CI. Use recorded/fixture timings.
Do not create application CI until there is code, a lockfile, and tests.
