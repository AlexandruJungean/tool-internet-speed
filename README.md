# Internet Speed Test

A public browser speed test: download, upload, and HTTP latency from one
Start action on Workers Free. It is a Jungean Tool, not an Ookla clone and
not a certified ISP lab result.

**Production UI:** <https://speed.alexjungean.com>
**Measurement host:** <https://speed-measure.alexandrujungean.workers.dev>
**Local WSL path:** `~/projects/tool-internet-speed`
**GitHub:** `https://github.com/AlexandruJungean/tool-internet-speed.git`
**Status:** Built for Workers Free (Start + 25 MiB download + 1 MiB upload posts + HTTP latency). No Paid. Production still needs `worker:deploy` + UI republish for `/up`.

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
  [alexjungean.com/tools](https://alexjungean.com/tools) as **Open** when you
  want the public row (Start is already live).
- Stay on Workers Free. Do not add Workers Paid.

## Explicit non-goals (MVP)

- User accounts, history sync, or leaderboards
- Claiming Ookla/Netflix/ISP certification
- Worldwide test-server map
- VPN detection or ISP naming as a product promise
- Running the throughput test inside a Netlify Function (timeout/body limits)
- Workers Paid ($5 / month)

## Stack

Next.js App Router, TypeScript, Tailwind CSS, Netlify for the UI. Measurement
host is Cloudflare Worker `speed-measure` per
`docs/MEASUREMENT-CONTRACT.md`. Git origin stays HTTPS.

## Read first

1. [docs/CURRENT-STATE.md](docs/CURRENT-STATE.md)
2. [IMPLEMENTATION-PLAN.md](IMPLEMENTATION-PLAN.md)
3. [START-PROMPT.md](START-PROMPT.md)
4. [docs/PRODUCT-SPEC.md](docs/PRODUCT-SPEC.md)
5. [docs/UX-AND-INTERACTION.md](docs/UX-AND-INTERACTION.md)
6. [docs/SHARED-SUITE.md](docs/SHARED-SUITE.md)
7. [docs/MEASUREMENT-CONTRACT.md](docs/MEASUREMENT-CONTRACT.md)
8. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
9. [docs/SECURITY-AND-PRIVACY.md](docs/SECURITY-AND-PRIVACY.md)
10. [docs/BRANDING-AND-DESIGN-SYSTEM.md](docs/BRANDING-AND-DESIGN-SYSTEM.md)
11. [docs/FOOTER-REQUIREMENT.md](docs/FOOTER-REQUIREMENT.md)
12. [docs/SEO-AND-CONTENT.md](docs/SEO-AND-CONTENT.md)
13. [docs/TESTING-AND-QUALITY.md](docs/TESTING-AND-QUALITY.md)
14. [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)
15. [docs/ROADMAP.md](docs/ROADMAP.md)
16. [docs/CLOUDFLARE-SETUP.md](docs/CLOUDFLARE-SETUP.md)

```bash
cd ~/projects/tool-internet-speed
npm install
npm run dev
```

Local UI: <http://localhost:3000>

Required scripts: `lint`, `typecheck`, `test`, `test:e2e`, `build`.

The Free product is download + upload + ping (25 MiB down, 1 MiB upload
posts). Production still needs `worker:deploy` + UI republish for `/up`.
Copy `START-PROMPT.md` into a new conversation. Do not move
`alexjungean.com` nameservers. Do not add Workers Paid.
