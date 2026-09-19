# Internet Speed Test

A public browser speed test: download, upload, and HTTP latency from one
Start action on Workers Free. It is a Jungean Tool, not an Ookla clone and
not a certified ISP lab result.

**Production UI:** <https://speed.alexjungean.com>  
**Measurement host:** <https://speed-measure.alexandrujungean.workers.dev>  
**Local WSL path:** `~/projects/tool-internet-speed`  
**GitHub:** `https://github.com/AlexandruJungean/tool-internet-speed.git`  
**Status:** Live UI on Workers Free (download + upload + ping + OG). Worker
`/up` still needs `npm run worker:deploy`. Do not add Paid.

> Start a test. See download, upload, and ping.

## Product

- Homepage is the tool. One Start control. No account.
- Report download Mbps, upload Mbps, and latency (ms). Jitter from the same
  ping samples.
- Honest limits: one Cloudflare edge, browser-based, not a multi-server ISP lab.
- Rate-limit tests. Stay on Workers Free (1 MiB `/up` discard, 25 MiB `/down`).
- Suite chrome from `tool-compression`. List on
  [alexjungean.com/tools](https://alexjungean.com/tools) as **Open** when you
  want the public row.

## Out of scope

Accounts, history, Ookla/ISP certification, a worldwide server map, VPN/ISP
naming, Netlify Function throughput, Workers Paid ($5 / month).

## Stack

Next.js App Router, TypeScript, Tailwind CSS, Netlify for the UI. Measurement
host is Cloudflare Worker `speed-measure` per
`docs/MEASUREMENT-CONTRACT.md`. Git origin stays HTTPS.

## Read first

1. [docs/CURRENT-STATE.md](docs/CURRENT-STATE.md) — live IDs and leftovers
2. [START-PROMPT.md](START-PROMPT.md) — paste this into a new chat
3. [docs/PRODUCT-SPEC.md](docs/PRODUCT-SPEC.md)
4. [docs/MEASUREMENT-CONTRACT.md](docs/MEASUREMENT-CONTRACT.md)
5. [docs/UX-AND-INTERACTION.md](docs/UX-AND-INTERACTION.md)
6. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
7. [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)
8. [docs/CLOUDFLARE-SETUP.md](docs/CLOUDFLARE-SETUP.md)
9. [docs/SHARED-SUITE.md](docs/SHARED-SUITE.md)
10. [docs/SECURITY-AND-PRIVACY.md](docs/SECURITY-AND-PRIVACY.md)
11. [docs/SEO-AND-CONTENT.md](docs/SEO-AND-CONTENT.md)
12. [docs/TESTING-AND-QUALITY.md](docs/TESTING-AND-QUALITY.md)
13. [docs/ROADMAP.md](docs/ROADMAP.md)
14. [docs/FOOTER-REQUIREMENT.md](docs/FOOTER-REQUIREMENT.md)
15. [docs/BRANDING-AND-DESIGN-SYSTEM.md](docs/BRANDING-AND-DESIGN-SYSTEM.md)

```bash
cd ~/projects/tool-internet-speed
npm install
npm run dev
```

Local UI: <http://localhost:3000>

Required scripts: `lint`, `typecheck`, `test`, `test:e2e`, `build`.
Worker: `worker:assets`, `worker:dev`, `worker:deploy`.
CI: `.github/workflows/ci.yml` (gitleaks + quality/e2e, SHA-pinned, no deploy).

Do not move `alexjungean.com` nameservers. Do not add Workers Paid.
