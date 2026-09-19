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
The production UI already says so. Worker `/up` status:
[CURRENT-STATE.md](CURRENT-STATE.md).

`robots.txt` allows `/` and points at `https://speed.alexjungean.com/sitemap.xml`
(`/`, `/privacy`, `/terms`, `/cookies`, `/legal`).

Search Console is **done**: DNS TXT + Verify + sitemap on
`speed.alexjungean.com`, same as the other tools. Do not add an HTML tag,
Analytics, Tag Manager, or a Google JS snippet.
[DEPLOYMENT.md](DEPLOYMENT.md).

## Open Graph

Done: 1200×630 `src/app/social-card.png` is served by `opengraph-image.tsx`
and `twitter-image.tsx` (same pattern as `tool-password-generator`). Do not
generate a generic OG image in code.

## Suite index

List on `https://alexjungean.com/tools` as **Open** in the **Use them now**
block of `AlexandruJungean/alexandru-jungean-website` (`tools.html`, plus
`llms.txt` / `llms-full.txt`). Same pattern as Password Generator.

```html
<a href="https://speed.alexjungean.com" target="_blank" rel="noopener noreferrer" class="tools-row">
  <div class="tools-row-copy">
    <div class="tools-row-name">Internet Speed Test</div>
    <p class="tools-row-desc">Measure download, upload, and latency to a Cloudflare edge. No account.</p>
  </div>
  <span class="tools-row-action">Open</span>
</a>
```

Legal prose stays on `/privacy`, `/terms`, `/cookies`, `/legal`.
