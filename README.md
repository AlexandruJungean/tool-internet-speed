# Internet Speed Test

Measure download speed, upload speed, and latency from the browser with one Start button. No account.

**Live:** <https://speed.alexjungean.com>

## What it does

- Reports download and upload in Mbps and latency in milliseconds, with jitter from the same ping samples.
- Runs the whole test from a single Start action on the homepage.
- States its limits plainly: it measures the path from your browser to one Cloudflare edge location. It is not
  a multi-server ISP lab and not a certified result.

## How it works

The interface is a static Next.js site on Netlify. Netlify Functions have short timeouts and small bodies, so
they cannot serve a real throughput test; the bytes are served by a separate Cloudflare Worker in `worker/`.

```text
browser
-> Start
-> POST /session   (Worker + KV: rate limit, signed session token)
-> GET  /down      (warm-up laps, then a scored 25 MiB download)
-> POST /up        (1 MiB posts, stream-discarded, up to 48 MiB or 8 s)
-> GET  /ping x 5  (HTTP round-trip time; first sample discarded, median of the rest)
-> render download Mbps + upload Mbps + latency ms
```

- A public speed test is an egress amplifier, so every test starts with a session. The Worker issues a
  short-lived token signed with HMAC-SHA256 and bound to a hash of the client IP; `/down`, `/up`, and `/ping`
  require it.
- Tests are capped per hashed IP per UTC day, and the limiter fails closed.
- The measurement host is designed to stay inside the Cloudflare Workers free plan, including its 10 ms CPU
  limit: downloads are a static asset and uploads are discarded as they stream.
- Throughput results are not stored next to the token, the IP, or its hash.

## Stack

Next.js App Router, TypeScript, and Tailwind CSS on Netlify for the interface; a Cloudflare Worker with KV for
measurement. Tests use Vitest and Playwright. CI runs gitleaks, lint, type checks, tests, the build, and the
end-to-end suite on every push, with actions pinned by commit SHA.

## Run locally

Requires Node 22 or newer.

```bash
npm install
npm run dev
```

The interface runs at <http://localhost:3000>. To run the measurement Worker locally:

```bash
npm run worker:dev
```

Checks:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

## Documentation

| Doc | What it covers |
|---|---|
| [Measurement contract](docs/MEASUREMENT-CONTRACT.md) | Routes, caps, how Mbps and latency are computed, rate limits, cost |
| [Architecture](docs/ARCHITECTURE.md) | Runtime flow and why the measurement host is a Worker |
| [Security and privacy](docs/SECURITY-AND-PRIVACY.md) | What is collected and what is not |
| [Product spec](docs/PRODUCT-SPEC.md) | Scope |
| [Testing](docs/TESTING-AND-QUALITY.md) | Test suite and release checks |

## Limits

One edge location, browser-based, HTTP latency rather than ICMP ping. Not included: accounts, history, a
worldwide server map, and ISP certification.

## Related tools

Part of a set of free browser tools listed at [alexjungean.com/tools](https://alexjungean.com/tools):

- [QR Generator](https://qr.alexjungean.com) ([source](https://github.com/AlexandruJungean/tool-qr-generator))
- [File Compression](https://compress.alexjungean.com) ([source](https://github.com/AlexandruJungean/tool-compression))
- [File Conversion](https://convert.alexjungean.com) ([source](https://github.com/AlexandruJungean/tool-conversion))
- [Password Generator](https://password.alexjungean.com) ([source](https://github.com/AlexandruJungean/tool-password-generator))

## License

Proprietary. The source is public so it can be read and reviewed; copying, modifying, or reusing it needs
written permission. See [LICENSE](LICENSE).

Built by [Alexandru Jungean](https://alexjungean.com).
