import type { Metadata } from "next";
import {
  LegalArticle,
  LegalDocument,
  LegalLink,
  LegalList,
  LegalTable,
  LegalTranslation,
} from "@/components/legal/LegalDocument";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "Internet Speed Test does not set first-party cookies or analytics storage.",
  alternates: { canonical: "/cookies" },
};

export default function CookiesPage() {
  return (
    <LegalDocument
      path="/cookies"
      title="Cookie Policy"
      description="This policy explains cookies and similar technologies for Internet Speed Test under GDPR and Romanian Law no. 506/2004."
    >
      <div lang="en" className="space-y-10">
        <LegalArticle id="en-who" title="1. Who we are">
          <p>
            This Cookie Policy is issued by {LEGAL.operatorLegalName} ({LEGAL.operatorPublicName})
            for {LEGAL.productName} at <LegalLink href={LEGAL.serviceUrl}>{LEGAL.serviceUrl}</LegalLink>.
            Contact: <LegalLink href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</LegalLink>.
          </p>
        </LegalArticle>

        <LegalArticle id="en-sets" title="2. Cookies this Service sets">
          <LegalTable
            caption="Cookie inventory for Internet Speed Test application code"
            headers={["Name", "Type", "Purpose", "Duration", "Consent"]}
            rows={[
              [
                "None",
                "—",
                "The published application does not call document.cookie and does not set a first-party cookie.",
                "—",
                "Not applicable",
              ],
            ]}
          />
        </LegalArticle>

        <LegalArticle id="en-similar" title="3. Similar technologies">
          <LegalTable
            caption="Storage and similar technologies in application code"
            headers={["Technology", "Used by this Service?", "Detail"]}
            rows={[
              ["localStorage", "No", "Not written by the tool or the legal pages."],
              ["sessionStorage", "No", "Not written by the tool or the legal pages."],
              ["IndexedDB", "No", "Not used."],
              ["Service worker cache", "No", "The Service does not register a service worker."],
            ]}
          />
        </LegalArticle>

        <LegalArticle id="en-banner" title="4. Why there is no consent banner">
          <p>
            A banner is required when non-essential cookies or similar identifiers are used. This
            Service does not use those identifiers. Showing a banner that has nothing to consent to
            would be misleading. Results stay in page memory for the current visit only.
          </p>
          <p>
            Search Console is verified with a DNS TXT record for the speed subdomain. It does not
            place a tracking cookie through this application.
          </p>
        </LegalArticle>

        <LegalArticle id="en-host" title="5. Hosting, caching, and the measurement host">
          <p>
            When you load a page, your browser requests HTML, CSS, JavaScript, fonts, and images
            from {LEGAL.hostName}. That request creates connection data (see the{" "}
            <LegalLink href="/privacy">Privacy Policy</LegalLink>). The browser may keep an HTTP
            cache of those static files. Caching is not a cookie.
          </p>
          <p>
            When a live test runs, the browser talks to {LEGAL.measureUrl}. That host uses a hashed
            IP for rate limits. That is not a cookie on this origin.
          </p>
          <p>
            We cannot promise that every component of a global CDN will never attach a strictly
            technical cookie for load balancing or security outside our application code. If we
            learn that a non-essential cookie is set on this origin, we will update this inventory
            and, if required, ask for consent before it is used.
          </p>
        </LegalArticle>

        <LegalArticle id="en-control" title="6. How you can control cookies">
          <p>
            You can delete cookies and site data, block third-party cookies, or use private
            browsing in your browser settings. Blocking cookies will not stop this UI, because it
            does not depend on cookies.
          </p>
        </LegalArticle>

        <LegalArticle id="en-third" title="7. Third parties">
          <LegalList
            items={[
              `${LEGAL.hostName} delivers the static UI and processes connection logs.`,
              `${LEGAL.measureHostName} delivers the measurement Worker when that host is live.`,
              "Google may crawl public pages as an independent search operator.",
              "alexjungean.com is a different site if you follow the portfolio or Other tools links.",
            ]}
          />
        </LegalArticle>
      </div>

      <LegalTranslation title="Politica de cookie-uri">
        <LegalArticle id="ro-sets" title="1. Cookie-uri">
          <p>
            Aplicația nu setează cookie-uri first-party și nu scrie localStorage, sessionStorage
            sau IndexedDB. Nu există banner de consimțământ, deoarece nu există cookie-uri
            neesențiale. Search Console este verificat printr-o înregistrare DNS TXT, nu printr-un
            cookie de tracking din această aplicație.
          </p>
        </LegalArticle>
        <LegalArticle id="ro-host" title="2. Gazda și măsurarea">
          <p>
            {LEGAL.hostName} livrează UI-ul static. Browserul poate păstra un cache HTTP; cache-ul
            nu este un cookie. Un test live vorbește cu {LEGAL.measureUrl}; hash-ul de rată nu este
            un cookie pe acest origin. Dacă aflăm că un cookie neesențial este setat pe acest
            origin, actualizăm inventarul și, dacă legea o cere, cerem consimțământul.
          </p>
        </LegalArticle>
        <LegalArticle id="ro-control" title="3. Control în browser">
          <p>
            Poți șterge cookie-urile și datele site-ului sau poți folosi navigarea privată.
            Blocarea cookie-urilor nu oprește acest UI.
          </p>
        </LegalArticle>
      </LegalTranslation>
    </LegalDocument>
  );
}
