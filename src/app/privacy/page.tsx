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
  title: "Privacy Policy",
  description:
    "How Internet Speed Test handles personal data. Results stay in this browser. Rate limits use a hashed IP, never stored next to Mbps or ms.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalDocument
      path="/privacy"
      title="Privacy Policy"
      description="This notice explains who operates Internet Speed Test, what personal data is processed when you load the UI or run a measurement, and what is never stored next to a result."
    >
      <div lang="en" className="space-y-10">
        <LegalArticle id="en-who" title="1. Who we are">
          <p>
            The controller for personal data processed in connection with this Service is{" "}
            <strong className="text-text">{LEGAL.operatorLegalName}</strong>, acting under the public
            name {LEGAL.operatorPublicName}. The operator is a natural person established in{" "}
            {LEGAL.operatorCountry}.
          </p>
          <LegalList
            items={[
              <>
                Service: {LEGAL.productName} at{" "}
                <LegalLink href={LEGAL.serviceUrl}>{LEGAL.serviceUrl}</LegalLink>
              </>,
              <>
                Measurement origin:{" "}
                <LegalLink href={LEGAL.measureUrl}>{LEGAL.measureUrl}</LegalLink>
              </>,
              <>
                Contact:{" "}
                <LegalLink href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</LegalLink>
              </>,
              <>
                Portfolio: <LegalLink href={LEGAL.portfolioUrl}>{LEGAL.portfolioUrl}</LegalLink>
              </>,
              <>
                See also the <LegalLink href="/legal">Legal Notice</LegalLink> and the{" "}
                <LegalLink href="/terms">Terms of Use</LegalLink>.
              </>,
            ]}
          />
          <p>
            This Service has no accounts, no customer database, and no employee team. Correspondence
            is read by the operator.
          </p>
        </LegalArticle>

        <LegalArticle id="en-scope" title="2. Scope">
          <p>
            This Privacy Policy applies to the public information-society service at{" "}
            {LEGAL.serviceUrl} and to test traffic sent to {LEGAL.measureUrl}. It covers personal
            data processed when you visit the pages, when a test runs, when you write to the contact
            address, and when public search tools index the pages.
          </p>
          <p>
            It does not cover {LEGAL.portfolioUrl}, GitHub, {LEGAL.hostName}’s own platform accounts,
            {LEGAL.measureHostName}’s own platform accounts, or any other website.
          </p>
          <p>
            Under Regulation (EU) 2016/679 (GDPR) and Romanian Law no. 190/2018, the operator is the
            controller of the limited personal data described here.
          </p>
        </LegalArticle>

        <LegalArticle id="en-architecture" title="3. What the Service does">
          <p>
            {LEGAL.productName} is a browser speed test. The UI is a static Next.js site hosted by{" "}
            {LEGAL.hostName}. Throughput is not implemented inside a Netlify Function. Start opens a
            short-lived session and measures download throughput against a {LEGAL.measureHostName}{" "}
            Worker at {LEGAL.measureUrl}. The public download payload is 25 MiB (Workers Free
            static asset), after a 3 MiB warmup and one discarded 25 MiB lap. Upload uses
            sequential 1 MiB POSTs (48 MiB or 8 s) so discard stays
            inside the Free 10 ms CPU budget. Mbps and HTTP round-trip latency are computed in
            this browser from those transfers.
          </p>
          <p>The Service does not:</p>
          <LegalList
            items={[
              "create accounts or save a result history on a server;",
              "name your ISP, detect a VPN, or compare you with neighbors;",
              "claim a certified, regulator, or multi-server ISP-lab result;",
              "fetch a URL you supply (it is not an open proxy);",
              "send Mbps, ms, or raw test samples to a third-party analytics script.",
            ]}
          />
        </LegalArticle>

        <LegalArticle id="en-categories" title="4. Categories of personal data">
          <LegalTable
            caption="Personal data processed in connection with the Service"
            headers={["Category", "Examples", "Source", "Stored next to a result?"]}
            rows={[
              [
                "Connection data (UI)",
                "IP address, date and time, requested URL, HTTP status, user-agent, referrer if sent",
                `Created when your browser requests the static pages from ${LEGAL.hostName}`,
                "No. We do not operate a result store.",
              ],
              [
                "Connection data (measurement)",
                "IP address seen as CF-Connecting-IP, colo label, request path",
                `Created when a live test hits ${LEGAL.measureUrl}`,
                "No. Throughput is not written next to the IP or its hash.",
              ],
              [
                "Rate-limit key",
                "HMAC-SHA256 hash of the client IP (truncated), daily count",
                "Derived inside the Worker; raw IP is not written to KV",
                "No. The hash is a counter key only.",
              ],
              [
                "Search-property data",
                "Crawl, impression, and query data about the public pages",
                "Search Console for the speed subdomain",
                "No",
              ],
              [
                "Correspondence",
                "Your email address, message text, and attachments you choose to send",
                "You, if you write to the contact address",
                "Only if you attach them",
              ],
              [
                "On-page results",
                "Download Mbps, upload Mbps, latency ms, colo label",
                "Computed in this browser after a test",
                "Not received as a stored result. They stay in page memory.",
              ],
            ]}
          />
          <p>
            The Service does not collect accounts, passwords, payment data, marketing lists, or
            precise geolocation.
          </p>
        </LegalArticle>

        <LegalArticle id="en-bases" title="5. Purposes and legal bases">
          <LegalTable
            caption="Why data is processed and the GDPR legal basis"
            headers={["Purpose", "Data", "Legal basis"]}
            rows={[
              [
                "Deliver the static site and assets you requested",
                "Connection data (UI)",
                "GDPR Art. 6(1)(b) — steps requested by you to use the information-society service; Art. 6(1)(f) — delivering a public site without accounts",
              ],
              [
                "Run a measurement you started, and cap abuse",
                "Connection data (measurement), rate-limit key",
                "GDPR Art. 6(1)(b) — performing the test you started; Art. 6(1)(f) — keeping a public speed test from becoming an unbounded firehose",
              ],
              [
                "Make the public pages discoverable",
                "Search-property data",
                "GDPR Art. 6(1)(f) — operating an indexable public tool",
              ],
              [
                "Answer a message you send",
                "Correspondence",
                "GDPR Art. 6(1)(b) and/or Art. 6(1)(f); Art. 6(1)(c) where the message is a legal demand we must meet",
              ],
            ]}
          />
          <p>
            Where Art. 6(1)(f) is used, the legitimate interests are: providing a free public tool,
            keeping the host available, and answering people who write to us. Those interests are
            balanced against your right to a private visit. Mbps and ms are not part of a stored
            profile.
          </p>
          <p>
            The Service does not currently rely on consent (Art. 6(1)(a)) for cookies, marketing, or
            optional analytics, because those activities are not implemented. If that changes, this
            notice will change first.
          </p>
        </LegalArticle>

        <LegalArticle id="en-rate-limit" title="6. Rate limits and hashed IP">
          <p>
            A public speed test can be used as a bandwidth weapon. When the Worker is live,{" "}
            {LEGAL.measureHostName} sees the connecting IP. The Worker hashes that address with
            HMAC-SHA256 and a secret before any storage. The daily count lives in Workers KV under
            the hash, never the raw IP. Burst limits use a Rate Limiting binding keyed the same way.
          </p>
          <p>
            The raw IP is not written to KV, to committed artifacts, to analytics, or next to a
            Mbps/ms result. Fail-closed: if the daily-count store cannot be read or written, the
            Worker does not issue a test session.
          </p>
        </LegalArticle>

        <LegalArticle id="en-cookies" title="7. Cookies and similar technologies">
          <p>
            Application code for {LEGAL.productName} does not set first-party cookies and does not
            use localStorage, sessionStorage, or IndexedDB to store identifiers. There is no consent
            banner because there are no non-essential cookies to consent to. See the{" "}
            <LegalLink href="/cookies">Cookie Policy</LegalLink>.
          </p>
        </LegalArticle>

        <LegalArticle id="en-recipients" title="8. Recipients">
          <LegalList
            items={[
              <>
                <strong className="text-text">{LEGAL.hostName}</strong> — static hosting of the UI.
                See <LegalLink href={LEGAL.hostPrivacyUrl}>{LEGAL.hostPrivacyUrl}</LegalLink>.
              </>,
              <>
                <strong className="text-text">{LEGAL.measureHostName}</strong> — measurement Worker,
                when live. See{" "}
                <LegalLink href={LEGAL.measureHostPrivacyUrl}>{LEGAL.measureHostPrivacyUrl}</LegalLink>.
              </>,
              <>
                <strong className="text-text">{LEGAL.searchConsoleOperator}</strong> — Search Console
                for the speed subdomain (DNS TXT), and Google Search when it crawls public pages.
              </>,
              <>
                <strong className="text-text">{LEGAL.emailProvider}</strong> — if you write to{" "}
                {LEGAL.contactEmail}.
              </>,
              "Competent authorities, if a legal obligation requires disclosure.",
            ]}
          />
          <p>
            There is no advertising network, no customer-support SaaS, and no third-party script
            that receives test samples.
          </p>
        </LegalArticle>

        <LegalArticle id="en-transfers" title="9. International transfers">
          <p>
            The operator is established in {LEGAL.operatorCountry}. Hosting, the measurement edge,
            Search Console, and email may involve processing in the United States or on other
            servers outside the European Economic Area.
          </p>
          <p>
            Where a transfer is not covered by an adequacy decision of the European Commission, we
            rely on the transfer tools used by those providers — typically Standard Contractual
            Clauses — and on their published supplementary measures. You may ask for more detail at{" "}
            {LEGAL.contactEmail}.
          </p>
        </LegalArticle>

        <LegalArticle id="en-retention" title="10. Retention">
          <LegalList
            items={[
              "On-page results: not stored on a server. They remain in this browser until you start again, leave the page, or close the tab.",
              "Hashed daily count: Workers KV with a short TTL (two UTC days) when the host is live.",
              "UI connection data: retained according to the host’s default edge/CDN logs. We do not export those logs into a private archive.",
              "Search-property data: retained in Search Console according to Google’s product retention.",
              "Correspondence: kept as long as needed to handle your request and any related legal obligation, then deleted unless a longer statutory period applies.",
            ]}
          />
        </LegalArticle>

        <LegalArticle id="en-rights" title="11. Your rights">
          <p>If GDPR applies to you, you may request:</p>
          <LegalList
            items={[
              "access to personal data we hold about you;",
              "rectification of inaccurate data;",
              "erasure, where the legal conditions are met;",
              "restriction of processing;",
              "data portability, where processing is automated and based on contract or consent;",
              "objection to processing based on legitimate interests;",
              "a complaint to a supervisory authority.",
            ]}
          />
          <p>
            Because results live only in your browser, we cannot access, correct, export, or delete
            a Mbps or ms figure you saw on the page. We cannot look up a raw IP in KV.
          </p>
          <p>
            Write to <LegalLink href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</LegalLink>.
            We answer within one month of receipt. That period may be extended by two further months
            for a complex or numerous request; if so, we will tell you why.
          </p>
          <p>
            You also have the right to lodge a complaint with {LEGAL.anspdcpName},{" "}
            {LEGAL.anspdcpAddress},{" "}
            <LegalLink href={`mailto:${LEGAL.anspdcpEmail}`}>{LEGAL.anspdcpEmail}</LegalLink>,{" "}
            <LegalLink href={LEGAL.anspdcpUrl}>{LEGAL.anspdcpUrl}</LegalLink>, or with the
            supervisory authority of your EU/EEA country of residence or work.
          </p>
        </LegalArticle>

        <LegalArticle id="en-children" title="12. Children">
          <p>
            The Service is not directed at children under 16. Romanian law sets 16 as the age for a
            child’s own consent to information-society services. We do not knowingly collect
            personal data from children. If you believe a child has sent us personal data by email,
            contact us and we will delete it unless we must keep it.
          </p>
        </LegalArticle>

        <LegalArticle id="en-security" title="13. Security and claims">
          <LegalList
            items={[
              "HTTPS for the published UI;",
              "X-Content-Type-Options, X-Frame-Options DENY, and a restrictive Permissions-Policy;",
              "no third-party script that receives test samples;",
              "measurement endpoints that ignore caller-supplied origins;",
              "hashed IP for rate limits; fail closed if the daily store is unavailable.",
            ]}
          />
          <p>
            These measures reduce accidental disclosure. They do not make the Service “secure” in
            every sense. Results are browser measurements to one {LEGAL.measureHostName} edge, not a
            certified ISP lab result.
          </p>
        </LegalArticle>

        <LegalArticle id="en-changes" title="14. Changes">
          <p>
            The current version of this notice is always this page. The effective date and version
            number appear at the top. We will change the date when the notice changes.
          </p>
        </LegalArticle>

        <LegalArticle id="en-contact" title="15. Contact">
          <p>
            Privacy requests:{" "}
            <LegalLink href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</LegalLink>
          </p>
          <p>
            Related documents: <LegalLink href="/terms">Terms of Use</LegalLink>,{" "}
            <LegalLink href="/cookies">Cookie Policy</LegalLink>,{" "}
            <LegalLink href="/legal">Legal Notice</LegalLink>.
          </p>
        </LegalArticle>
      </div>

      <LegalTranslation title="Politica de confidențialitate">
        <LegalArticle id="ro-who" title="1. Cine suntem">
          <p>
            Operatorul este {LEGAL.operatorLegalName} ({LEGAL.operatorPublicName}), persoană fizică
            stabilită în România. Serviciu: {LEGAL.productName},{" "}
            <LegalLink href={LEGAL.serviceUrl}>{LEGAL.serviceUrl}</LegalLink>.             Origin de măsurare:{" "}
            <LegalLink href={LEGAL.measureUrl}>{LEGAL.measureUrl}</LegalLink>. Contact:{" "}
            <LegalLink href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</LegalLink>.
          </p>
        </LegalArticle>
        <LegalArticle id="ro-architecture" title="2. Ce face Serviciul">
          <p>
            Interfața este un site static pe {LEGAL.hostName}. Testul de debit nu rulează într-o
            Funcție Netlify. Start deschide o sesiune scurtă și măsoară descărcarea către un Worker{" "}
            {LEGAL.measureHostName} la {LEGAL.measureUrl}. Payload-ul public de descărcare este
            25 MiB, după un warmup de 3 MiB și o tură de 25 MiB fără scor. Încărcarea
            folosește POST-uri de 1 MiB (plafon 48 MiB sau 8 s) ca să rămână pe
            Workers Free. Mbps și latența HTTP se calculează în acest browser.
          </p>
        </LegalArticle>
        <LegalArticle id="ro-categories" title="3. Categorii de date">
          <p>
            Date de conexiune la UI (IP, URL, user-agent) create de {LEGAL.hostName}. La un test
            live, Worker-ul vede IP-ul de conectare, îl hash-uiește cu HMAC-SHA256 și ține un
            contor zilnic în KV — niciodată IP-ul brut lângă un rezultat Mbps/ms. Rezultatele
            rămân în memoria paginii. Nu există conturi.
          </p>
        </LegalArticle>
        <LegalArticle id="ro-bases" title="4. Temeiuri">
          <p>
            Livrarea site-ului și rularea testului cerut de tine: Art. 6(1)(b) și/sau 6(1)(f) GDPR.
            Limitarea abuzului: Art. 6(1)(f). Corespondența: Art. 6(1)(b), 6(1)(f) sau 6(1)(c).
            Serviciul nu se bazează acum pe consimțământ pentru cookie-uri sau analitică.
          </p>
        </LegalArticle>
        <LegalArticle id="ro-rights" title="5. Drepturi">
          <p>
            Dacă ți se aplică GDPR, poți cere acces, rectificare, ștergere, restricționare,
            portabilitate, opoziție și o plângere la {LEGAL.anspdcpName}. Scrie la{" "}
            {LEGAL.contactEmail}. Răspundem în termen de o lună. Nu putem recupera un rezultat care
            a existat doar în browserul tău.
          </p>
        </LegalArticle>
      </LegalTranslation>
    </LegalDocument>
  );
}
