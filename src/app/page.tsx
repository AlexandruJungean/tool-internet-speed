import type { Metadata } from "next";
import { SpeedTest } from "@/components/SpeedTest";
import { MEASUREMENT_BASE_URL, PRODUCT_NAME, SITE_DESCRIPTION } from "@/lib/env";

export const metadata: Metadata = {
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <main id="main-content" tabIndex={-1} className="page-shell py-6 md:py-8">
      <h1 className="sr-only">{PRODUCT_NAME}</h1>
      <SpeedTest measurementBaseUrl={MEASUREMENT_BASE_URL} />
    </main>
  );
}
