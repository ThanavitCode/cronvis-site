import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  FileText,
  MapPin,
  Package,
  ShieldCheck,
} from "lucide-react";
import { AnnexChecklistDownload } from "@/components/AnnexChecklistDownload";
import { DeadlineStrip } from "@/components/DeadlineStrip";
import { FaqAccordion } from "@/components/FaqAccordion";
import { RegulatorySourcesDrawer } from "@/components/RegulatorySourcesDrawer";
import { EUDR_FAQS, PPWR_FAQS } from "@/data/regulatory-faqs";

export const metadata: Metadata = {
  title: "EUDR & PPWR Practical Guides, Deadlines & Checklists",
  description:
    "Plain-English EUDR and PPWR compliance reference for EU consultancies, customs brokers, and EPR Authorised Representatives: 2026–2030 statutory deadlines (.ics), blank PPWR Annex VIII & Art. 16 supplier checklist (.csv), and 22 regulatory FAQs.",
  alternates: {
    canonical: "/guides/",
  },
};

const QUICK_JUMPS = [
  { href: "#timeline", label: "Deadlines 2026–2030" },
  { href: "#checklists", label: "Checklists & Brief" },
  { href: "#eudr-faq", label: "EUDR FAQ (11)" },
  { href: "#ppwr-faq", label: "PPWR FAQ (11)" },
  { href: "#sources", label: "Official EU Sources" },
] as const;

export default function GuidesPage() {
  return (
    <div className="bg-paper text-ink">
      {/* Warm-Paper Header & Quick Jumps */}
      <section className="border-b border-rule bg-paper bg-graticule">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
          <div className="max-w-3xl space-y-3">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>EUDR &amp; PPWR Reference Hub · Updated Dec 2026</span>
            </p>
            <h1 className="font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
              EUDR &amp; PPWR Practical Guides, Deadlines &amp; Checklists
            </h1>
            <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">
              Plain-English statutory answers, a downloadable 2026–2030
              enforcement calendar, and ungated supplier intake templates built
              for EU compliance consultancies, customs brokers, and EPR
              Authorised Representatives.
            </p>
          </div>

          <nav
            aria-label="Guide sections"
            className="no-print mt-6 flex flex-wrap items-center gap-2"
          >
            {QUICK_JUMPS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex items-center rounded-sm border border-rule-strong bg-sheet px-3 py-1.5 font-mono text-[11px] font-medium text-ink-secondary transition-colors hover:border-ink hover:text-ink motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {/* Statutory Deadlines Axis + .ics Calendar Export */}
      <section id="timeline" className="scroll-mt-20 bg-paper">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <DeadlineStrip />
        </div>
      </section>

      {/* Ungated Checklists & Partner Brief */}
      <section
        id="checklists"
        className="scroll-mt-20 border-y border-rule bg-sheet"
      >
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
          <div className="mb-7 max-w-2xl space-y-1.5">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-brass">
              Ungated Working Downloads · Zero Signup
            </p>
            <h2 className="font-display text-2xl font-medium tracking-tight text-ink sm:text-3xl">
              Practical templates you can circulate to suppliers and partners
              today.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Card 1: PPWR Annex VIII & Art. 16 CSV Checklist */}
            <article className="flex flex-col justify-between rounded-sm border border-rule bg-paper p-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 border-b border-rule-subtle pb-3">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-brass">
                    PPWR Intake Template · .csv
                  </span>
                  <span className="rounded-sm border border-rule bg-sheet px-2 py-0.5 font-mono text-[10px] text-ink-muted">
                    UTF-8 BOM · Formula-safe
                  </span>
                </div>
                <h3 className="font-display text-xl font-medium text-ink">
                  PPWR Annex VIII &amp; Art. 16 Supplier Intake Checklist (.csv)
                </h3>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  A 12-point blank Excel-ready CSV covering Art. 15 vs. Art. 16
                  role boundaries, Annex VIII DoC fields, Art. 5(4) heavy metals
                  (&le;100 mg/kg), Art. 5(5) food-contact PFAS (&lt;25 ppb /
                  &lt;250 ppb / &lt;50 ppm), Art. 12(9) artwork transition,
                  empty wood/paper EUDR overlap, and 5/10-year retention rules.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-rule-subtle pt-4">
                <AnnexChecklistDownload />
                <Link
                  href="/demos/ppwr-pack/?tab=draft#export"
                  className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-accent hover:text-accent-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xs"
                >
                  <span>Open interactive PPWR Pack</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>

            {/* Card 2: 1-Page Partner Brief & Privacy Overview */}
            <article className="flex flex-col justify-between rounded-sm border border-rule bg-paper p-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 border-b border-rule-subtle pb-3">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
                    Internal Approval Pack
                  </span>
                  <span className="rounded-sm border border-rule bg-sheet px-2 py-0.5 font-mono text-[10px] text-ink-muted">
                    Print / Save A4 PDF
                  </span>
                </div>
                <h3 className="font-display text-xl font-medium text-ink">
                  1-Page Partner Brief &amp; Privacy Overview
                </h3>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  Forward a plain-English 1-page commercial overview to managing
                  partners (pricing vs. SaaS, safeguards, 5–10 business day
                  delivery), alongside our zero-upload GDPR privacy overview.
                  Private IT &amp; DPO security briefings are available during
                  scoping or under NDA.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-rule-subtle pt-4">
                <Link
                  href="/brief/"
                  className="inline-flex items-center gap-1.5 rounded-sm bg-ink px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-ink-hover motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>1-Page Partner Brief</span>
                </Link>
                <Link
                  href="/legal/?tab=privacy"
                  className="inline-flex items-center gap-1.5 rounded-sm border border-rule-strong bg-sheet px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-recessed motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
                >
                  <ShieldCheck
                    className="h-3.5 w-3.5 text-accent"
                    aria-hidden="true"
                  />
                  <span>Privacy &amp; GDPR</span>
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* § 01 · EUDR Essentials (11 FAQs) */}
      <section
        id="eudr-faq"
        className="scroll-mt-20 border-b border-rule bg-paper"
      >
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-4 lg:col-span-4">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
                &sect; 01 &middot; EUDR Essentials
              </p>
              <h2 className="font-display text-2xl font-medium tracking-tight text-ink sm:text-3xl">
                EU Deforestation Regulation: 11 key questions answered.
              </h2>
              <p className="text-sm leading-relaxed text-ink-secondary">
                Covers Regulation (EU) 2023/1115 as updated by Regulation (EU)
                2025/2650, Implementing Regulations (EU) 2025/1093 &amp;
                2026/1565, and Delegated Regulation (EU) 2026/2102.
              </p>
              <div className="no-print pt-1">
                <Link
                  href="/demos/eudr-preflight/"
                  className="inline-flex items-center gap-2 rounded-sm bg-ink px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-ink-hover motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Try EUDR Pre-Flight Demo</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8">
              <FaqAccordion items={EUDR_FAQS} />
            </div>
          </div>
        </div>
      </section>

      {/* § 02 · PPWR Essentials (11 FAQs) */}
      <section
        id="ppwr-faq"
        className="scroll-mt-20 border-b border-rule bg-sheet"
      >
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-4 lg:col-span-4">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
                &sect; 02 &middot; PPWR Essentials
              </p>
              <h2 className="font-display text-2xl font-medium tracking-tight text-ink sm:text-3xl">
                Packaging &amp; Packaging Waste Regulation: 11 key questions
                answered.
              </h2>
              <p className="text-sm leading-relaxed text-ink-secondary">
                Covers Regulation (EU) 2025/40 (applicable since 12 August
                2026), Art. 5 chemical limits, Art. 15/16 roles, Annex VIII DoC
                rules, Art. 12(9) artwork transition, and national EPR duties.
              </p>
              <div className="no-print pt-1">
                <Link
                  href="/demos/ppwr-pack/"
                  className="inline-flex items-center gap-2 rounded-sm bg-ink px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-ink-hover motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-sheet"
                >
                  <Package className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Try PPWR Art. 16 Demo</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8">
              <FaqAccordion items={PPWR_FAQS} />
            </div>
          </div>
        </div>
      </section>

      {/* Official Statutory Sources */}
      <section
        id="sources"
        className="scroll-mt-20 border-b border-rule bg-paper"
      >
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <RegulatorySourcesDrawer domain="both" />
        </div>
      </section>

      {/* Quiet Closing CTA Strip */}
      <section className="no-print bg-sheet">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div className="space-y-1">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-brass">
              Ready to Replace Spreadsheet Intake?
            </p>
            <p className="font-display text-xl font-medium text-ink">
              Launch a branded, self-hosted EUDR or PPWR portal on your domain
              in 5–10 business days.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/scope/"
              className="inline-flex items-center gap-1.5 rounded-sm bg-ink px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-ink-hover motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-sheet"
            >
              <span>Scope Your Build</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/#book"
              className="inline-flex items-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-recessed motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-sheet"
            >
              <span>Free 15-Min File Review</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
