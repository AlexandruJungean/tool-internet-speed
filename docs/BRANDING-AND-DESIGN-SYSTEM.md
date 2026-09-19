# Branding and design system

This product is part of the **Jungean Tools** suite. Visual language is the
same as the matured apps (`tool-compression`, `tool-conversion`,
`tool-qr-generator`, `tool-onetimesecret`). Source of truth for chrome:
[SHARED-SUITE.md](SHARED-SUITE.md).

## Tokens

| Token | Value | Use |
|---|---|---|
| `--color-brand` | `#678b9e` | CTA, focus, links |
| `--color-brand-light` | `#8aacbb` | hover |
| `--color-background` | `#222222` | page |
| `--color-background-deep` | `#181818` | header/footer |
| `--color-text` | `#f1f4f4` | primary text |
| `--color-text-secondary` | `#bfbfbf` | supporting |
| `--color-text-muted` | `#9a9a9a` | hints, Other tools |
| `--color-error` | `#d66f6f` | errors |
| `--color-product-accent` | `#f43f5e` | unused unless a tiny secondary state |
| `--color-rule` | `#474644` | header/footer hairline |

Do not introduce a unique purple, amber, or green look. Brand teal stays the
suite color.

Headings: **Clash Display** 500/600. Body: **Inter** 400/600. Copy the
`next/font/local` files from `tool-compression`. Dark-first. Radius `0.5rem`.

## Chrome

`SiteHeader`, `SiteFooter`, `.page-shell` (`max-width: 113.75rem`), and the
root flex column are already in this repo. Do not recopy them. Other tools
always points to `https://alexjungean.com/tools`.

## Progressive disclosure

The functional control is the first substantial content. Optional controls
use a closed-by-default disclosure. No marketing hero.

## Footer

See [FOOTER-REQUIREMENT.md](FOOTER-REQUIREMENT.md).
