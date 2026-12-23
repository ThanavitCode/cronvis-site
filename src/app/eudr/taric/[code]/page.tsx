import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FileText,
  ShieldCheck,
} from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { siteConfig } from "@/config/site";
import {
  BOFU_DATE_PUBLISHED,
  TARIC_CODES_DATA,
  TARIC_CODES_MAP,
} from "@/data/bofu-seo";
import { buildArticleJsonLd, buildPageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return TARIC_CODES_DATA.map((entry) => ({ code: entry.code }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const entry = TARIC_CODES_MAP[code];
  if (!entry) return {};

  return buildPageMetadata({
    title: entry.title,
    description: entry.metaDescription,
    path: `/eudr/taric/${entry.code}/`,
    ogImage: "/images/eudr-traces-nt-preflight.png",
    ogImageAlt: `${entry.displayCode} EUDR TARIC document code reference guide`,
    ogType: "article",
    publishedTime: BOFU_DATE_PUBLISHED,
    modifiedTime: "2026-12-23",
  });
}

export default async function TaricCodePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const entry = TARIC_CODES_MAP[code];
  if (!entry) notFound();

  const pagePath = `/eudr/taric/${entry.code}/`;
  const baseUrl = siteConfig.domain.replace(/\/$/, "");

  const articleJsonLd = buildArticleJsonLd({
    headline: entry.title,
    description: entry.metaDescription,
    path: pagePath,
    image: `${baseUrl}/images/eudr-traces-nt-preflight.png`,
    datePublished: BOFU_DATE_PUBLISHED,
    dateModified: "2026-12-23",
    about: [
      `TARIC ${entry.displayCode}`,
      "Regulation (EU) 2023/1115",
      "EUDR Customs Declaration",
    ],
    type: "TechArticle",
  });

  return (
    <div className="bg-paper text-ink">
      <div className="cv-reading-progress no-print" aria-hidden="true" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: articleJsonLd }}
      />

      <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: "TARIC Checker", path: "/eudr/taric-checker/" },
            { name: entry.displayCode, path: pagePath },
          ]}
        />

        <header className="mt-6 border-b border-rule pb-7">
          <div className="flex flex-wrap items-center gap-2">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>EU EUDR TARIC Reference · {entry.series}-Series</span>
            </p>
            <span className="rounded-sm border border-rule-strong bg-sheet px-2 py-0.5 font-mono text-[10.5px] font-semibold text-ink">
              {entry.statusTag}
            </span>
          </div>
          <h1 className="mt-3 font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            {entry.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-secondary">
            {entry.officialSummary}
          </p>
          <p className="mt-4 rounded-sm border border-rule bg-recessed/60 px-3 py-1.5 font-mono text-[10.5px] text-ink-secondary">
            Last verified against EUR-Lex: 23 Dec 2026
            {entry.eurLexLinks[0] && (
              <>
                {" ("}
                <a
                  href={entry.eurLexLinks[0].url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent underline decoration-rule-strong underline-offset-2 hover:text-accent-hover"
                >
                  {entry.eurLexLinks[0].label}
                </a>
                {")"}
              </>
            )}{" "}
            · Software engineering utility only, not legal advice.
          </p>
        </header>

        <section className="mt-8" aria-labelledby="specs-heading">
          <h2 id="specs-heading" className="sr-only">
            TARIC Code Quick Specifications
          </h2>
          <div
            tabIndex={0}
            role="region"
            aria-label={`Specification summary for TARIC code ${entry.displayCode}`}
            className="cv-table-scroll rounded-sm border border-rule bg-sheet"
          >
            <table className="min-w-[540px] w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-rule bg-recessed/70 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-secondary">
                  <th scope="col" className="px-4 py-3 font-semibold">Field</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Operational Specification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule-subtle align-top">
                <tr>
                  <th scope="row" className="px-4 py-3 font-mono font-semibold text-ink whitespace-nowrap">
                    TARIC Document Code
                  </th>
                  <td className="px-4 py-3 font-mono font-semibold text-accent">
                    {entry.displayCode}
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 font-mono font-semibold text-ink whitespace-nowrap">
                    Customs Direction
                  </th>
                  <td className="px-4 py-3 text-ink-secondary">{entry.direction}</td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 font-mono font-semibold text-ink whitespace-nowrap">
                    DDS / Reference Needed
                  </th>
                  <td className="px-4 py-3 text-ink-secondary">
                    <span
                      className={
                        entry.requiresRef
                          ? "mr-2 inline-flex rounded-sm border border-status-fix-border bg-status-fix-bg px-2 py-0.5 font-mono text-[10px] font-semibold text-status-fix"
                          : "mr-2 inline-flex rounded-sm border border-status-pass-border bg-status-pass-bg px-2 py-0.5 font-mono text-[10px] font-semibold text-status-pass"
                      }
                    >
                      {entry.requiresRef ? "Yes" : "No"}
                    </span>
                    {entry.referenceFormat}
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 font-mono font-semibold text-ink whitespace-nowrap">
                    Primary Legal Basis
                  </th>
                  <td className="px-4 py-3 text-ink-secondary">{entry.legalBasis}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <aside className="mt-6 rounded-sm border border-status-fix-border border-l-2 border-l-brass bg-status-fix-bg/50 px-4 py-3 text-xs leading-relaxed text-ink-secondary">
          <strong className="font-semibold text-ink">
            Customs confirmation notice:
          </strong>{" "}
          {entry.customsNote} This reference page is engineering documentation,
          not legal or customs brokerage advice.
        </aside>

        <section className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-sm border border-rule bg-sheet p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-medium text-ink">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-status-pass"
                aria-hidden="true"
              />
              <span>When to use {entry.displayCode}</span>
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed text-ink-secondary">
              {entry.whenToUse.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-sm border border-rule bg-sheet p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-medium text-ink">
              <AlertTriangle
                className="h-4 w-4 shrink-0 text-status-block"
                aria-hidden="true"
              />
              <span>When NOT to use {entry.displayCode}</span>
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed text-ink-secondary">
              {entry.whenNotToUse.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="cv-deferred-section mt-10 space-y-4">
          <h2 className="font-display text-2xl font-medium tracking-tight text-ink">
            Common broker mistakes &amp; 5-year audit records
          </h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="rounded-sm border border-rule bg-sheet p-5">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-brass">
                Frequent Mistakes to Avoid
              </h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed text-ink-secondary">
                {entry.commonMistakes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-sm border border-rule bg-sheet p-5">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
                Evidence to Retain (5-Year Horizon)
              </h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed text-ink-secondary">
                {entry.evidenceToRetain.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-sm border border-rule bg-sheet p-5">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
              Primary EUR-Lex Sources
            </h3>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs">
              {entry.eurLexLinks.map((src) => (
                <li key={src.url}>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline"
                  >
                    <span>{src.label}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="cv-deferred-section mt-10 rounded-sm border border-rule bg-sheet p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Zero-Upload Browser Tooling</span>
              </p>
              <h2 className="font-display text-xl font-medium text-ink">
                Double-check your code or validate GeoJSON locally.
              </h2>
              <p className="text-xs leading-relaxed text-ink-secondary">
                Use the interactive TARIC decision tree or test supplier plot
                files locally inside the EUDR Pre-Flight Demo (0 B uploaded).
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
                href="/eudr/taric-checker/"
                className="inline-flex items-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-recessed"
              >
                <span>Run TARIC Checker</span>
              </Link>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-rule-subtle pt-4 font-mono text-[11px] text-ink-secondary">
            <span className="text-ink-muted">Related codes:</span>
            {entry.relatedCodes.map((relCode) => {
              const rel = TARIC_CODES_MAP[relCode];
              if (!rel) return null;
              return (
                <Link
                  key={relCode}
                  href={`/eudr/taric/${rel.code}/`}
                  className="font-semibold text-accent hover:underline"
                >
                  {rel.displayCode}
                </Link>
              );
            })}
            <Link href="/eudr/taric-checker/" className="ml-auto hover:text-accent hover:underline">
              All 11 codes &rarr;
            </Link>
          </div>
        </section>
      </article>
    </div>
  );
}
