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
            Scope Your Self-Hosted Compliance Portal
          </h1>
          <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">
            Built for direct EU importers, brand owners, compliance consultancies,
            customs brokers, and EPR Authorised Representatives. Select your
            workflows, optional EN / DE / FR / NL supplier- or client-facing UI,
            and delivery speed to generate an itemized EUR estimate, optionally
            pick a 15-minute review slot, and email your brief to our team in one
            click.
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
              href="/legal/#privacy"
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

        <section
          aria-labelledby="scope-pricing-overview-heading"
          className="no-print mt-10 rounded-md border border-rule bg-sheet p-6 sm:p-8"
        >
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
            Fixed Pricing &amp; Delivery Summary (EUR, Excl. VAT)
          </p>
          <h2
            id="scope-pricing-overview-heading"
            className="mt-1.5 font-display text-2xl font-medium tracking-tight text-ink"
          >
            Transparent Self-Hosted Builds &amp; Urgent File Rescue
          </h2>
          <p className="mt-2 max-w-3xl text-xs leading-relaxed text-ink-secondary sm:text-sm">
            Every portal deploys on your own domain with 100% source-code ownership,
            zero per-seat or per-DDS SaaS fees, and browser-only processing for
            static builds (0 B of supplier files leave local browser memory).
            Applies equally to direct EU importers and brand owners as well as EU
            compliance consultancies, customs brokers, and EPR Authorised
            Representatives.
          </p>
          <dl className="mt-5 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-sm border border-rule bg-paper/60 p-4">
              <dt className="font-semibold text-ink">Standard Portal Builds</dt>
              <dd className="mt-1.5 space-y-1 leading-relaxed text-ink-secondary">
                <p>
                  <strong className="font-mono tabular-nums text-ink">€1,490</strong>{" "}
                  Single-Module (EUDR or PPWR, 5 business days).
                </p>
                <p>
                  <strong className="font-mono tabular-nums text-ink">€3,200</strong>{" "}
                  Dual-Module static bundle cap (7–10 business days).
                </p>
                <p>
                  <strong className="font-mono tabular-nums text-ink">€9,500</strong>{" "}
                  Custom Multi-Workspace EU web app (3–4 weeks).
                </p>
              </dd>
            </div>
            <div className="rounded-sm border border-rule bg-paper/60 p-4">
              <dt className="font-semibold text-ink">
                Priority 48–72h Fast-Track
              </dt>
              <dd className="mt-1.5 space-y-1 leading-relaxed text-ink-secondary">
                <p>
                  <strong className="font-mono tabular-nums text-ink">€2,490</strong>{" "}
                  Single-Module (+€1,000 rush) or{" "}
                  <strong className="font-mono tabular-nums text-ink">€4,400</strong>{" "}
                  Dual-Module (+€1,200 rush).
                </p>
                <p>
                  Billed outside the €3,200 standard static cap; requires same-day
                  kickoff assets and cleared Wise EUR bank transfer.
                </p>
              </dd>
            </div>
            <div className="rounded-sm border border-brass/50 bg-paper/60 p-4 sm:col-span-2 lg:col-span-1">
              <dt className="font-semibold text-ink">
                24h Emergency Batch Rescue
              </dt>
              <dd className="mt-1.5 space-y-1 leading-relaxed text-ink-secondary">
                <p>
                  <strong className="font-mono tabular-nums text-ink">€950</strong>{" "}
                  EUDR (up to 500 plots) or{" "}
                  <strong className="font-mono tabular-nums text-ink">€1,490</strong>{" "}
                  PPWR (up to 10 SKUs).
                </p>
                <p>
                  Technical formatting only (no legal sign-off); 100% credited
                  toward Dual-Module (€3,200), Fast-Track (€2,490 / €4,400),
                  Standard Single (€2,400–€2,800), or Custom (€9,500) SOWs
                  within 30 calendar days. Capped at €950 toward the €1,490
                  Intro Single tier (€540 minimum branded handover fee).
                </p>
              </dd>
            </div>
          </dl>
          <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-muted">
            <span>
              Single 100% upfront EUR invoice via Wise bank transfer only; 30-day
              bug-fix warranty on portal builds.
            </span>
            <Link
              href="/sow-preview/"
              className="font-mono text-[11px] font-semibold text-accent underline decoration-rule-strong underline-offset-4 hover:text-accent-hover"
            >
              Preview Redacted SOW
            </Link>
            <Link
              href="/#book"
              className="font-mono text-[11px] font-semibold text-accent underline decoration-rule-strong underline-offset-4 hover:text-accent-hover"
            >
              Book 24h Rescue or Review
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
