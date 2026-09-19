export const LEGAL = {
  productName: "Internet Speed Test",
  serviceUrl: "https://speed.alexjungean.com",
  measureUrl: "https://speed-measure.alexandrujungean.workers.dev",
  operatorLegalName: "Jungean-Herman Marius-Alexandru",
  operatorPublicName: "Alexandru Jungean",
  operatorCountry: "Romania",
  contactEmail: "alex.jungean@gmail.com",
  portfolioUrl: "https://alexjungean.com",
  toolsIndexUrl: "https://alexjungean.com/tools",
  hostName: "Netlify",
  hostPrivacyUrl: "https://www.netlify.com/privacy/",
  measureHostName: "Cloudflare",
  measureHostPrivacyUrl: "https://www.cloudflare.com/privacypolicy/",
  searchConsoleOperator: "Google LLC",
  emailProvider: "Google LLC (Gmail)",
  anspdcpName:
    "Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal (ANSPDCP)",
  anspdcpUrl: "https://www.dataprotection.ro",
  anspdcpEmail: "anspdcp@dataprotection.ro",
  anspdcpAddress: "B-dul G-ral. Gheorghe Magheru nr. 28-30, Sector 1, 010336 București, România",
  anpcName: "Autoritatea Națională pentru Protecția Consumatorilor (ANPC)",
  anpcUrl: "https://anpc.ro",
  effectiveDate: "19 September 2026",
  effectiveDateRo: "19 septembrie 2026",
  version: "0.7",
} as const;

export const LEGAL_DOCUMENTS = [
  { path: "/privacy", navLabel: "Privacy", title: "Privacy Policy" },
  { path: "/terms", navLabel: "Terms", title: "Terms of Use" },
  { path: "/cookies", navLabel: "Cookies", title: "Cookie Policy" },
  { path: "/legal", navLabel: "Legal", title: "Legal Notice" },
] as const;

export const INDEXABLE_PATHS = ["/", "/privacy", "/terms", "/cookies", "/legal"] as const;

/** Change this with public copy or routes — not the build clock. */
export const SITEMAP_LASTMOD = new Date(`${LEGAL.effectiveDate} UTC`);

export const FOOTER_LEGAL_LINKS = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/cookies", label: "Cookies" },
  { href: "/legal", label: "Legal notice" },
] as const;
