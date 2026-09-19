# Shared suite chrome

These tools exist first for personal use, then as entries on
[alexjungean.com/tools](https://alexjungean.com/tools). They are not
separate SEO products.

Chrome is **already copied** from the matured **`tool-compression`** app.
Do not recopy. Do not invent a new header, footer, container, or palette.

## Files that came from compression

| File | Why |
|---|---|
| `src/app/globals.css` | Tokens + `.page-shell` |
| `src/app/layout.tsx` | Fonts, skip link, header/footer shell |
| `src/app/fonts/*` | Clash Display + Inter |
| `src/components/SiteHeader.tsx` | Logo · product name · Other tools |
| `src/components/SiteFooter.tsx` | Attribution + legal nav |
| `src/lib/legal.ts` | Portfolio + `/tools` URLs, footer links |
| `public/logo.webp`, `public/logo-500.webp` | Header logo |

Change only product name, domain, and the tool surface inside `<main>`.
Do not pull those files again.

## Header

`SiteHeader` is three cells on `sm+`: logo (links to `https://alexjungean.com`),
centered product name (`href="/"`), **Other tools** (`https://alexjungean.com/tools`).
Below `sm`, the name wraps to a second row. Do not add a marketing nav.

## Footer

`SiteFooter`: `Developed by Alexandru Jungean` → `https://alexjungean.com`
(`target="_blank"`, `rel="noopener noreferrer"`), plus Privacy, Terms,
Cookies, Legal notice. Same classes as compression (`text-text-muted`,
`hover:text-text`).

## Layout

```css
.page-shell {
  width: 100%;
  max-width: 113.75rem; /* 1820px */
  margin-inline: auto;
  padding-inline: 2.5rem;
}
@media (max-width: 991px) { padding-inline: 2rem; }
@media (max-width: 767px) { padding-inline: 1rem; }
```

Root: `flex min-h-screen flex-col`. Header and footer are chrome. Main is
`page-shell py-6 md:py-8`. Homepage `h1` is `sr-only`; the visible title is
the header product name. No hero, FAQ, or keyword blocks above the tool.

## Tokens (identical to compression)

| Token | Value |
|---|---|
| `--color-brand` | `#678b9e` |
| `--color-brand-light` | `#8aacbb` |
| `--color-background` | `#222222` |
| `--color-background-deep` | `#181818` |
| `--color-text` | `#f1f4f4` |
| `--color-text-secondary` | `#bfbfbf` |
| `--color-text-muted` | `#9a9a9a` |
| `--color-error` | `#d66f6f` |
| `--color-product-accent` | `#f43f5e` (unused unless a tiny secondary state needs it) |
| `--color-rule` | `#474644` |

Radius `0.5rem`. Panels `bg-white/[0.03]`. Brand wash
`rgba(103,139,158,0.06)`. CTAs and focus use **brand teal**, not a unique
product color.

## UX over SEO

The page is the tool. Legal copy lives on `/privacy`, `/terms`, `/cookies`,
`/legal`. Do not add pair/landing routes or marketing sections to rank. When
you want the public row, list it on `alexjungean.com/tools` as **Open**.
Listing is a separate operator step. The Free product scores download,
upload, and HTTP ping. Do not add Workers Paid.
