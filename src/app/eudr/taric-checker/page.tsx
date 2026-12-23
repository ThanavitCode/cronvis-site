import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { TaricChecker } from "@/components/TaricChecker";
import { siteConfig } from "@/config/site";
import {
  BOFU_DATE_MODIFIED,
  BOFU_DATE_PUBLISHED,
  EUDR_ERRORS_DATA,
  TARIC_CODES_DATA,
} from "@/data/bofu-seo";
import {
  buildArticleJsonLd,
  buildPageMetadata,
  serializeJsonLd,
} from "@/lib/seo";

const PAGE_PATH = "/eudr/taric-checker/";
const PAGE_TITLE = "EUDR TARIC Document Code Checker (C716-Y196)";
const PAGE_DESCRIPTION =
  "Interactive EUDR TARIC checker (0 cookies by default) for all 11 EU customs codes: C716, C717, Y129, Y132, Y133, Y141, Y142, Y188, Y190, Y191 & Y196.";

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: PAGE_PATH,
  ogImage: "/images/eudr-traces-nt-preflight.png",
  ogImageAlt:
    "Interactive EUDR TARIC document code checker decision tree covering C716, C717, and Y-series customs exemptions",
  ogType: "article",
  publishedTime: BOFU_DATE_PUBLISHED,
  modifiedTime: BOFU_DATE_MODIFIED,
});

export default function TaricCheckerPage() {
  const baseUrl = siteConfig.domain.replace(/\/$/, "");

  const articleJsonLd = buildArticleJsonLd({
    headline: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: PAGE_PATH,
    image: `${baseUrl}/images/eudr-traces-nt-preflight.png`,
    datePublished: BOFU_DATE_PUBLISHED,
    dateModified: BOFU_DATE_MODIFIED,
    about: [
      "EUDR TARIC Codes",
      "Regulation (EU) 2023/1115",
      "EU Customs Declarations",
    ],
    type: "TechArticle",
  });

  const webAppJsonLd = serializeJsonLd({
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: `${baseUrl}${PAGE_PATH}`,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any (Web Browser)",
    browserRequirements: "JavaScript enabled; runs 100% locally with 0 cookies by default",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "EUR",
    },
    provider: {
      "@id": `${baseUrl}/#organization`,
    },
  });

  return (
    <div className="bg-paper text-ink">
      <div className="cv-reading-progress no-print" aria-hidden="true" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: articleJsonLd }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: webAppJsonLd }}
      />

      <article className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: "Guides", path: "/guides/" },
            { name: "EUDR TARIC Code Checker", path: PAGE_PATH },
          ]}
        />

        <header className="mt-6 border-b border-rule pb-7">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Interactive Tool · EU EUDR Customs · Updated 22 Dec 2026</span>
          </p>
          <h1 className="mt-3 font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            EUDR TARIC Document Code Checker
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-ink-secondary">
            Built for direct EU importers, customs brokers, and compliance
            teams. Step through movement direction, Annex I HS scope, exemption
            rules, and operator size to identify which EU EUDR TARIC document
            code (C716, C717, or Y129 through Y196) likely applies to your
            customs declaration. Runs entirely in your browser with 0 cookies by
            default and zero server uploads.
          </p>
          <p className="mt-4 rounded-sm border border-rule bg-recessed/60 px-3 py-1.5 font-mono text-[10.5px] text-ink-secondary">
            Statutory references verified against EUR-Lex: 23 Dec 2026 ·
            Software engineering utility only, not legal advice.
          </p>
        </header>

        <section className="mt-8" aria-labelledby="checker-heading">
          <h2 id="checker-heading" className="sr-only">
            Interactive TARIC Decision Tree
          </h2>
          <TaricChecker />
        </section>

        <section
          id="all-codes"
          className="cv-deferred-section mt-12 scroll-mt-20"
        >
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
            Complete Code Directory · 11 Codes
          </p>
          <h2 className="mt-2 font-display text-2xl font-medium tracking-tight text-ink">
            All 11 EU EUDR TARIC Document Codes
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            Open any code below for statutory background, when to use and avoid
            it, common declaration mistakes, and 5-year audit records to retain.
          </p>

          <div
            tabIndex={0}
            role="region"
            aria-label="Summary table of all 11 EU EUDR TARIC document codes"
            className="cv-table-scroll mt-5 rounded-sm border border-rule bg-sheet"
          >
            <table className="min-w-[660px] w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-rule bg-recessed/70 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-secondary">
                  <th scope="col" className="px-4 py-3 font-semibold">Code</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Short Description</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Direction</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Ref. Required?</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Guide</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule-subtle align-top">
                {TARIC_CODES_DATA.map((entry) => (
                  <tr key={entry.code} className="hover:bg-paper/60">
                    <th
                      scope="row"
                      className="px-4 py-3 font-mono text-xs font-semibold text-accent whitespace-nowrap"
                    >
                      {entry.displayCode}
                    </th>
                    <td className="px-4 py-3 text-ink-secondary">
                      {entry.shortLabel}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-ink-muted whitespace-nowrap">
                      {entry.direction}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] whitespace-nowrap">
                      <span
                        className={
                          entry.requiresRef
                            ? "rounded-sm border border-status-fix-border bg-status-fix-bg px-2 py-0.5 font-semibold text-status-fix"
                            : "rounded-sm border border-status-pass-border bg-status-pass-bg px-2 py-0.5 font-semibold text-status-pass"
                        }
                      >
                        {entry.requiresRef ? "Yes" : "No"}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <Link
                        href={`/eudr/taric/${entry.code}/`}
                        className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-accent hover:underline underline-offset-4"
                      >
                        <span>Read guide</span>
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="cv-deferred-section mt-12 rounded-sm border border-rule bg-sheet p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Next Step for C716 / C717 Filings</span>
              </p>
              <h2 className="font-display text-xl font-medium text-ink">
                Inspect supplier GeoJSON files locally before submitting to TRACES NT.
              </h2>
              <p className="text-xs leading-relaxed text-ink-secondary">
                Drop any GeoJSON file into our zero-upload browser workbench (0 B
                sent to servers), book a 24h EUDR Emergency Batch Rescue (€950,
                up to 500 anonymized plots; 100% credited to Dual/Fast-Track/Std
                within 30 days, capped at €950 on €1,490 Intro Single), or
                browse our 10 supplier error fix checklists.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/demos/eudr-preflight/"
                className="inline-flex items-center gap-1.5 rounded-sm bg-ink px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-ink-hover"
              >
                <span>Open EUDR Pre-Flight Demo</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/#book"
                className="inline-flex items-center gap-1.5 rounded-sm border border-accent/40 bg-accent-soft px-4 py-2.5 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-sheet"
              >
                <span>24h EUDR Rescue (€950)</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/sow-preview/"
                className="inline-flex items-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-recessed"
              >
                <span>Inspect Sample SOW</span>
              </Link>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-rule-subtle pt-4 font-mono text-[11px] text-ink-secondary">
            {EUDR_ERRORS_DATA.slice(0, 4).map((err) => (
              <Link
                key={err.slug}
                href={`/eudr/errors/${err.slug}/`}
                className="hover:text-accent hover:underline"
              >
                {err.shortTitle} &rarr;
              </Link>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
}
