# Product specification

**Working name:** Internet Speed Test
**Category:** Public Jungean Tool
**Domain:** `https://speed.alexjungean.com`

One Start action. Measure download, upload, and latency in the browser.

## User promise

> Start a test. See download, upload, and ping.

Do not promise ISP-lab accuracy or a worldwide server network.

## Primary workflow

1. Land on `/`. Start is the first useful control.
2. User presses Start (or Enter).
3. Client runs download, then upload, against the approved measurement host.
4. Page shows Mbps down, Mbps up, and latency ms, plus the region caveat.

## Honest limits

| Claim | Allowed |
|---|---|
| Throughput | Browser measurement to this Cloudflare Worker, in Mbps |
| Latency | HTTP RTT to that same Worker, in ms |
| ISP name / VPN | Not in MVP |
| Comparison vs neighbors | Not in MVP |

## Out of scope

Accounts, history, certified results, global map, Netlify Function throughput.
