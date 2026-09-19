# Product specification

**Working name:** Internet Speed Test
**Category:** Public Jungean Tool
**Domain:** `https://speed.alexjungean.com`

One Start action. Measure download, upload, and latency in the browser.

## Current public build (Phase 2, Workers Free)

Start measures **download** (25 MiB static payload) and **HTTP RTT latency**
to one Cloudflare edge. Upload shows as `—`. Do not imply the full MVP
(down + up + ping) is live.

## User promise (full MVP)

> Start a test. See download, upload, and ping.

Do not promise ISP-lab accuracy or a worldwide server network.

## Primary workflow

1. Land on `/`. Start is the first useful control.
2. User presses Start (or Enter).
3. Client opens `/session`, warms up, downloads, then collects HTTP RTT samples.
4. Page shows download Mbps, latency ms, colo caveat, upload as `—`.
5. Upload waits for Workers Paid or a later shrink.

## Honest limits

| Claim | Allowed |
|---|---|
| Throughput | Browser measurement to this Cloudflare Worker, in Mbps. Phase 1 is a 25 MiB download; fast links are noisier. |
| Latency | HTTP RTT to that same Worker, in ms |
| ISP name / VPN | Not in MVP |
| Comparison vs neighbors | Not in MVP |

## Out of scope

Accounts, history, certified results, global map, Netlify Function throughput,
Workers Paid unless explicitly approved.
