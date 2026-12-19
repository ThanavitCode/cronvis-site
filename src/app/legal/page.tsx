import { Suspense } from "react";
import type { Metadata } from "next";
import { LegalTabs } from "@/components/LegalTabs";

export const metadata: Metadata = {
  title: "Terms, Privacy & Imprint",
  description:
    "Engineering-only scope boundaries, liability cap, non-regulatory disclaimer, zero-upload GDPR/cookie privacy disclosure, and § 5 DDG-aligned imprint.",
  alternates: {
    canonical: "/legal/",
  },
};

export default function LegalPage() {
  return (
    <div className="bg-paper print:bg-white">
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 print:max-w-none print:py-0">
        <div className="no-print max-w-[68ch] space-y-2.5">
          <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-brass">
            Legal, Privacy &amp; Imprint
          </p>
          <h1 className="font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            Terms, Role Boundaries, Privacy &amp; Imprint
          </h1>
          <p className="text-sm leading-relaxed text-ink-secondary">
            How we separate software engineering from regulatory responsibility,
            structure single-invoice upfront billing, and maintain zero-cookie
            browser privacy. Private IT and DPO security briefings are available
            on request under NDA.
          </p>
        </div>

        <div className="mt-8 print:mt-0">
          <Suspense
            fallback={
              <div className="rounded-md border border-rule bg-sheet p-8 font-mono text-xs text-ink-muted">
                Loading legal terms…
              </div>
            }
          >
            <LegalTabs />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
