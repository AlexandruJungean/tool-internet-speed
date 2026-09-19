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
  title: "Legal Notice",
  description:
    "Operator identification for Internet Speed Test under Romanian e-commerce rules and the EU e-Commerce Directive.",
  alternates: { canonical: "/legal" },
};

export default function LegalNoticePage() {
  return (
    <LegalDocument
      path="/legal"
      title="Legal Notice"
      description="Identification of the service provider, hosting, intellectual property, and how to send a notice about the public pages."
    >
      <div lang="en" className="space-y-10">
        <LegalArticle id="en-provider" title="1. Service provider">
          <p>
            This notice is published to meet Article 5 of Directive 2000/31/EC and Article 4 of
            Romanian Law no. 365/2002 on electronic commerce, and related transparency duties.
          </p>
          <LegalTable
            caption="Identification of the provider"
            headers={["Item", "Information"]}
            rows={[
              ["Legal name", LEGAL.operatorLegalName],
              ["Public name", LEGAL.operatorPublicName],
              ["Product / trade name", LEGAL.productName],
              ["Legal form", "Natural person. No company is registered for this Service."],
              ["Country of establishment", LEGAL.operatorCountry],
              [
                "Geographic address",
                "Romania. The operator is a natural person and has not designated a separate business premises for this Service. The full postal address is provided without delay to any user or competent authority who asks in writing at the contact email, and will be published on this page when a business postal address is designated.",
              ],
              [
                "Email",
                <LegalLink key="email" href={`mailto:${LEGAL.contactEmail}`}>
                  {LEGAL.contactEmail}
                </LegalLink>,
              ],
              [
                "Service URL",
                <LegalLink key="service" href={LEGAL.serviceUrl}>
                  {LEGAL.serviceUrl}
                </LegalLink>,
              ],
              [
                "Measurement origin (planned)",
                <LegalLink key="measure" href={LEGAL.measureUrl}>
                  {LEGAL.measureUrl}
                </LegalLink>,
              ],
              [
                "Portfolio",
                <LegalLink key="portfolio" href={LEGAL.portfolioUrl}>
                  {LEGAL.portfolioUrl}
                </LegalLink>,
              ],
              ["Telephone", "Not published. Use email."],
              [
                "Trade register / CUI",
                "Not applicable. This Service is not offered by a registered company. If that changes, this row will be updated.",
              ],
              [
                "VAT identification number",
                "Not applicable / not VAT-registered for this Service. If a VAT number is obtained, it will be published here.",
              ],
              ["Professional body / title", "Not applicable."],
              [
                "Supervisory authority for personal data",
                `${LEGAL.anspdcpName}, ${LEGAL.anspdcpAddress}, ${LEGAL.anspdcpEmail}, ${LEGAL.anspdcpUrl}`,
              ],
            ]}
          />
        </LegalArticle>

        <LegalArticle id="en-nature" title="2. Nature of the Service">
          <p>
            {LEGAL.productName} is a free information-society service: a browser speed test for
            personal use. There is no price, subscription, or paid contract attached to the public
            tool. Results are browser measurements to one {LEGAL.measureHostName} edge when that
            host is live. They are not a certified ISP-lab result.
          </p>
        </LegalArticle>

        <LegalArticle id="en-hosting" title="3. Hosting">
          <p>
            The published UI is hosted by {LEGAL.hostName}. The production hostname is{" "}
            {LEGAL.serviceUrl.replace("https://", "")}. Measurement bytes, when approved, are
            served by a {LEGAL.measureHostName} Worker at{" "}
            {LEGAL.measureUrl.replace("https://", "")}.
          </p>
          <p>
            {LEGAL.hostName} privacy:{" "}
            <LegalLink href={LEGAL.hostPrivacyUrl}>{LEGAL.hostPrivacyUrl}</LegalLink>.{" "}
            {LEGAL.measureHostName} privacy:{" "}
            <LegalLink href={LEGAL.measureHostPrivacyUrl}>{LEGAL.measureHostPrivacyUrl}</LegalLink>.
          </p>
        </LegalArticle>

        <LegalArticle id="en-ip" title="4. Intellectual property">
          <p>
            © {new Date().getFullYear()} {LEGAL.operatorLegalName}. All rights reserved, except
            rights granted by third-party licences (including font licences).
          </p>
          <p>
            You may use the public Service under the <LegalLink href="/terms">Terms of Use</LegalLink>.
            That use is not a licence to copy the software, documentation, or brand assets except
            as needed to display the pages in a standard browser.
          </p>
        </LegalArticle>

        <LegalArticle id="en-notice" title="5. Notices about the public pages">
          <p>
            The Service does not host user files. If you believe the public pages themselves (text,
            logo, or code as served) infringe your rights, send a notice to{" "}
            <LegalLink href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</LegalLink>{" "}
            including your name, the work you claim, the exact URL, a description of the alleged
            infringement, and a good-faith statement that you are authorised to act.
          </p>
        </LegalArticle>

        <LegalArticle id="en-related" title="6. Related documents">
          <LegalList
            items={[
              <LegalLink key="p" href="/privacy">
                Privacy Policy
              </LegalLink>,
              <LegalLink key="t" href="/terms">
                Terms of Use
              </LegalLink>,
              <LegalLink key="c" href="/cookies">
                Cookie Policy
              </LegalLink>,
            ]}
          />
        </LegalArticle>
      </div>

      <LegalTranslation title="Mențiuni legale">
        <LegalArticle id="ro-provider" title="1. Prestatorul">
          <p>
            Prestator: {LEGAL.operatorLegalName} ({LEGAL.operatorPublicName}), persoană fizică
            stabilită în România. Nu există societate înregistrată pentru acest Serviciu. Contact:{" "}
            <LegalLink href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</LegalLink>. URL:{" "}
            <LegalLink href={LEGAL.serviceUrl}>{LEGAL.serviceUrl}</LegalLink>.
          </p>
        </LegalArticle>
        <LegalArticle id="ro-nature" title="2. Natura Serviciului">
          <p>
            {LEGAL.productName} este un serviciu gratuit: un test de viteză în browser. Nu este un
            rezultat certificat de ISP. UI-ul este găzduit de {LEGAL.hostName}. Octeții de măsurare,
            când sunt aprobați, sunt serviți de un Worker {LEGAL.measureHostName}.
          </p>
        </LegalArticle>
        <LegalArticle id="ro-ip" title="3. Proprietate intelectuală">
          <p>
            © {new Date().getFullYear()} {LEGAL.operatorLegalName}. Folosirea publică este
            reglementată de <LegalLink href="/terms">Termenii de utilizare</LegalLink>.
          </p>
        </LegalArticle>
      </LegalTranslation>
    </LegalDocument>
  );
}
