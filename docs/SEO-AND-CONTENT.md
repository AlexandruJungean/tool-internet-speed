# Content and listing

This is a personal utility first, then a row on
[alexjungean.com/tools](https://alexjungean.com/tools). It is not an SEO
microsite.

## Homepage

`/` is the tool. Visible title lives in `SiteHeader`. Use `h1.sr-only` for
the product name. No hero, FAQ, keyword blocks, or pair-landing routes.

Honest metadata in `layout.tsx` is enough (title, description, canonical).
Do not invent usage counts or “best online speed test” claims. Do not
describe the live tool as a full down/up/ping test while Phase 1 is
download-only.

`robots.txt` allows `/` and points at `https://speed.alexjungean.com/sitemap.xml`
(`/`, `/privacy`, `/terms`, `/cookies`, `/legal`).

Search Console verification is DNS TXT on `speed.alexjungean.com`, same as the
other tools. Do not add an HTML tag, Analytics, Tag Manager, or a Google JS
snippet. Then submit the sitemap. Operator clicks are in
[DEPLOYMENT.md](DEPLOYMENT.md).

## Open Graph

Before launch, add a 1200×630 `src/app/social-card.png` and serve it with
`opengraph-image.tsx` (same pattern as `tool-password-generator`). Do not
generate a generic OG image in code.

## Suite index

When the app is live, add it to the **Use them now** list on
`https://alexjungean.com/tools` as **Open**. Until then, do not publish a
dead Open link.

Legal prose stays on `/privacy`, `/terms`, `/cookies`, `/legal`.
