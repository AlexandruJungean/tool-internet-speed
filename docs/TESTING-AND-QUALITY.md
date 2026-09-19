# Testing and quality

Required scripts: `lint`, `typecheck`, `test`, `test:e2e`, `build`.
Worker: `worker:assets`, `worker:dev`, `worker:deploy`, `worker:smoke`
(two live requests only: `/health` 204 and `/up` without session 401).
Do not put `worker:smoke` in CI.

## Must cover

- Mbps math from known byte counts and durations (fixture, not live network).
  Canonical cases are in [MEASUREMENT-CONTRACT.md](MEASUREMENT-CONTRACT.md)
  §4 (`12_500_000` bytes / 1 s = 100 Mbps).
- Rate-limit behavior (default 5th `/session` in a UTC day → 429; KV get/put
  failure → 503; one key `rl:{day}:{ipHash}`; Worker var `DAILY_TESTS_PER_IP`
  may lower the default to 1–5; values above 5 are ignored).
  Worker tests in `tests/unit/worker-*.test.ts` cover this without a live host.
- `/down` and `/up` require a session; `/payload.bin` is 404; `/up` over 1 MiB is 413.
- Start keyboard activation and result replacement
- Footer contract
- Error states: timeout, cap reached, blocked

Do not run unbounded live speed tests in CI. Use recorded/fixture timings.
Do not commit `worker/public/payload.bin` (25 MiB, gitignored). Generate it
with `npm run worker:assets` before wrangler.

CI is `.github/workflows/ci.yml`: gitleaks, then `lint` / `typecheck` /
`test` / `build` / `test:e2e`. Actions are SHA-pinned (same pins as
`tool-file-transfer` / `tool-onetimesecret`). `npm ci --ignore-scripts`.
No deploy and no live speed test. Last local run:
[CURRENT-STATE.md](CURRENT-STATE.md).
