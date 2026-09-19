# Internet Speed Test

A planned public browser speed test: download, upload, and latency from one
Start action. It is a Jungean Tool, not an Ookla clone and not a certified
ISP lab result.

**Production UI:** <https://speed.alexjungean.com>
**Measurement host:** <https://speed-measure.alexandrujungean.workers.dev>
**Local WSL path:** `~/projects/tool-internet-speed`
**GitHub:** `https://github.com/AlexandruJungean/tool-internet-speed.git`
**Status:** Phase 1 coded on Workers Free (Start + 25 MiB static download). Worker deploy and UI publish still needed.

> Start a test. See download, upload, and ping.

## Approved MVP

- Homepage is the tool. One Start control. No account.
- Report download Mbps, upload Mbps, and latency (ms). Jitter if it is cheap
  to measure from the same samples.
- Honest limits in the UI: one region, browser-based, not a substitute for a
  multi-server ISP speedtest network.
- Rate-limit tests. Egress can cost money; do not ship an unbounded public
  firehose.
- Suite chrome from `tool-compression`. List on
  [alexjungean.com/tools](https://alexjungean.com/tools) only after the app is
  live, as **Open**.

## Explicit non-goals (MVP)

- User accounts, history sync, or leaderboards
- Claiming Ookla/Netflix/ISP certification
- Worldwide test-server map
- VPN detection or ISP naming as a product promise
- Running the throughput test inside a Netlify Function (timeout/body limits)

## Stack

Next.js App Router, TypeScript, Tailwind CSS, Netlify for the UI. Measurement
host is Cloudflare Worker `speed-measure` per
`docs/MEASUREMENT-CONTRACT.md`. Git origin stays HTTPS.

## Read first

1. [IMPLEMENTATION-PLAN.md](IMPLEMENTATION-PLAN.md)
2. [START-PROMPT.md](START-PROMPT.md)
3. [docs/PRODUCT-SPEC.md](docs/PRODUCT-SPEC.md)
4. [docs/UX-AND-INTERACTION.md](docs/UX-AND-INTERACTION.md)
5. [docs/SHARED-SUITE.md](docs/SHARED-SUITE.md)
6. [docs/MEASUREMENT-CONTRACT.md](docs/MEASUREMENT-CONTRACT.md)
7. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
8. [docs/SECURITY-AND-PRIVACY.md](docs/SECURITY-AND-PRIVACY.md)
9. [docs/BRANDING-AND-DESIGN-SYSTEM.md](docs/BRANDING-AND-DESIGN-SYSTEM.md)
10. [docs/FOOTER-REQUIREMENT.md](docs/FOOTER-REQUIREMENT.md)
11. [docs/SEO-AND-CONTENT.md](docs/SEO-AND-CONTENT.md)
12. [docs/TESTING-AND-QUALITY.md](docs/TESTING-AND-QUALITY.md)
13. [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)
14. [docs/ROADMAP.md](docs/ROADMAP.md)
15. [docs/CURRENT-STATE.md](docs/CURRENT-STATE.md)
16. [docs/CLOUDFLARE-SETUP.md](docs/CLOUDFLARE-SETUP.md)

```bash
cd ~/projects/tool-internet-speed
npm install
npm run dev
```

Local UI: <http://localhost:3000>

Required scripts: `lint`, `typecheck`, `test`, `test:e2e`, `build`.

Phase 1 is in this tree on Workers Free (25 MiB static download). Deploy the
Worker (`npm run worker:deploy`), then publish the UI. Phase 2 is upload +
latency. Copy `START-PROMPT.md` into a new conversation for that. Do not move
`alexjungean.com` nameservers.
