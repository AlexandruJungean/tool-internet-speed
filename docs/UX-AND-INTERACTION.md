# UX and interaction contract

**Status:** normative for the Free build (download + upload + HTTP latency)

## Shared chrome

Use the existing `SiteHeader` + `main.page-shell` + `SiteFooter`.
See [SHARED-SUITE.md](SHARED-SUITE.md). Do not recopy chrome.

## Objective

**Start → download → upload → ping → numbers.** No marketing gate, no extra
fields.

## First viewport

```text
Compact header
H1 sr-only (Internet Speed Test)
Start
Idle hint: download · upload · ping · one Cloudflare edge
```

## States

`idle → running (session) → running (warmup) → running (download) → running (upload) → running (latency) → result | error | rate-limited`

A new Start replaces the previous result. Do not silently average.

After a result, keep the scored-25 MiB / sequential HTTP upload / one-edge /
not-certified caveat visible. Show how many tests remain today from
`limits.testsRemainingToday` as soon as `/session` returns — before
throughput — and keep it on result and error. When remaining is above zero,
say a retry in the same minute may need to wait (burst). Show jitter under
latency only when at least two scored ping samples exist.

If upload or ping fails after a scored download, keep the download number
(and upload, if it scored) next to the error. Do not wipe a finished phase.

## Mobile and keyboard

Start stays above the fold at 360×800. Enter activates Start when it is
focused. Errors are actionable (timeout, blocked, cap reached).

## Release acceptance

Footer contract. Start is the first useful tab stop after skip-link/header.
