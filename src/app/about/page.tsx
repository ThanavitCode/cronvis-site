import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, Globe, Mail, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { siteConfig } from "@/config/site";
import { buildPageMetadata, serializeJsonLd } from "@/lib/seo";

const PAGE_PATH = "/about/";
const PAGE_TITLE = "About Cronvis: EU Compliance Portal Engineering";
const PAGE_DESCRIPTION =
  "Meet Cronvis, our Finland and Thailand engineering team building fixed-fee, zero-upload EUDR and PPWR client portals with Wise EUR B2B billing.";
const OG_IMAGE = "/images/cronvis-guides-overview.png";

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: PAGE_PATH,
  ogImage: OG_IMAGE,
  ogImageAlt:
    "Overview visual of Cronvis self-hosted EUDR and PPWR compliance portal engineering hub",
  ogType: "website",
});

export default function AboutPage() {
  const aboutJsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: `${siteConfig.domain}${PAGE_PATH}`,
    mainEntity: {
      "@id": `${siteConfig.domain}/#organization`,
    },
  };

  return (
    <div className="bg-paper text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(aboutJsonLd) }}
      />

      <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: "About", path: PAGE_PATH },
          ]}
        />

        <header className="mt-6 border-b border-rule pb-8">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Studio &amp; Engineering Philosophy</span>
          </p>
          <h1 className="mt-3 font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            About Cronvis
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-secondary">
            Cronvis is a focused software engineering studio building custom,
            self-hosted EUDR and PPWR client intake portals for EU compliance
            consultancies, customs brokers, and EPR Authorised Representatives.
            Instead of locking firms into recurring multi-tenant SaaS rent, we
            deliver clean browser-only tools deployed directly on your domain
            that your organization owns outright.
          </p>
        </header>

        <figure className="mt-8 overflow-hidden rounded-sm border border-rule bg-sheet">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={OG_IMAGE}
            alt="Overview visual of Cronvis self-hosted EUDR and PPWR compliance portal engineering hub"
            width={1200}
            height={630}
            loading="lazy"
            decoding="async"
            className="h-auto w-full object-cover"
          />
          <figcaption className="border-t border-rule-subtle bg-paper/70 px-4 py-2.5 font-mono text-[11px] text-ink-muted">
            Zero-upload browser engineering: supplier GeoJSON coordinates and
            packaging BOMs remain on the operator&apos;s device from intake to
            draft export.
          </figcaption>
        </figure>

        <section className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="rounded-sm border border-rule bg-sheet p-6">
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Leadership &amp; Coverage</span>
            </p>
            <h2 className="mt-2 font-display text-xl font-medium text-ink">
              International team: Finland &amp; Thailand
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
              Cronvis is operated by{" "}
              <strong className="font-semibold text-ink">
                {siteConfig.founderName}
              </strong>{" "}
              in Kuopio, {siteConfig.country}, working with our international
              engineering team across Finland (EET/EEST, UTC+2/+3) and Thailand
              (ICT, UTC+7). Dual-zone coverage lets our team respond within 1
              business day across European office hours and Asian supplier
              handover windows.
            </p>
            <p className="mt-3 font-mono text-[11px] text-ink-muted">
              Postal address: {siteConfig.postalAddress}, {siteConfig.country}
            </p>
          </div>

          <div className="rounded-sm border border-rule bg-sheet p-6">
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-accent">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Strict Non-Legal Boundary</span>
            </p>
            <h2 className="mt-2 font-display text-xl font-medium text-ink">
              Software engineering only, never legal advice
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
              We are software engineers, not a law firm, compliance auditor,
              EUDR operator, or PPWR Article 17/45 Authorised Representative.
              Every generated file is intentionally marked{" "}
              <span className="font-mono text-[0.9em] font-semibold text-ink">
                DRAFT INPUT PACK: NOT A COMPLIANCE VERDICT
              </span>{" "}
              so your firm keeps full regulatory judgment, client relationships,
              and statutory sign-off authority.
            </p>
          </div>
        </section>

        <section className="mt-10 rounded-sm border border-rule bg-sheet p-6">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
            &sect; 01 &middot; How Builds Work
          </p>
          <h2 className="mt-2 font-display text-2xl font-medium tracking-tight text-ink">
            Fixed-scope delivery and single Wise EUR billing
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-sm border border-rule-subtle bg-paper/70 p-4">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                Single Module
              </p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-ink">
                €{siteConfig.pricing.portal.toLocaleString("en-IE")}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                5 business days delivery for either EUDR Pre-Flight or PPWR Art.
                16 Supplier Pack, branded and deployed on your domain.
              </p>
            </div>
            <div className="rounded-sm border border-rule-subtle bg-paper/70 p-4">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                Dual Module
              </p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-ink">
                €{siteConfig.pricing.dualModule.toLocaleString("en-IE")}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                7 to 10 business days delivery covering both EUDR and PPWR
                modules, shapefile/KMZ import, and custom CSV/JSON mappers.
              </p>
            </div>
            <div className="rounded-sm border border-rule-subtle bg-paper/70 p-4">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                Warranty &amp; Payment
              </p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-ink">
                30 Days
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                Every build includes a 30-calendar-day bug-fix window. Payment
                is a single 100% upfront B2B invoice via Wise EUR bank transfer
                per signed SOW (excl. VAT).
              </p>
            </div>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-ink-muted">
            We build standalone, vendor-neutral portals that export clean files
            compatible with TRACES NT and enterprise workflows. Cronvis is not
            affiliated with or endorsed by LiveEO TradeAware, Kolum, osapiens,
            or IntegrityNext.
          </p>
        </section>

        <section className="mt-10 rounded-sm border border-rule bg-sheet p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Direct Contact</span>
              </p>
              <h2 className="font-display text-xl font-medium text-ink">
                Speak directly with our engineering team.
              </h2>
              <p className="font-mono text-xs text-ink-secondary">
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="font-semibold text-accent hover:underline"
                >
                  {siteConfig.email}
                </a>
                {" · 1-business-day reply SLA"}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/scope/"
                className="inline-flex items-center gap-1.5 rounded-sm bg-ink px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-ink-hover"
              >
                <span>Scope Your Build</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/brief/"
                className="inline-flex items-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-recessed"
              >
                <span>1-Page Partner Brief</span>
              </Link>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-rule-subtle pt-4 font-mono text-[11px] text-ink-secondary">
            <Link
              href="/legal/?tab=imprint"
              className="hover:text-accent hover:underline"
            >
              Imprint &amp; Legal Terms
            </Link>
            <Link
              href="/legal/?tab=privacy"
              className="hover:text-accent hover:underline"
            >
              Privacy &amp; GDPR Overview
            </Link>
            <Link href="/guides/" className="hover:text-accent hover:underline">
              EUDR &amp; PPWR Guides
            </Link>
          </div>
        </section>
      </article>
    </div>
  );
}
