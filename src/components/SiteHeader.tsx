/* Document navigation only: Next <Link> prefetches over connect-src. */
/* eslint-disable @next/next/no-html-link-for-pages -- keep tool routes fetch-light */
/* eslint-disable @next/next/no-img-element -- next/image optimization would fetch */
import { PRODUCT_NAME } from "@/lib/env";
import { LEGAL } from "@/lib/legal";

export function SiteHeader() {
  return (
    <header className="border-b border-rule bg-background-deep">
      <div className="page-shell grid grid-cols-2 items-center gap-x-3 gap-y-3 py-4 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:py-5 md:py-6">
        <a
          href={LEGAL.portfolioUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-w-0 items-center justify-self-start"
          title="Alexandru Jungean"
        >
          <img
            src="/logo.webp"
            srcSet="/logo-500.webp 500w, /logo.webp 3210w"
            sizes="(max-width: 639px) 112px, (max-width: 767px) 128px, 160px"
            width={3210}
            height={600}
            alt="Alexandru Jungean"
            className="block h-auto w-28 max-w-full object-contain sm:w-32 md:w-40"
          />
        </a>
        <a
          href="/"
          className="col-span-2 order-last justify-self-center text-center font-display text-xl font-medium leading-none sm:col-span-1 sm:order-none sm:text-2xl md:text-3xl"
        >
          {PRODUCT_NAME}
        </a>
        <a
          href={LEGAL.toolsIndexUrl}
          className="inline-flex min-h-11 items-center justify-self-end whitespace-nowrap text-sm leading-none text-text-muted transition-colors hover:text-text"
        >
          Other tools
        </a>
      </div>
    </header>
  );
}
