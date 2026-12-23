import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { buildPageMetadata, buildSoftwareAppJsonLd } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EudrPreflightApp } from "@/components/EudrPreflightApp";

const fmt = (n: number) => n.toLocaleString("en-IE");

const pageDescription =
  "100% browser-only EUDR GeoJSON, KML, and CSV validator, 18 MiB child-DDS splitter, and supplier rejection-pack preview with zero server uploads.";

export const metadata: Metadata = buildPageMetadata({
  title: "EUDR TRACES NT GeoJSON Pre-Flight & Splitter",
  description: pageDescription,
  path: "/demos/eudr-preflight/",
  ogImage: "/images/eudr-traces-nt-preflight.png",
  ogImageAlt:
    "EUDR TRACES NT GeoJSON pre-flight validation pipeline showing raw intake, 6-decimal checks, and child-DDS split output",
});

const eudrAppJsonLd = buildSoftwareAppJsonLd({
  name: "Cronvis EUDR TRACES NT GeoJSON Pre-Flight & Splitter",
  description: pageDescription,
  path: "/demos/eudr-preflight/",
  image: "/images/eudr-traces-nt-preflight.png",
  priceEur: siteConfig.pricing.portal,
  featureList: [
    "100% client-side browser parsing of GeoJSON, KML, and CSV supplier files (0 B uploaded)",
    "String-preserving 6-decimal WGS 84 coordinate precision checks without zero-padding",
    "Inline SVG geometry diff inspector detecting self-intersections, unclosed rings, and interior holes",
    "Implementing Reg. (EU) 2025/1093 country risk classification and Art. 13 mixed-risk alerts",
    "Implementing Reg. (EU) 2026/1565 child-DDS payload batching under 18 MiB API ceiling",
  ],
});

export default function EudrPreflightPage() {
  return (
    <div className="bg-paper print:bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: eudrAppJsonLd }}
      />
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8 print:max-w-none print:px-0 print:py-0">
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: "EUDR Pre-Flight", path: "/demos/eudr-preflight/" },
          ]}
          className="mb-2"
        />
        <header className="no-print space-y-1.5 border-b border-rule pb-4">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] uppercase tracking-[0.12em]">
            <span className="font-semibold text-brass">01 / EUDR Workbench</span>
            <span className="text-rule-strong" aria-hidden="true">
              ·
            </span>
            <span className="text-ink-muted">
              Synthetic live demo · Reg. (EU) 2023/1115 · 100% browser-only · zero server upload
            </span>
          </p>
          <h1 className="font-display text-2xl font-normal leading-[1.1] tracking-[-0.02em] text-ink sm:text-3xl">
            EUDR TRACES NT GeoJSON Pre-Flight &amp; ≤18 MiB Splitter
          </h1>
          <p className="max-w-3xl text-xs leading-relaxed text-ink-secondary sm:text-sm">
            Inspect how our self-hosted portal catches TRACES NT errors: string{" "}
            <code className="rounded-sm bg-recessed px-1 py-0.5 font-mono text-xs text-ink">
              &quot;Area&quot;
            </code>{" "}
            fields, 6-decimal truncation duplicates, self-intersections, interior
            holes, and &gt;4 ha Points, without zero-padding low-precision GPS.
          </p>
          <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-ink-muted">
            <Link
              href="/eudr/taric-checker/"
              className="inline-flex items-center gap-1 font-medium text-accent transition-colors hover:text-accent-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
            >
              <span>EUDR TARIC Code Checker</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
            <span aria-hidden="true" className="text-rule-strong">
              ·
            </span>
            <Link
              href="/sow-preview/"
              className="inline-flex items-center gap-1 font-medium text-accent transition-colors hover:text-accent-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
            >
              <span>Commercial SOW Preview</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
            <span aria-hidden="true" className="text-rule-strong">
              ·
            </span>
            <Link
              href="/brief/"
              className="inline-flex items-center gap-1 font-medium text-accent transition-colors hover:text-accent-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
            >
              <span>1-Page Partner Brief</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
            <span aria-hidden="true" className="text-rule-strong">
              ·
            </span>
            <Link
              href="/legal/#privacy"
              className="inline-flex items-center gap-1 font-medium text-accent transition-colors hover:text-accent-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
            >
              <span>Privacy &amp; GDPR</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </p>
          <p className="rounded-sm border border-rule bg-recessed/60 px-3 py-1.5 font-mono text-[10.5px] text-ink-secondary">
            Statutory references verified against EUR-Lex: 23 Dec 2026 ·
            Software engineering utility only, not legal advice.
          </p>
        </header>

        <div className="mt-4 print:mt-0">
          <EudrPreflightApp />
        </div>

        <section
          aria-labelledby="eudr-pipeline-overview"
          className="no-print mt-10 grid grid-cols-1 gap-6 rounded-sm border border-rule bg-sheet p-5 sm:p-6 lg:grid-cols-12 lg:items-center"
        >
          <div className="space-y-3 lg:col-span-5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
              Technical Pre-Flight Pipeline · Reg. (EU) 2023/1115
            </p>
            <h2
              id="eudr-pipeline-overview"
              className="font-display text-xl font-normal leading-snug text-ink sm:text-2xl"
            >
              Deterministic TRACES NT validation before upload, with zero farm
              coordinates leaving your browser.
            </h2>
            <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
              Our deployed portals parse raw supplier GeoJSON, KML, and CSV
              files locally in RAM, repair safe formatting defects (unclosed
              rings, string Area values, 3D altitude strips), block legal-fact
              defects such as 4-decimal GPS pins and self-intersecting bowties,
              and group passing plots into API-safe child-DDS files under 18 MiB
              per Reg. (EU) 2026/1565.
            </p>
            <Link
              href="/guides/eudr-traces-nt-geojson-errors/"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-accent underline decoration-rule-strong underline-offset-4 transition-colors hover:text-accent-hover hover:decoration-accent motion-reduce:transition-none"
            >
              <span>Read the EUDR TRACES NT GeoJSON Errors Guide</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </div>
          <div className="lg:col-span-7">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/eudr-traces-nt-preflight.png"
              width={1200}
              height={630}
              loading="lazy"
              decoding="async"
              alt="EUDR TRACES NT GeoJSON pre-flight validation pipeline showing raw intake, 6-decimal checks, and child-DDS split output"
              className="h-auto w-full rounded-sm border border-rule bg-paper"
            />
          </div>
        </section>

        <aside
          aria-label="Deploy this EUDR portal on your domain"
          className="no-print mt-10 flex flex-col gap-5 rounded-sm border border-rule bg-sheet p-5 sm:p-6"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl space-y-1">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
                Self-Hosted Deployment · 5–10 Business Days
              </p>
              <h2 className="font-display text-xl font-normal leading-snug text-ink sm:text-2xl">
                Deploy this branded EUDR workbench on your organization&apos;s
                domain.
              </h2>
              <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
                Built for direct EU importers and brand owners alongside
                compliance consultancies, customs brokers, and EPR Authorised
                Representatives. Delivered in 5 business days single (€
                {fmt(siteConfig.pricing.portal)}) or 7–10 business days dual
                EUDR + PPWR (€{fmt(siteConfig.pricing.dualModule)}) static
                portal (100% owned outright, zero server upload, EN / DE / FR /
                NL client UI supported).
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <Link
                href="/scope/?mods=eudr"
                className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-ink px-4 py-2.5 text-xs font-semibold text-sheet transition-colors hover:bg-ink-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 motion-reduce:transition-none"
              >
                <span>Scope Your EUDR Portal</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/brief/"
                className="inline-flex items-center justify-center rounded-sm border border-rule-strong bg-paper px-3.5 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-recessed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 motion-reduce:transition-none"
              >
                1-Page Partner Brief
              </Link>
              <Link
                href="/#book"
                className="inline-flex items-center justify-center rounded-sm border border-rule bg-sheet px-3.5 py-2.5 text-xs font-medium text-ink-secondary transition-colors hover:border-rule-strong hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 motion-reduce:transition-none"
              >
                Free 15-Min File Review
              </Link>
            </div>
          </div>

          <div className="border-t border-rule-subtle pt-4">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
              Delivery &amp; Urgent Rescue Options (EUR, excl. VAT)
            </h3>
            <ul className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <li className="rounded-sm border border-rule bg-paper p-3">
                <p className="text-xs font-semibold text-ink">
                  Standard 5-Day Portal
                </p>
                <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-accent">
                  €{fmt(siteConfig.pricing.portal)}
                </p>
                <p className="mt-1 text-[11px] leading-snug text-ink-muted">
                  Single-module EUDR portal; Dual EUDR + PPWR €
                  {fmt(siteConfig.pricing.dualModule)} (7–10 days).
                </p>
              </li>
              <li className="rounded-sm border border-accent/40 bg-paper p-3">
                <Link
                  href="/scope/?tier=portal&rush=express"
                  className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xs"
                >
                  <p className="flex items-center justify-between gap-1 text-xs font-semibold text-ink group-hover:text-accent">
                    <span>Priority 48–72h Fast-Track</span>
                    <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-accent">
                    €2,490
                  </p>
                  <p className="mt-1 text-[11px] leading-snug text-ink-muted">
                    Single-module rush (+€1,000); Dual €4,400. Same-day assets
                    &amp; Wise transfer.
                  </p>
                </Link>
              </li>
              <li className="rounded-sm border border-rule bg-paper p-3">
                <Link
                  href="/#book"
                  className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xs"
                >
                  <p className="flex items-center justify-between gap-1 text-xs font-semibold text-ink group-hover:text-accent">
                    <span>24h EUDR Emergency Batch Rescue</span>
                    <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-accent">
                    €950
                  </p>
                  <p className="mt-1 text-[11px] leading-snug text-ink-muted">
                    Up to 500 anonymized plots; 100% credited to Dual/Fast-Track/Std
                    within 30 days (capped at €950 on €1,490 Intro Single).
                  </p>
                </Link>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
