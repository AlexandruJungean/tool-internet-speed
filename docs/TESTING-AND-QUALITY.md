# Testing and quality

Required scripts after scaffold: `lint`, `typecheck`, `test`, `test:e2e`, `build`.

## Must cover

- Mbps math from known byte counts and durations (fixture, not live network)
- Rate-limit behavior
- Start keyboard activation and result replacement
- Footer contract
- Error states: timeout, cap reached

Do not run unbounded live speed tests in CI. Use recorded/fixture timings.
Do not create application CI until there is code, a lockfile, and tests.
