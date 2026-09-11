# Footer requirement

Match `tool-compression` `src/components/SiteFooter.tsx`.

Every public page must render this visible attribution:

> Developed by [Alexandru Jungean](https://alexjungean.com)

The rendered text is exactly `Developed by Alexandru Jungean`.
The name is spelled and capitalized exactly **Alexandru Jungean**.

## Required markup

```tsx
<footer data-testid="site-footer" className="border-t border-rule bg-background-deep">
  <div className="page-shell flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between">
    <p className="text-xs text-text-muted">
      Developed by{" "}
      <a
        href="https://alexjungean.com"
        target="_blank"
        rel="noopener noreferrer"
        className="transition-colors hover:text-text"
      >
        Alexandru Jungean
      </a>
    </p>
    <nav aria-label="Legal" className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-text-muted">
      <a className="transition-colors hover:text-text" href="/privacy">Privacy</a>
      <a className="transition-colors hover:text-text" href="/terms">Terms</a>
      <a className="transition-colors hover:text-text" href="/cookies">Cookies</a>
      <a className="transition-colors hover:text-text" href="/legal">Legal notice</a>
    </nav>
  </div>
</footer>
```

## Rules

- Shared root-layout footer on every public page, including the homepage tool.
- Anchor opens `https://alexjungean.com` in a new tab with `noopener noreferrer`.
- Do not add `nofollow` or replace the link with plain text.
- Legal nav is the same four links as compression.

## Required test

Assert the footer contains the exact text, exact destination, `_blank`,
`noopener noreferrer`, and the four legal labels.
