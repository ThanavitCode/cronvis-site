import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { PpwrPackApp } from "@/components/PpwrPackApp";

const fmt = (n: number) => n.toLocaleString("en-IE");

export const metadata: Metadata = {
  title: "PPWR Art. 16 Supplier Pack & Annex VIII Draft Exporter",
  description:
    "100% browser-only PPWR Art. 16 supplier evidence pack and unsigned Annex VIII draft builder with EUDR empty-packaging and Art. 12(9) alerts.",
  alternates: {
    canonical: "/demos/ppwr-pack/",
  },
};

export default function PpwrPackPage() {
  return (
    <div className="bg-paper print:bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 print:max-w-none print:px-0 print:py-0">
        <header className="no-print space-y-2.5 border-b border-rule pb-6">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] uppercase tracking-[0.12em]">
            <span className="font-semibold text-brass">02 / PPWR Workbench</span>
            <span className="text-rule-strong" aria-hidden="true">
              ·
            </span>
            <span className="text-ink-muted">
              Synthetic live demo · Reg. (EU) 2025/40 · 100% browser-only · zero server upload
            </span>
          </p>
          <h1 className="font-display text-3xl font-normal leading-[1.08] tracking-[-0.02em] text-ink sm:text-4xl">
            PPWR Art. 16 Supplier Pack &amp; Annex VIII Draft Exporter
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-ink-secondary sm:text-base">
            Interactive reference workbench we tailor for EU compliance teams:
            separating Own-Brand (Art. 15) from Private-Label/OEM (Art. 16) tracks,
            flagging empty EU-bound CN 4415 / Ch. 48 packaging, and exporting
            structured JSON, formula-safe flat CSV, and print-ready unsigned DIN A4
            dossiers.
          </p>
          <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-0.5 text-xs text-ink-muted">
            <span>Need a 1-page partner summary or privacy overview?</span>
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
              href="/legal/?tab=privacy"
              className="inline-flex items-center gap-1 font-medium text-accent transition-colors hover:text-accent-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
            >
              <span>Privacy &amp; GDPR</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </p>
        </header>

        <div className="mt-6 print:mt-0">
          <Suspense
            fallback={
              <div className="rounded-md border border-rule bg-sheet p-8 font-mono text-xs text-ink-muted">
                Loading PPWR Art. 16 exporter...
              </div>
            }
          >
            <PpwrPackApp />
          </Suspense>
        </div>

        <aside
          aria-label="Deploy this PPWR portal on your domain"
          className="no-print mt-10 flex flex-col gap-4 rounded-sm border border-rule bg-sheet p-5 sm:p-6 md:flex-row md:items-center md:justify-between"
        >
          <div className="max-w-2xl space-y-1">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
              Self-Hosted Deployment · 5–10 Business Days
            </p>
            <h2 className="font-display text-xl font-normal leading-snug text-ink sm:text-2xl">
              Deploy this branded PPWR workbench on your firm&apos;s domain.
            </h2>
            <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
              Delivered in 5 business days single (€{fmt(siteConfig.pricing.portal)})
              or 7–10 business days dual EUDR + PPWR (€
              {fmt(siteConfig.pricing.dualModule)}) static portal (100% owned
              outright, zero server upload, EN / DE / FR / NL client UI
              supported).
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
        </aside>
      </div>
    </div>
  );
}
