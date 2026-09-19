/* Document navigation only: Next <Link> prefetches over connect-src. */
/* eslint-disable @next/next/no-html-link-for-pages -- keep tool routes fetch-light */

export default function NotFound() {
  return (
    <main id="main-content" tabIndex={-1} className="page-shell flex-1 py-16">
      <h1 className="font-display text-4xl font-semibold text-text">Page not found</h1>
      <p className="mt-3 max-w-3xl text-sm text-text-secondary">
        Internet Speed Test measures download, upload, and HTTP latency in this browser. This
        address is not a published page.
      </p>
      <p className="mt-6">
        <a
          href="/"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-brand transition-colors hover:text-brand-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          Go to the tool
        </a>
      </p>
    </main>
  );
}
