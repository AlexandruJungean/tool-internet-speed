# Product specification

**Working name:** Internet Speed Test
**Category:** Public Jungean Tool
**Domain:** `https://speed.alexjungean.com`

One Start action. Measure download, upload, and latency in the browser.

## Current public build (Phase 1, Workers Free)

Start measures **download only** (25 MiB static payload to one Cloudflare
edge). Upload and latency show as `—`. The UI must say this. Do not imply
the full MVP is live.

## User promise (full MVP)

> Start a test. See download, upload, and ping.

Do not promise ISP-lab accuracy or a worldwide server network.

## Primary workflow

1. Land on `/`. Start is the first useful control.
2. User presses Start (or Enter).
3. Client opens `/session`, warms up, then downloads from the Worker.
4. Phase 1: page shows download Mbps, colo caveat, upload/latency as `—`.
5. Phase 2 (after Start is live; still Free): add HTTP RTT ms. Upload waits
   for Workers Paid or a later shrink.

## Honest limits

| Claim | Allowed |
|---|---|
| Throughput | Browser measurement to this Cloudflare Worker, in Mbps. Phase 1 is a 25 MiB download; fast links are noisier. |
| Latency | HTTP RTT to that same Worker, in ms — Phase 2 |
| ISP name / VPN | Not in MVP |
| Comparison vs neighbors | Not in MVP |

## Out of scope

Accounts, history, certified results, global map, Netlify Function throughput,
Workers Paid unless explicitly approved.
