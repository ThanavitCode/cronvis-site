import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertOctagon,
  ArrowRight,
  CheckSquare,
  ListChecks,
  ShieldCheck,
} from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { siteConfig } from "@/config/site";
import {
  BOFU_DATE_MODIFIED,
  BOFU_DATE_PUBLISHED,
  EUDR_ERRORS_DATA,
  EUDR_ERRORS_MAP,
} from "@/data/bofu-seo";
import { buildArticleJsonLd, buildPageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return EUDR_ERRORS_DATA.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = EUDR_ERRORS_MAP[slug];
  if (!entry) return {};

  return buildPageMetadata({
    title: entry.title,
    description: entry.metaDescription,
    path: `/eudr/errors/${entry.slug}/`,
    ogImage: "/images/eudr-traces-nt-preflight.png",
    ogImageAlt: `Plain-English supplier fix checklist for ${entry.shortTitle}`,
    ogType: "article",
    publishedTime: BOFU_DATE_PUBLISHED,
    modifiedTime: BOFU_DATE_MODIFIED,
  });
}

export default async function EudrErrorGuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = EUDR_ERRORS_MAP[slug];
  if (!entry) notFound();

  const pagePath = `/eudr/errors/${entry.slug}/`;
  const baseUrl = siteConfig.domain.replace(/\/$/, "");

  const articleJsonLd = buildArticleJsonLd({
    headline: entry.title,
    description: entry.metaDescription,
    path: pagePath,
    image: `${baseUrl}/images/eudr-traces-nt-preflight.png`,
    datePublished: BOFU_DATE_PUBLISHED,
    dateModified: BOFU_DATE_MODIFIED,
    about: [
      "TRACES NT GeoJSON",
      "Regulation (EU) 2023/1115",
      entry.shortTitle,
    ],
    type: "TechArticle",
  });

  const badgeClass =
    entry.tone === "block"
      ? "border-status-block-border bg-status-block-bg text-status-block"
      : entry.tone === "fix"
        ? "border-status-fix-border bg-status-fix-bg text-status-fix"
        : "border-status-pass-border bg-status-pass-bg text-status-pass";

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
            { name: "TRACES NT GeoJSON Errors", path: "/guides/eudr-traces-nt-geojson-errors/" },
            { name: entry.shortTitle, path: pagePath },
          ]}
        />

        <header className="mt-6 border-b border-rule pb-7">
          <div className="flex flex-wrap items-center gap-2">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
              <AlertOctagon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Supplier Fix Guide · {entry.code}</span>
            </p>
            <span
              className={`rounded-sm border px-2 py-0.5 font-mono text-[10.5px] font-semibold ${badgeClass}`}
            >
              {entry.severity}
            </span>
          </div>
          <h1 className="mt-3 font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            {entry.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-secondary">
            {entry.symptom}
          </p>
          <p className="mt-3 font-mono text-[11px] text-ink-muted">
            Statutory reference: {entry.legalBasis} · Updated 22 Dec 2026
          </p>
        </header>

        <section className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-sm border border-rule bg-sheet p-5">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-status-block">
              TRACES NT Rejection / Impact
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
              {entry.rejectionImpact}
            </p>
          </div>
          <div className="rounded-sm border border-rule bg-sheet p-5">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
              Why This Defect Happens
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
              {entry.whyItTriggers}
            </p>
          </div>
        </section>

        <section className="mt-10 rounded-sm border border-rule bg-sheet p-6">
          <h2 className="flex items-center gap-2 font-display text-2xl font-medium text-ink">
            <ListChecks
              className="h-5 w-5 shrink-0 text-accent"
              aria-hidden="true"
            />
            <span>Plain-English Supplier Fix Steps</span>
          </h2>
          <p className="mt-2 text-xs text-ink-muted">
            Forward these steps directly to your upstream cooperative, supplier,
            or GIS technician.
          </p>
          <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-ink-secondary">
            {entry.supplierFixSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>

        <section className="cv-deferred-section mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-sm border border-status-block-border bg-status-block-bg/40 p-5">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-status-block">
              What Suppliers Must NOT Do
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed text-ink-secondary">
              {entry.whatNotToDo.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-sm border border-status-pass-border bg-status-pass-bg/40 p-5">
            <h2 className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-status-pass">
              <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Re-Submission Check Before Emailing Back</span>
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed text-ink-secondary">
              {entry.verificationChecklist.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <aside className="mt-8 rounded-sm border border-status-fix-border border-l-2 border-l-brass bg-status-fix-bg/50 px-4 py-3 text-xs leading-relaxed text-ink-secondary">
          <strong className="font-semibold text-ink">
            Engineering scope notice:
          </strong>{" "}
          This checklist describes plain-English data-quality expectations for
          suppliers and is not legal advice. Final DDS accuracy and compliance
          sign-off remain the sole responsibility of the EU operator.
        </aside>

        <section className="cv-deferred-section mt-10 rounded-sm border border-rule bg-sheet p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Zero-Upload Browser Workbench</span>
              </p>
              <h2 className="font-display text-xl font-medium text-ink">
                Check this defect locally without uploading coordinates.
              </h2>
              <p className="text-xs leading-relaxed text-ink-secondary">
                Test sample files or drop a real GeoJSON file inside our
                client-side demo (0 B sent to servers), or scope a white-label
                portal on your own domain.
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
                href="/scope/?mods=eudr"
                className="inline-flex items-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-recessed"
              >
                <span>Scope an EUDR Portal</span>
              </Link>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-rule-subtle pt-4 font-mono text-[11px] text-ink-secondary">
            <span className="text-ink-muted">Related errors:</span>
            {entry.relatedSlugs.map((relSlug) => {
              const rel = EUDR_ERRORS_MAP[relSlug];
              if (!rel) return null;
              return (
                <Link
                  key={relSlug}
                  href={`/eudr/errors/${rel.slug}/`}
                  className="text-accent hover:underline"
                >
                  {rel.shortTitle}
                </Link>
              );
            })}
            <Link
              href="/eudr/taric-checker/"
              className="ml-auto hover:text-accent hover:underline"
            >
              TARIC Checker &rarr;
            </Link>
          </div>
        </section>
      </article>
    </div>
  );
}
