import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ScopeEstimator } from "@/components/ScopeEstimator";

export const metadata: Metadata = buildPageMetadata({
  title: "Scope Your Self-Hosted Compliance Portal",
  description:
    "Configure EUDR and PPWR modules, optional EN/DE/FR/NL client UI, and timeline to get an itemized Wise EUR portal estimate and 15-min review slot.",
  path: "/scope/",
});

export default function ScopePage() {
  return (
    <div className="bg-paper print:bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 print:py-0">
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: "Scope Estimator", path: "/scope/" },
          ]}
          className="mb-4"
        />
        <div className="no-print max-w-3xl space-y-3">
          <p className="font-mono text-[11px] font-medium uppercase tracking-widest text-brass">
            Browser-Only Estimator · Wise EUR Fixed Pricing
          </p>
          <h1 className="font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            Scope Your Self-Hosted Client Portal
          </h1>
          <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">
            Select your workflows, optional EN / DE / FR / NL client UI, and
            target timeline. Generate an itemized EUR estimate, optionally pick
            a 15-minute review slot, and email your scope brief to the Cronvis
            team in one click.
          </p>
          <div className="max-w-3xl flex flex-wrap gap-4 pt-1 font-mono text-xs">
            <Link
              href="/brief/"
              className="text-accent underline decoration-rule-strong underline-offset-4 transition-colors hover:text-accent-hover hover:decoration-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper motion-reduce:transition-none"
            >
              1-Page Partner Brief
            </Link>
            <span className="text-rule-strong" aria-hidden="true">
              ·
            </span>
            <Link
              href="/legal/?tab=privacy"
              className="text-accent underline decoration-rule-strong underline-offset-4 transition-colors hover:text-accent-hover hover:decoration-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper motion-reduce:transition-none"
            >
              Privacy &amp; GDPR
            </Link>
          </div>
        </div>

        <div className="mt-8 print:mt-0">
          <Suspense
            fallback={
              <div className="rounded-md border border-rule bg-sheet p-8 font-mono text-xs text-ink-muted">
                Loading interactive scope estimator…
              </div>
            }
          >
            <ScopeEstimator />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
