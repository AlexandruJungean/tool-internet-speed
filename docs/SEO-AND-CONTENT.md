# Content and listing

This is a personal utility first, then a row on
[alexjungean.com/tools](https://alexjungean.com/tools). It is not an SEO
microsite.

## Homepage

`/` is the tool. Visible title lives in `SiteHeader`. Use `h1.sr-only` for
the product name. No hero, FAQ, keyword blocks, or pair-landing routes.

Honest metadata in `layout.tsx` is enough (title, description, canonical,
theme-color, 1200×630 Open Graph / Twitter image). Do not invent usage
counts or “best online speed test” claims. The product is download +
upload + ping on Workers Free; keep the 1 MiB upload shrink honest.
Production UI is behind the repo until leftover 1 in
[CURRENT-STATE.md](CURRENT-STATE.md).

`robots.txt` allows `/` and points at `https://speed.alexjungean.com/sitemap.xml`
(`/`, `/privacy`, `/terms`, `/cookies`, `/legal`).

Search Console verification is DNS TXT on `speed.alexjungean.com`, same as the
other tools. Do not add an HTML tag, Analytics, Tag Manager, or a Google JS
snippet. Then submit the sitemap. Operator clicks are in
[DEPLOYMENT.md](DEPLOYMENT.md).

## Open Graph

Done: 1200×630 `src/app/social-card.png` is served by `opengraph-image.tsx`
and `twitter-image.tsx` (same pattern as `tool-password-generator`). Do not
generate a generic OG image in code.

## Suite index

Start is live. Add it to the **Use them now** list on
`https://alexjungean.com/tools` as **Open** when you want the public row.

Legal prose stays on `/privacy`, `/terms`, `/cookies`, `/legal`.
