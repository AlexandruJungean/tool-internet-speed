import type { Metadata } from "next";
import {
  LegalArticle,
  LegalDocument,
  LegalLink,
  LegalList,
  LegalTranslation,
} from "@/components/legal/LegalDocument";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Acceptable use, honest measurement limits, and warranty terms for Internet Speed Test.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalDocument
      path="/terms"
      title="Terms of Use"
      description="These Terms govern access to Internet Speed Test. They include acceptable use, intellectual-property rules, disclaimers, and liability limits that respect mandatory consumer law."
    >
      <div lang="en" className="space-y-10">
        <LegalArticle id="en-agreement" title="1. Agreement">
          <p>
            These Terms of Use (“Terms”) are a contract between you and{" "}
            <strong className="text-text">{LEGAL.operatorLegalName}</strong>, acting as{" "}
            {LEGAL.operatorPublicName} (“we”, “us”), for the information-society service{" "}
            {LEGAL.productName} at <LegalLink href={LEGAL.serviceUrl}>{LEGAL.serviceUrl}</LegalLink>{" "}
            (the “Service”).
          </p>
          <p>
            By accessing or using the Service you agree to these Terms and to the{" "}
            <LegalLink href="/privacy">Privacy Policy</LegalLink> and{" "}
            <LegalLink href="/cookies">Cookie Policy</LegalLink>. If you do not agree, do not use the
            Service.
          </p>
          <p>
            If you are a consumer in the European Union, the European Economic Area, or another
            jurisdiction that grants mandatory consumer protections, those protections apply and
            prevail over any clause that would restrict them.
          </p>
        </LegalArticle>

        <LegalArticle id="en-operator" title="2. Operator">
          <p>
            The Service is provided by {LEGAL.operatorLegalName}, a natural person established in{" "}
            {LEGAL.operatorCountry}. Contact:{" "}
            <LegalLink href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</LegalLink>. Full
            identification duties are set out in the <LegalLink href="/legal">Legal Notice</LegalLink>.
          </p>
        </LegalArticle>

        <LegalArticle id="en-service" title="3. The Service">
          <p>
            The Service is a free, one-action browser speed test. Start measures download
            throughput (scored 25 MiB after warmup), upload throughput (1 MiB POSTs, 48 MiB or
            8 s), and HTTP
            round-trip latency to one {LEGAL.measureHostName} Worker at {LEGAL.measureUrl}.
            Numbers are browser measurements in Mbps and ms, labelled with the edge colo when the
            Worker provides it. The smaller upload stays on Workers Free (10 ms CPU).
          </p>
          <LegalList
            items={[
              "There are no accounts, saved history, or server-side result stores.",
              "Throughput does not run inside a Netlify Function.",
              "The Worker is not an open proxy and ignores any URL you might send.",
              "Tests are rate-limited (hashed IP, daily and burst caps, duration and byte caps).",
              "A second Start replaces the previous numbers. Runs are not averaged.",
            ]}
          />
        </LegalArticle>

        <LegalArticle id="en-eligibility" title="4. Eligibility">
          <p>
            You must be at least 16 years old, or you must use the Service only with the
            authorisation of a parent or guardian where that is required. You must have the legal
            capacity to agree to these Terms.
          </p>
        </LegalArticle>

        <LegalArticle id="en-licence" title="5. Licence to use the Service">
          <p>
            We grant you a personal, revocable, non-exclusive, non-transferable right to use the
            public Service for a personal speed check, for lawful purposes, in accordance with these
            Terms.
          </p>
          <p>This licence does not give you the right to:</p>
          <LegalList
            items={[
              "copy, republish, or frame the Service as your own product;",
              "use the Service as a bandwidth weapon, open proxy, or persistent firehose;",
              "scrape, overload, or probe the hosting or measurement infrastructure beyond ordinary use;",
              "bypass rate limits, session tokens, or duration/byte caps;",
              "use our name or the product name to imply certification, partnership, or endorsement.",
            ]}
          />
          <p>
            The source repository is proprietary. Public use of the website is not an open-source
            grant.
          </p>
        </LegalArticle>

        <LegalArticle id="en-aup" title="6. Acceptable use">
          <p>You may not:</p>
          <LegalList
            items={[
              "run automated or unbounded tests that degrade the Service for others;",
              "treat the measurement host as a general-purpose download or upload proxy;",
              "introduce malware or use the Service as a delivery path for malware;",
              "misrepresent the Service as certified, official, multi-server, or an ISP-lab result;",
              "send unlawful content to the contact email.",
            ]}
          />
        </LegalArticle>

        <LegalArticle id="en-ip" title="7. Intellectual property">
          <p>
            The Service, the name “Internet Speed Test”, the public interface, the documentation,
            and the underlying software are proprietary to {LEGAL.operatorLegalName} unless a
            third-party licence says otherwise. Self-hosted fonts are used under their own licences
            (Clash Display under the Fontshare EULA; Inter under its published licence).
          </p>
        </LegalArticle>

        <LegalArticle id="en-privacy" title="8. Privacy">
          <p>
            Personal data is described in the <LegalLink href="/privacy">Privacy Policy</LegalLink>.
            Cookies and similar technologies are described in the{" "}
            <LegalLink href="/cookies">Cookie Policy</LegalLink>. Those documents form part of these
            Terms.
          </p>
        </LegalArticle>

        <LegalArticle id="en-disclaimer" title="9. Disclaimers">
          <p>
            The Service is provided “as is” and “as available”. To the maximum extent permitted by
            law, we disclaim all warranties, express or implied, including merchantability, fitness
            for a particular purpose, and non-infringement.
          </p>
          <p>In particular, we do not warrant that:</p>
          <LegalList
            items={[
              "the Service will be uninterrupted, error-free, or available in every browser;",
              "Mbps or ms will match another tool, your ISP’s claim, or a certified lab;",
              "a single-stream test will saturate a multi-gigabit path;",
              "the nearest Cloudflare edge represents your ISP’s peering to every destination.",
            ]}
          />
          <p>Consumers keep every statutory guarantee that cannot be excluded.</p>
        </LegalArticle>

        <LegalArticle id="en-liability" title="10. Limitation of liability">
          <p>
            To the maximum extent permitted by applicable law, we are not liable for indirect,
            incidental, special, consequential, or punitive damages, or for lost profits, lost data,
            business interruption, or substitute services, arising from the Service or from these
            Terms.
          </p>
          <p>
            If we are liable despite the previous paragraph, our aggregate liability for all claims
            arising out of the Service is limited to the greater of (a) the amount you paid us for
            the Service in the twelve months before the claim (currently zero, because the Service
            is free) and (b) EUR 0, except where a higher minimum is mandatory.
          </p>
          <p>Nothing in these Terms excludes or limits liability for:</p>
          <LegalList
            items={[
              "intent (dol) or, where mandatory, gross negligence;",
              "death or personal injury caused by negligence;",
              "fraud or fraudulent misrepresentation;",
              "any liability that Romanian law or EU consumer law does not allow to be limited.",
            ]}
          />
        </LegalArticle>

        <LegalArticle id="en-changes" title="11. Changes and availability">
          <p>
            We may modify, suspend, or discontinue the Service at any time, including changing
            caps, the measurement host, or published routes. We may update these Terms by posting a
            new version on this page with a new effective date.
          </p>
        </LegalArticle>

        <LegalArticle id="en-law" title="12. Governing law and disputes">
          <p>
            These Terms are governed by Romanian law, excluding conflict-of-law rules that would
            point to another law, without prejudice to mandatory consumer protections of your
            country of habitual residence in the EU/EEA.
          </p>
          <p>
            Contact us first at{" "}
            <LegalLink href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</LegalLink>.
            Consumers in Romania may also use {LEGAL.anpcName} (
            <LegalLink href={LEGAL.anpcUrl}>{LEGAL.anpcUrl}</LegalLink>). Consumers may bring
            proceedings in the courts of their place of residence.
          </p>
        </LegalArticle>

        <LegalArticle id="en-contact" title="13. Contact">
          <p>
            <LegalLink href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</LegalLink>
          </p>
        </LegalArticle>
      </div>

      <LegalTranslation title="Termeni de utilizare">
        <LegalArticle id="ro-agreement" title="1. Acordul">
          <p>
            Acești Termeni sunt un contract între tine și {LEGAL.operatorLegalName} pentru{" "}
            {LEGAL.productName}. Prin folosire accepți Termenii, Politica de confidențialitate și
            Politica de cookie-uri. Protecțiile obligatorii ale consumatorului prevalează.
          </p>
        </LegalArticle>
        <LegalArticle id="ro-service" title="2. Serviciul">
          <p>
            Este un test de viteză gratuit, dintr-o acțiune Start, către un singur Worker
            Cloudflare la {LEGAL.measureUrl}. Notează descărcarea (25 MiB scorat, după warmup),
            încărcarea (POST-uri de 1 MiB, plafon 48 MiB sau 8 s) și latența HTTP. Nu
            există conturi. Nu este un rezultat certificat de ISP. Nu este un proxy deschis. Testele
            sunt limitate ca rată, durată și octeți.
          </p>
        </LegalArticle>
        <LegalArticle id="ro-aup" title="3. Folosire acceptabilă">
          <p>
            Nu folosi Serviciul ca armă de bandă, ca proxy sau ca furtun neîntrerupt. Nu ocoli
            limitele. Nu prezenta numerele ca rezultat de laborator sau certificat.
          </p>
        </LegalArticle>
        <LegalArticle id="ro-disclaimer" title="4. Garanții și răspundere">
          <p>
            Serviciul este „ca atare”. Nu garantăm că Mbps/ms coincid cu alt instrument sau cu
            oferta ISP. Consumatorii păstrează garanțiile legale. Răspunderea pentru intenție
            (dol), fraudă și vătămare nu este înlăturată.
          </p>
        </LegalArticle>
        <LegalArticle id="ro-law" title="5. Lege">
          <p>
            Legea română, fără a aduce atingere protecțiilor obligatorii din țara ta de reședință
            din UE/SEE. Contact: {LEGAL.contactEmail}. ANPC:{" "}
            <LegalLink href={LEGAL.anpcUrl}>{LEGAL.anpcUrl}</LegalLink>.
          </p>
        </LegalArticle>
      </LegalTranslation>
    </LegalDocument>
  );
}
