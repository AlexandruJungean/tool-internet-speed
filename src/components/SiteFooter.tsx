import { FOOTER_LEGAL_LINKS } from "@/lib/legal";

export function SiteFooter() {
  return (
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
        <nav
          aria-label="Legal"
          className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-text-muted"
        >
          {FOOTER_LEGAL_LINKS.map((item) => (
            <a
              key={item.href}
              className="transition-colors hover:text-text"
              href={item.href}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
