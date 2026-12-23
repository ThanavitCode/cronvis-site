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
import { buildArticleJsonLd, buildPageMetadata } from "@/lib/seo";
import { AnnexChecklistDownload } from "@/components/AnnexChecklistDownload";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DeadlineStrip } from "@/components/DeadlineStrip";
import { FaqAccordion } from "@/components/FaqAccordion";
import { RegulatorySourcesDrawer } from "@/components/RegulatorySourcesDrawer";
import { EUDR_FAQS, PPWR_FAQS } from "@/data/regulatory-faqs";

const guidesDescription =
  "Plain-English EUDR and PPWR guides, 2026-2030 statutory deadlines (.ics), blank PPWR Annex VIII CSV checklist, and 22 regulatory Q&As for EU teams.";

export const metadata: Metadata = buildPageMetadata({
  title: "EUDR & PPWR Guides, Deadlines & Checklists",
  description: guidesDescription,
  path: "/guides/",
  ogImage: "/images/cronvis-guides-overview.png",
  ogImageAlt:
    "Overview of Cronvis EUDR and PPWR compliance guides, 2026-2030 deadlines, and checklists",
  ogType: "article",
  publishedTime: "2026-12-18",
  modifiedTime: "2026-12-19",
});

const guidesArticleJsonLd = buildArticleJsonLd({
  headline: "EUDR & PPWR Guides, Deadlines & Checklists",
  description: guidesDescription,
  path: "/guides/",
  image: "/images/cronvis-guides-overview.png",
  datePublished: "2026-12-18",
  dateModified: "2026-12-19",
  about: [
    "Regulation (EU) 2023/1115",
    "Regulation (EU) 2025/40",
    "EUDR Geolocation",
    "PPWR Article 16",
  ],
});

const QUICK_JUMPS = [
  { href: "#deep-dives", label: "Deep-Dive Guides (3)" },
  { href: "#bofu-index", label: "TARIC, Errors & Comparisons" },
  { href: "#timeline", label: "Deadlines 2026–2030" },
  { href: "#checklists", label: "Checklists & Brief" },
  { href: "#eudr-faq", label: "EUDR FAQ (11)" },
  { href: "#ppwr-faq", label: "PPWR FAQ (11)" },
  { href: "#sources", label: "Official EU Sources" },
] as const;

const TARIC_INDEX = [
  { code: "c716", label: "C716 · EUDR DDS Reference" },
  { code: "c717", label: "C717 · Art. 4a Simplified ID" },
  { code: "y129", label: "Y129 · Outside ex-Scope" },
  { code: "y132", label: "Y132 · Pre-Cutoff Stock" },
  { code: "y133", label: "Y133 · 100% Recycled Waste" },
  { code: "y141", label: "Y141 · Micro/Small Non-EUTR" },
  { code: "y142", label: "Y142 · Non-Commercial" },
  { code: "y188", label: "Y188 · SME Downstream Export" },
  { code: "y190", label: "Y190 · Filled Ch. 44/48 Pack" },
  { code: "y191", label: "Y191 · Excluded Accessory" },
  { code: "y196", label: "Y196 · Non-SME Downstream" },
] as const;

const EUDR_ERROR_INDEX = [
  { slug: "area-string-type", label: "String Area Type" },
  { slug: "low-precision-4-decimals", label: "4-Decimal Low Precision" },
  { slug: "6-decimal-truncation-collapse", label: "6-Decimal Collapse" },
  { slug: "point-over-4-hectares", label: "Point > 4 Hectares" },
  { slug: "self-intersecting-polygon", label: "Self-Intersecting Bowtie" },
  { slug: "interior-hole-doughnut", label: "Interior Hole / Doughnut" },
  { slug: "unclosed-polygon-ring", label: "Unclosed Polygon Ring" },
  { slug: "swapped-lat-lon", label: "Swapped Lat / Lon" },
  { slug: "payload-over-18-mib", label: "Payload > 18 MiB" },
  { slug: "mixed-country-risk-batch", label: "Mixed Country Risk Tiers" },
] as const;

const COMPARE_INDEX = [
  { slug: "liveeo-tradeaware-vs-self-hosted", label: "LiveEO TradeAware vs. Self-Hosted" },
  { slug: "osapiens-vs-self-hosted", label: "osapiens vs. Self-Hosted" },
  { slug: "coolset-vs-self-hosted", label: "Coolset vs. Self-Hosted" },
  { slug: "kolum-ai-vs-self-hosted", label: "Kolum.ai vs. Self-Hosted" },
  { slug: "epoch-blue-vs-self-hosted", label: "Epoch Blue vs. Self-Hosted" },
  { slug: "specright-vs-self-hosted", label: "Specright vs. Self-Hosted" },
] as const;

const DEEP_DIVE_GUIDES = [
  {
    code: "01 · EUDR · Reg. (EU) 2023/1115",
    title: "EUDR TRACES NT GeoJSON Errors & 18 MiB Guide",
    summary:
      "Complete error-to-fix reference covering string Area fields, 6-decimal truncation collapse vs. refusing to zero-pad 4-decimal pins, >4 ha Points, bowties/holes, and 18 MiB child-DDS splitting.",
    href: "/guides/eudr-traces-nt-geojson-errors/",
    cta: "Read EUDR GeoJSON Guide",
  },
  {
    code: "02 · PPWR · Reg. (EU) 2025/40",
    title: "PPWR Art. 16 Supplier Pack & Annex VIII Guide",
    summary:
      "Own-Brand (Art. 15) vs. Private-Label/OEM (Art. 16) role separation, Annex VIII draft fields, Aug 2026 food-contact PFAS caps, Feb 2027 Art. 12(9) EPR artwork rules, and CN 4415 / Ch. 48 EUDR overlap.",
    href: "/guides/ppwr-article-16-annex-viii-guide/",
    cta: "Read PPWR Art. 16 Guide",
  },
  {
    code: "03 · Architecture & TCO",
    title: "Self-Hosted vs. SaaS EUDR & PPWR Portals",
    summary:
      "5-year retention TCO math (€1,490–€3,200 once vs. €11,940–€35,940+ SaaS), GDPR Art. 28 DPA avoidance with 0 B uploaded, EU trade-secrets protection, and downstream interoperability.",
    href: "/guides/self-hosted-vs-saas-eudr-ppwr/",
    cta: "Read Self-Hosted vs. SaaS Guide",
  },
] as const;

export default function GuidesPage() {
  return (
    <div className="bg-paper text-ink">
      <div className="cv-reading-progress no-print" aria-hidden="true" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: guidesArticleJsonLd }}
      />
      {/* Warm-Paper Header & Quick Jumps */}
      <section className="border-b border-rule bg-paper bg-graticule">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
          <Breadcrumbs
            items={[
              { name: "Home", path: "/" },
              { name: "Guides", path: "/guides/" },
            ]}
            className="mb-4"
          />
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
              for direct EU importers and brand owners, as well as compliance
              consultancies, customs brokers, and EPR Authorised
              Representatives.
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

      {/* Deep-Dive Technical Guides (3 single-intent engineering references) */}
      <section
        id="deep-dives"
        className="scroll-mt-20 border-b border-rule bg-sheet"
      >
        <div className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            <div className="space-y-2 lg:col-span-6">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-brass">
                Deep-Dive Technical Guides · Updated Dec 2026
              </p>
              <h2 className="font-display text-2xl font-medium tracking-tight text-ink sm:text-3xl">
                Engineering references built for EUDR &amp; PPWR delivery teams.
              </h2>
              <p className="text-sm leading-relaxed text-ink-secondary">
                Explore our standalone deep dives on TRACES NT geolocation
                errors, PPWR Article 16 supplier packs, and 5-year self-hosted
                versus SaaS procurement economics.
              </p>
            </div>
            <div className="lg:col-span-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/cronvis-guides-overview.png"
                width={1200}
                height={630}
                fetchPriority="high"
                decoding="async"
                alt="Overview of Cronvis EUDR and PPWR compliance guides, 2026-2030 deadlines, and checklists"
                className="h-auto w-full rounded-sm border border-rule bg-paper"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {DEEP_DIVE_GUIDES.map((guide) => (
              <article
                key={guide.href}
                className="flex flex-col justify-between rounded-sm border border-rule bg-paper p-5 sm:p-6"
              >
                <div className="space-y-2.5">
                  <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-brass">
                    {guide.code}
                  </p>
                  <h3 className="font-display text-lg font-medium leading-snug text-ink sm:text-xl">
                    {guide.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
                    {guide.summary}
                  </p>
                </div>
                <div className="mt-5 border-t border-rule-subtle pt-4">
                  <Link
                    href={guide.href}
                    className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-accent transition-colors hover:text-accent-hover hover:underline underline-offset-4 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xs"
                  >
                    <span>{guide.cta}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* BOFU Reference Index: TARIC Codes, TRACES NT Errors, Comparisons & Sample SOW */}
      <section
        id="bofu-index"
        className="cv-deferred-section scroll-mt-20 border-b border-rule bg-paper"
      >
        <div className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-1.5">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-brass">
                Code-Level &amp; Buyer Reference Directory
              </p>
              <h2 className="font-display text-2xl font-medium tracking-tight text-ink sm:text-3xl">
                TARIC codes, GeoJSON error guides &amp; platform comparisons.
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/ppwr/art-12-9-checker/"
                className="inline-flex items-center gap-1.5 rounded-sm bg-ink px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-ink-hover"
              >
                <span>PPWR Art. 12(9) &amp; QR Checker</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/eudr/taric-checker/"
                className="inline-flex items-center gap-1.5 rounded-sm border border-rule-strong bg-sheet px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-recessed"
              >
                <span>Open TARIC Code Checker</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/sow-preview/"
                className="inline-flex items-center gap-1.5 rounded-sm border border-rule-strong bg-sheet px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-recessed"
              >
                <span>Sample SOW &amp; Acceptance</span>
              </Link>
            </div>
          </div>

          <article className="flex flex-col justify-between gap-4 rounded-sm border border-accent/35 bg-accent-soft/45 p-5 sm:flex-row sm:items-center">
            <div className="max-w-2xl space-y-1">
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-accent">
                Free Browser Utility · PPWR Feb 12, 2027 Cliff
              </p>
              <h3 className="font-display text-lg font-medium text-ink">
                PPWR Art. 12(9) Conflict &amp; GS1 QR Checker
              </h3>
              <p className="text-xs leading-relaxed text-ink-secondary">
                Check standalone voluntary EPR marks (such as Green Dot) against
                mandatory DE, FR Triman/Info-tri, IT CONAI, and ES packaging
                rules, then generate a pure-SVG GS1 Digital Link QR in browser
                memory (0 cookies by default, 0 B uploaded).
              </p>
            </div>
            <Link
              href="/ppwr/art-12-9-checker/"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-sm bg-ink px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-ink-hover"
            >
              <span>Run Art. 12(9) Checker</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </article>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <div className="rounded-sm border border-rule bg-sheet p-5">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
                11 EU EUDR TARIC Codes
              </h3>
              <ul className="mt-3 grid grid-cols-1 gap-1.5 text-xs">
                {TARIC_INDEX.map((item) => (
                  <li key={item.code}>
                    <Link
                      href={`/eudr/taric/${item.code}/`}
                      className="font-mono text-[11px] text-ink-secondary hover:text-accent hover:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-sm border border-rule bg-sheet p-5">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
                10 TRACES NT GeoJSON Errors
              </h3>
              <ul className="mt-3 grid grid-cols-1 gap-1.5 text-xs">
                {EUDR_ERROR_INDEX.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={`/eudr/errors/${item.slug}/`}
                      className="font-mono text-[11px] text-ink-secondary hover:text-accent hover:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-sm border border-rule bg-sheet p-5">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
                6 Self-Hosted vs. SaaS Comparisons
              </h3>
              <ul className="mt-3 grid grid-cols-1 gap-2 text-xs">
                {COMPARE_INDEX.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={`/compare/${item.slug}/`}
                      className="font-medium text-ink-secondary hover:text-accent hover:underline"
                    >
                      {item.label} &rarr;
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-4 border-t border-rule-subtle pt-3 text-[11px] text-ink-muted">
                Vendor &amp; architecture comparisons; no affiliation,
                sponsorship, or endorsement implied with listed vendors.
              </p>
            </div>
          </div>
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
        className="cv-deferred-section scroll-mt-20 border-y border-rule bg-sheet"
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
                  href="/legal/#privacy"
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
        className="cv-deferred-section scroll-mt-20 border-b border-rule bg-paper"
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
        className="cv-deferred-section scroll-mt-20 border-b border-rule bg-sheet"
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
        className="cv-deferred-section scroll-mt-20 border-b border-rule bg-paper"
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
