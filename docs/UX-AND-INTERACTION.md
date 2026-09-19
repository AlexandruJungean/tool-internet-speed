# UX and interaction contract

**Status:** normative for Phase 1 (download-only on Workers Free)

## Shared chrome

Use `SiteHeader` + `main.page-shell` + `SiteFooter` from `tool-compression`.
See `docs/SHARED-SUITE.md`.

## Objective

**Start → download → numbers.** Upload and latency are shown as `—` until
Phase 2. No marketing gate, no extra fields.

## First viewport

```text
Compact header
H1 sr-only (Internet Speed Test)
Start
Idle hint: download · 25 MiB · one Cloudflare edge
```

## States

`idle → running (download) → result | error | rate-limited`

Phase 2 may add `running (latency)`. Do not add `running (upload)` on Free.

A new Start replaces the previous result. Do not silently average.

After a result, keep the 25 MiB / one-edge / not-certified caveat visible.

## Mobile and keyboard

Start stays above the fold at 360×800. Enter activates Start when it is
focused. Errors are actionable (timeout, blocked, cap reached).

## Release acceptance

Footer contract. Start is the first useful tab stop after skip-link/header.
