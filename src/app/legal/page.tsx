import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { LegalTabs } from "@/components/LegalTabs";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms, Privacy & Imprint",
  description:
    "Engineering-only scope boundaries, liability cap, regulatory disclaimer, consent-first GDPR privacy disclosure (0 cookies by default), and Kuopio, Finland § 5 DDG imprint.",
  path: "/legal/",
});

export default function LegalPage() {
  return (
    <div className="bg-paper print:bg-white">
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 print:max-w-none print:py-0">
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: "Legal & Imprint", path: "/legal/" },
          ]}
          className="mb-4"
        />
        <div className="no-print max-w-[68ch] space-y-2.5">
          <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-brass">
            Legal, Privacy &amp; Imprint
          </p>
          <h1 className="font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            Terms, Role Boundaries, Privacy &amp; Imprint
          </h1>
          <p className="text-sm leading-relaxed text-ink-secondary">
            How we separate software engineering from regulatory responsibility,
            structure single-invoice upfront billing, and keep cookies off by
            default with Consent Mode v2. Private IT and DPO security briefings
            are available on request under NDA.
          </p>
        </div>

        <div className="mt-8 print:mt-0">
          <LegalTabs />
        </div>
      </div>
    </div>
  );
}
