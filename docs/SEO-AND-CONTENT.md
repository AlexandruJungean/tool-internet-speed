# Content and listing

This is a personal utility first, then a row on
[alexjungean.com/tools](https://alexjungean.com/tools). It is not an SEO
microsite.

## Homepage

`/` is the tool. Visible title lives in `SiteHeader`. Use `h1.sr-only` for
the product name. No hero, FAQ, keyword blocks, or pair-landing routes.

Honest metadata in `layout.tsx` is enough (title, description, canonical).
Do not invent usage counts or “best online speed test” claims.

## Open Graph

Before launch, add a 1200×630 `src/app/social-card.png` and serve it with
`opengraph-image.tsx` (same pattern as `tool-password-generator`). Do not
generate a generic OG image in code.

## Suite index

When the app is live, add it to the **Use them now** list on
`https://alexjungean.com/tools` as **Open**. Until then, do not publish a
dead Open link.

Legal prose stays on `/privacy`, `/terms`, `/cookies`, `/legal`.
