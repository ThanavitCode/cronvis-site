import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { buildPageMetadata, buildSoftwareAppJsonLd } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PpwrPackApp } from "@/components/PpwrPackApp";

const fmt = (n: number) => n.toLocaleString("en-IE");

const pageDescription =
  "100% browser-only PPWR Art. 16 supplier evidence pack and unsigned Annex VIII draft builder with PFAS, Art. 12(9), and EUDR empty-packaging checks.";

export const metadata: Metadata = buildPageMetadata({
  title: "PPWR Art. 16 Supplier Pack & Annex VIII Exporter",
  description: pageDescription,
  path: "/demos/ppwr-pack/",
  ogImage: "/images/ppwr-art16-annex-viii.png",
  ogImageAlt:
    "PPWR Article 16 supplier evidence pack and unsigned Annex VIII draft dossier workflow diagram",
});

const ppwrAppJsonLd = buildSoftwareAppJsonLd({
  name: "Cronvis PPWR Art. 16 Supplier Pack & Annex VIII Draft Exporter",
  description: pageDescription,
  path: "/demos/ppwr-pack/",
  image: "/images/ppwr-art16-annex-viii.png",
  priceEur: siteConfig.pricing.portal,
  featureList: [
    "Separates Track A Own-Brand Manufacturer (Art. 15) from Track B OEM Supplier (Art. 16)",
    "Browser-only layer BOM builder with Art. 5(4) heavy metals and Art. 5(5) food-contact PFAS checks",
    "Flags empty EU-bound CN 4415 wood and Ch. 48 virgin paper packaging for EUDR scope overlap",
    "Monitors Art. 12(9) voluntary EPR symbol transition ahead of 12 February 2027",
    "Exports structured JSON, formula-safe 42-column CSV, and unsigned DIN A4 Annex VIII print sheets",
  ],
});

export default function PpwrPackPage() {
  return (
    <div className="bg-paper print:bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: ppwrAppJsonLd }}
      />
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8 print:max-w-none print:px-0 print:py-0">
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: "PPWR Art. 16 Pack", path: "/demos/ppwr-pack/" },
          ]}
          className="mb-2"
        />
        <header className="no-print space-y-1.5 border-b border-rule pb-4">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] uppercase tracking-[0.12em]">
            <span className="font-semibold text-brass">02 / PPWR Workbench</span>
            <span className="text-rule-strong" aria-hidden="true">
              ·
            </span>
            <span className="text-ink-muted">
              Synthetic live demo · Reg. (EU) 2025/40 · 100% browser-only · zero server upload
            </span>
          </p>
          <h1 className="font-display text-2xl font-normal leading-[1.1] tracking-[-0.02em] text-ink sm:text-3xl">
            PPWR Art. 16 Supplier Pack &amp; Annex VIII Draft Exporter
          </h1>
          <p className="max-w-3xl text-xs leading-relaxed text-ink-secondary sm:text-sm">
            Separates Own-Brand (Art. 15) from Private-Label/OEM (Art. 16), flags
            empty EU-bound CN 4415 / Ch. 48 packaging, and exports structured
            JSON, formula-safe CSV, and print-ready unsigned DIN A4 dossiers.
          </p>
          <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-ink-muted">
            <Link
              href="/ppwr/art-12-9-checker/"
              className="inline-flex items-center gap-1 font-medium text-accent transition-colors hover:text-accent-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
            >
              <span>Art. 12(9) Conflict &amp; QR Checker</span>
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
          <PpwrPackApp />
        </div>

        <section
          aria-labelledby="ppwr-workflow-overview"
          className="no-print mt-10 grid grid-cols-1 gap-6 rounded-sm border border-rule bg-sheet p-5 sm:p-6 lg:grid-cols-12 lg:items-center"
        >
          <div className="space-y-3 lg:col-span-5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
              Packaging Documentation Workflow · Reg. (EU) 2025/40
            </p>
            <h2
              id="ppwr-workflow-overview"
              className="font-display text-xl font-normal leading-snug text-ink sm:text-2xl"
            >
              Structured Art. 16 supplier inputs and unsigned Annex VIII drafts,
              assembled locally in browser memory.
            </h2>
            <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
              Private-label OEM factories must never sign an EU brand
              buyer&apos;s Annex VIII Declaration of Conformity. Our deployed
              portals route Track A (Art. 15) and Track B (Art. 16)
              automatically, monitor Art. 5(5) PFAS and Art. 12(9) artwork
              milestones, flag empty CN 4415 / Ch. 48 EUDR overlap, and export
              audit-ready JSON, CSV, and DIN A4 drafts stamped DRAFT INPUT PACK:
              NOT A COMPLIANCE VERDICT.
            </p>
            <Link
              href="/guides/ppwr-article-16-annex-viii-guide/"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-accent underline decoration-rule-strong underline-offset-4 transition-colors hover:text-accent-hover hover:decoration-accent motion-reduce:transition-none"
            >
              <span>Read the PPWR Art. 16 &amp; Annex VIII Technical Guide</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </div>
          <div className="lg:col-span-7">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/ppwr-art16-annex-viii.png"
              width={1200}
              height={630}
              loading="lazy"
              decoding="async"
              alt="PPWR Article 16 supplier evidence pack and unsigned Annex VIII draft dossier workflow diagram"
              className="h-auto w-full rounded-sm border border-rule bg-paper"
            />
          </div>
        </section>

        <aside
          aria-label="Deploy this PPWR portal on your domain"
          className="no-print mt-10 flex flex-col gap-5 rounded-sm border border-rule bg-sheet p-5 sm:p-6"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl space-y-1">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
                Self-Hosted Deployment · 5–10 Business Days
              </p>
              <h2 className="font-display text-xl font-normal leading-snug text-ink sm:text-2xl">
                Deploy this branded PPWR workbench on your organization&apos;s
                domain.
              </h2>
              <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
                Built for direct EU brands and importers alongside packaging
                advisors, compliance consultancies, and EPR Authorised
                Representatives. Delivered in 5 business days single (€
                {fmt(siteConfig.pricing.portal)}) or 7–10 business days dual
                EUDR + PPWR (€{fmt(siteConfig.pricing.dualModule)}) static
                portal (100% owned outright, zero server upload, EN / DE / FR /
                NL client UI supported).
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <Link
                href="/scope/?mods=ppwr"
                className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-ink px-4 py-2.5 text-xs font-semibold text-sheet transition-colors hover:bg-ink-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 motion-reduce:transition-none"
              >
                <span>Scope Your PPWR Portal</span>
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
                  Single-module PPWR portal; Dual EUDR + PPWR €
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
                    <span>24h PPWR Emergency Pack Rescue</span>
                    <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-accent">
                    €1,490
                  </p>
                  <p className="mt-1 text-[11px] leading-snug text-ink-muted">
                    Up to 10 SKUs packaged cleanly; 100% credited to
                    Dual/Fast-Track/Std within 30 days (capped at €950 on €1,490
                    Intro Single).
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
