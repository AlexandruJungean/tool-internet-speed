# Product specification

**Working name:** Internet Speed Test  
**Category:** Public Jungean Tool  
**Domain:** `https://speed.alexjungean.com`

One Start action. Measure download, upload, and latency in the browser.

## What the product is

Start measures **download** (scored 25 MiB after a 3 MiB warmup and one
discarded 25 MiB lap), **upload** (1 MiB POSTs until 8 s or 48 MiB), and
**HTTP RTT latency** to one Cloudflare edge. Stay on Workers
Free. Do not add Paid.

Live IDs and leftovers: [CURRENT-STATE.md](CURRENT-STATE.md).

## User promise

> Start a test. See download, upload, and ping.

Do not promise ISP-lab accuracy or a worldwide server network.

## Primary workflow

1. Land on `/`. Start is the first useful control.
2. User presses Start (or Enter).
3. Client opens `/session`, warms up, downloads, uploads, then collects HTTP RTT samples.
4. Page shows download Mbps, upload Mbps, latency ms, and the colo caveat.

A second Start **replaces** the previous numbers. Do not average runs.

## Honest limits

| Claim | Allowed |
|---|---|
| Throughput | Browser measurement to this Cloudflare Worker, in Mbps. Scored 25 MiB download after warmup; 1 MiB upload posts until 8 s or 48 MiB. |
| Latency | HTTP RTT to that same Worker, in ms |
| ISP name / VPN | Not in MVP |
| Comparison vs neighbors | Not in MVP |

## Out of scope

Accounts, history, certified results, global map, Netlify Function throughput,
Workers Paid.
