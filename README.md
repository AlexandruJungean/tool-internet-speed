# Internet Speed Test

A planned public browser speed test: download, upload, and latency from one
Start action. It is a Jungean Tool, not an Ookla clone and not a certified
ISP lab result.

**Planned URL:** <https://speed.alexjungean.com>
**Local WSL path:** `~/projects/tool-internet-speed`
**GitHub:** `https://github.com/AlexandruJungean/tool-internet-speed.git`
**Status:** planning/documentation scaffold; application code is not started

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
host is a Phase 0 decision and needs explicit approval before provisioning
(see `docs/ARCHITECTURE.md`). Git origin stays HTTPS.

## Read first

1. [IMPLEMENTATION-PLAN.md](IMPLEMENTATION-PLAN.md)
2. [START-PROMPT.md](START-PROMPT.md)
3. [docs/PRODUCT-SPEC.md](docs/PRODUCT-SPEC.md)
4. [docs/UX-AND-INTERACTION.md](docs/UX-AND-INTERACTION.md)
5. [docs/SHARED-SUITE.md](docs/SHARED-SUITE.md)
6. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
7. [docs/SECURITY-AND-PRIVACY.md](docs/SECURITY-AND-PRIVACY.md)
8. [docs/BRANDING-AND-DESIGN-SYSTEM.md](docs/BRANDING-AND-DESIGN-SYSTEM.md)
9. [docs/FOOTER-REQUIREMENT.md](docs/FOOTER-REQUIREMENT.md)
10. [docs/SEO-AND-CONTENT.md](docs/SEO-AND-CONTENT.md)
11. [docs/TESTING-AND-QUALITY.md](docs/TESTING-AND-QUALITY.md)
12. [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)
13. [docs/ROADMAP.md](docs/ROADMAP.md)
14. [docs/CURRENT-STATE.md](docs/CURRENT-STATE.md)

```bash
cd ~/projects/tool-internet-speed
cursor .
```

Paste `START-PROMPT.md` into a dedicated conversation to begin Phase 0.
