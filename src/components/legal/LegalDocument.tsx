import type { ReactNode } from "react";
import { LEGAL, LEGAL_DOCUMENTS } from "@/lib/legal";

const linkClass = "text-brand-light underline underline-offset-2";

export function LegalDocument({
  path,
  title,
  description,
  children,
}: {
  path: (typeof LEGAL_DOCUMENTS)[number]["path"];
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main id="main-content" tabIndex={-1} className="page-shell flex-1 py-8 md:py-10">
      <div className="max-w-3xl">
        <nav aria-label="Legal documents" className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-text-secondary">
          {LEGAL_DOCUMENTS.map((document) => (
            <a
              key={document.path}
              href={document.path}
              aria-current={document.path === path ? "page" : undefined}
              className={
                document.path === path
                  ? "text-text underline underline-offset-2"
                  : "transition-colors hover:text-text"
              }
            >
              {document.navLabel}
            </a>
          ))}
        </nav>
        <header className="mt-6 space-y-3">
          <h1 className="font-display text-4xl font-semibold text-text">{title}</h1>
          <p className="text-sm text-text-muted">
            Version {LEGAL.version} · Effective {LEGAL.effectiveDate} · {LEGAL.productName}
          </p>
          <p className="text-sm text-text-secondary">{description}</p>
          <p className="text-sm text-text-secondary">
            English is the operative language of the Service.{" "}
            <a href="#versiunea-romana" className={linkClass}>
              Sari la varianta în limba română
            </a>
            .
          </p>
        </header>
        <div className="mt-8 space-y-10 text-sm leading-relaxed text-text-secondary">{children}</div>
      </div>
    </main>
  );
}

export function LegalArticle({
  id,
  title,
  children,
  heading: Heading = "h2",
}: {
  id: string;
  title: string;
  children: ReactNode;
  heading?: "h2" | "h3";
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-6 space-y-3">
      <Heading
        id={`${id}-heading`}
        className={
          Heading === "h2"
            ? "font-display text-2xl font-semibold text-text"
            : "font-display text-xl font-semibold text-text"
        }
      >
        {title}
      </Heading>
      {children}
    </section>
  );
}

export function LegalTranslation({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div id="versiunea-romana" lang="ro" className="space-y-10 border-t border-white/10 pt-10">
      <div className="space-y-3">
        <h2 className="font-display text-3xl font-semibold text-text">{title}</h2>
        <p>
          Aceasta este o versiune rezumată în limba română, nu o traducere articol-cu-articol. Dacă
          textele diferă, varianta în limba engleză este textul operativ al Serviciului, cu excepția
          cazului în care legea română sau dreptul Uniunii Europene impune altfel.
        </p>
        <p className="text-text-muted">
          Versiunea {LEGAL.version} · În vigoare din {LEGAL.effectiveDateRo} · {LEGAL.productName}
        </p>
      </div>
      {children}
    </div>
  );
}

export function LegalLink({ href, children }: { href: string; children: ReactNode }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      className={linkClass}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}

export function LegalList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

export function LegalTable({
  caption,
  headers,
  rows,
}: {
  caption: string;
  headers: string[];
  rows: ReactNode[][];
}) {
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full min-w-[36rem] border-collapse text-left">
        <caption className="mb-2 text-left text-text">{caption}</caption>
        <thead>
          <tr className="border-b border-white/10">
            {headers.map((header) => (
              <th key={header} scope="col" className="py-2 pr-3 font-medium text-text">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-b border-white/5 align-top">
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="py-2 pr-3">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
