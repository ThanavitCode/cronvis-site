import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, Scale, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { siteConfig } from "@/config/site";
import {
  BOFU_DATE_PUBLISHED,
  COMPETITOR_COMPARISONS,
  COMPETITOR_COMPARISONS_MAP,
} from "@/data/bofu-seo";
import { buildArticleJsonLd, buildPageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return COMPETITOR_COMPARISONS.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = COMPETITOR_COMPARISONS_MAP[slug];
  if (!entry) return {};

  return buildPageMetadata({
    title: entry.title,
    description: entry.metaDescription,
    path: `/compare/${entry.slug}/`,
    ogImage: "/images/self-hosted-vs-saas-architecture.png",
    ogImageAlt: `Vendor comparison of ${entry.vendorName} versus a self-hosted Cronvis compliance portal`,
    ogType: "article",
    publishedTime: BOFU_DATE_PUBLISHED,
    modifiedTime: "2026-12-23",
  });
}

const fmt = (n: number) => n.toLocaleString("en-IE");

export default async function CompetitorComparePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = COMPETITOR_COMPARISONS_MAP[slug];
  if (!entry) notFound();

  const { pricing } = siteConfig;
  const pagePath = `/compare/${entry.slug}/`;
  const baseUrl = siteConfig.domain.replace(/\/$/, "");

  const articleJsonLd = buildArticleJsonLd({
    headline: entry.title,
    description: entry.metaDescription,
    path: pagePath,
    image: `${baseUrl}/images/self-hosted-vs-saas-architecture.png`,
    datePublished: BOFU_DATE_PUBLISHED,
    dateModified: "2026-12-23",
    about: [
      entry.vendorName,
      "Self-Hosted EUDR Software",
      "PPWR Compliance Portals",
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
            { name: "Guides", path: "/guides/" },
            { name: "Self-Hosted vs. SaaS", path: "/guides/self-hosted-vs-saas-eudr-ppwr/" },
            { name: `${entry.vendorName} vs. Self-Hosted`, path: pagePath },
          ]}
        />

        <header className="mt-6 border-b border-rule pb-7">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
            <Scale className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Architecture &amp; TCO Comparison · {entry.vendorCategory}</span>
          </p>
          <h1 className="mt-3 font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            {entry.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-secondary">
            {entry.heroSummary}
          </p>
          <p className="mt-4 rounded-sm border border-rule bg-recessed/60 px-3 py-1.5 font-mono text-[10.5px] text-ink-secondary">
            Last verified against EUR-Lex: 23 Dec 2026 (
            <a
              href="https://eur-lex.europa.eu/eli/reg/2023/1115/oj"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline decoration-rule-strong underline-offset-2 hover:text-accent-hover"
            >
              Reg. (EU) 2023/1115
            </a>
            {" & "}
            <a
              href="https://eur-lex.europa.eu/eli/reg/2025/40/oj"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent underline decoration-rule-strong underline-offset-2 hover:text-accent-hover"
            >
              Reg. (EU) 2025/40
            </a>
            ) · Software engineering utility only, not legal advice.
          </p>
        </header>

        <aside className="mt-6 rounded-sm border border-rule-strong border-l-2 border-l-brass bg-sheet px-4 py-3 text-xs leading-relaxed text-ink-secondary">
          <strong className="font-semibold text-ink">
            Trademark &amp; independence notice (no affiliation implied):
          </strong>{" "}
          {entry.trademarkDisclaimer}
        </aside>

        <section className="mt-8" aria-labelledby="comparison-matrix-heading">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
            Side-by-Side Architecture &amp; Commercials
          </p>
          <h2
            id="comparison-matrix-heading"
            className="mt-2 font-display text-2xl font-medium tracking-tight text-ink"
          >
            {entry.vendorName} vs. Cronvis Self-Hosted Portal
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-ink-muted">
            Public pricing context for {entry.vendorName}: {entry.pricingSummary}
          </p>

          <div
            tabIndex={0}
            role="region"
            aria-label={`Comparison table between ${entry.vendorName} and Cronvis self-hosted portals`}
            className="cv-table-scroll mt-4 rounded-sm border border-rule bg-sheet"
          >
            <table className="min-w-[640px] w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-rule bg-recessed/70 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-secondary">
                  <th scope="col" className="px-4 py-3 font-semibold">Criterion</th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    {entry.vendorName} ({entry.vendorDomain})
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Cronvis Self-Hosted
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule-subtle align-top">
                {entry.tableRows.map((row) => (
                  <tr key={row.criterion} className="hover:bg-paper/60">
                    <th
                      scope="row"
                      className="px-4 py-3.5 text-left font-semibold text-ink"
                    >
                      {row.criterion}
                    </th>
                    <td className="px-4 py-3.5 leading-relaxed text-ink-secondary">
                      {row.vendorValue}
                    </td>
                    <td className="px-4 py-3.5 leading-relaxed text-ink-secondary">
                      {row.cronvisValue}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="cv-deferred-section mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-sm border border-rule border-t-2 border-t-brass bg-sheet p-5">
            <h2 className="font-display text-xl font-medium text-ink">
              When to choose {entry.vendorName} instead
            </h2>
            <p className="mt-1 text-[11px] text-ink-muted">
              Honest fit guidance: pick SaaS when these requirements dominate.
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed text-ink-secondary">
              {entry.whenToChooseVendor.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-sm border border-accent/40 border-t-2 border-t-accent bg-accent-soft/30 p-5">
            <h2 className="flex items-center gap-2 font-display text-xl font-medium text-ink">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-accent"
                aria-hidden="true"
              />
              <span>When to choose Cronvis instead</span>
            </h2>
            <p className="mt-1 text-[11px] text-ink-muted">
              Best for owned brand intake, zero vendor upload, and fixed TCO.
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed text-ink-secondary">
              {entry.whenToChooseCronvis.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="cv-deferred-section mt-10 rounded-sm border border-rule bg-sheet p-6">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
            Cronvis Fixed One-Time Ownership (EUR, excl. VAT)
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-sm border border-rule bg-paper p-4">
              <p className="text-xs font-semibold text-ink">Single-Module Portal</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-accent">
                €{fmt(pricing.portal)}
              </p>
              <p className="mt-1 text-[11px] text-ink-muted">
                Introductory rate (Std {pricing.portalStandardRange}) · EUDR OR PPWR · 5 business days.
              </p>
            </div>
            <div className="rounded-sm border border-accent/50 bg-paper p-4">
              <p className="text-xs font-semibold text-ink">Dual-Module Sovereign</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-accent">
                €{fmt(pricing.dualModule)}
              </p>
              <p className="mt-1 text-[11px] text-ink-muted">
                Static bundle cap · EUDR + PPWR · 7–10 business days.
              </p>
            </div>
            <div className="rounded-sm border border-rule bg-paper p-4">
              <p className="text-xs font-semibold text-ink">Custom Multi-Workspace</p>
              <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-accent">
                €{fmt(pricing.customApp)}
              </p>
              <p className="mt-1 text-[11px] text-ink-muted">
                EU cloud app · Client workspaces &amp; DB · 3–4 weeks.
              </p>
            </div>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-ink-secondary">
            {entry.neutralBottomLine}
          </p>
          <p className="mt-2 font-mono text-[11px] text-ink-muted">
            Consultancy multi-client rollout: €0 per-client royalties on your main
            domain; €750–€950 per extra standalone client-branded domain.
          </p>
          <p className="mt-1.5 font-mono text-[11px] text-ink-muted">
            Urgent deadlines: Priority 48–72h Fast-Track €2,490 Single / €4,400
            Dual (
            <Link
              href="/scope/?tier=portal&rush=express"
              className="text-accent underline-offset-2 hover:underline"
            >
              scope rush
            </Link>
            ) · 24h Emergency Rescue €950 EUDR (up to 500 plots) / €1,490 PPWR
            (up to 10 SKUs). 30-day credit: 100% toward Dual (€3,200),
            Fast-Track (€2,490 / €4,400), Standard Single (€2,400–€2,800), or
            Custom (€9,500) SOWs; capped at €950 on the €1,490 Intro Single tier
            (€540 min branded handover fee) (
            <Link
              href="/#book"
              className="text-accent underline-offset-2 hover:underline"
            >
              request rescue
            </Link>
            ).
          </p>
        </section>

        <section className="cv-deferred-section mt-10 rounded-sm border border-rule bg-sheet p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Try Before Any Sales Call</span>
              </p>
              <h2 className="font-display text-xl font-medium text-ink">
                Inspect the live zero-upload demos and redacted SOW.
              </h2>
              <p className="text-xs leading-relaxed text-ink-secondary">
                No signup walls, 0 cookies by default on this site, and 0 B uploaded to external servers.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/demos/eudr-preflight/"
                className="inline-flex items-center gap-1.5 rounded-sm bg-ink px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-ink-hover"
              >
                <span>Open EUDR Demo</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/scope/"
                className="inline-flex items-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-recessed"
              >
                <span>Scope a Build</span>
              </Link>
              <Link
                href="/sow-preview/"
                className="inline-flex items-center gap-1.5 rounded-sm border border-rule bg-paper px-4 py-2.5 text-xs font-semibold text-ink-secondary transition-colors hover:bg-recessed hover:text-ink"
              >
                <span>Preview SOW</span>
              </Link>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-rule-subtle pt-4 font-mono text-[11px] text-ink-secondary">
            <span className="text-ink-muted">Other comparisons:</span>
            {entry.otherSlugs.map((otherSlug) => {
              const other = COMPETITOR_COMPARISONS_MAP[otherSlug];
              if (!other) return null;
              return (
                <Link
                  key={otherSlug}
                  href={`/compare/${other.slug}/`}
                  className="text-accent hover:underline"
                >
                  vs. {other.vendorName}
                </Link>
              );
            })}
          </div>
        </section>
      </article>
    </div>
  );
}
