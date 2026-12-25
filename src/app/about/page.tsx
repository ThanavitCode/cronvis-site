import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  Globe,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DeliveredPortalTour } from "@/components/DeliveredPortalTour";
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
  const linkedinUrl = (siteConfig.socials.linkedin ?? "").trim();

  const aboutJsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: `${siteConfig.domain}${PAGE_PATH}`,
    mainEntity: [
      { "@id": `${siteConfig.domain}/#organization` },
      { "@id": `${siteConfig.domain}/#founder` },
    ],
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
            self-hosted EUDR and PPWR intake portals for direct EU importers,
            brand owners, compliance consultancies, customs brokers, and EPR
            Authorised Representatives. Instead of locking organizations into
            recurring multi-tenant SaaS rent, we deliver clean browser-only
            tools deployed directly on your domain that you own outright.
          </p>
        </header>

        <section
          aria-labelledby="founder-heading"
          className="mt-8 rounded-sm border border-rule bg-sheet p-6"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/founder-thanavit.webp"
              alt="Thanavit Thongsodsaeng, Founder and Software Engineer at Cronvis in Kuopio, Finland"
              width={640}
              height={640}
              decoding="async"
              className="h-24 w-24 shrink-0 rounded-sm border border-rule object-cover sm:h-28 sm:w-28"
            />
            <div className="min-w-0 space-y-2">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
                Founder &amp; Accountable Engineer
              </p>
              <h2
                id="founder-heading"
                className="font-display text-2xl font-medium leading-tight text-ink"
              >
                {siteConfig.founderName}
              </h2>
              <p className="font-mono text-xs text-ink-muted">
                Founder &amp; Software Engineer · Kuopio, {siteConfig.country}
              </p>
              <p className="text-sm leading-relaxed text-ink-secondary">
                Architects and ships Cronvis&apos;s TypeScript and Next.js
                static portal builds, focusing on deterministic RFC 7946
                GIS/GeoJSON geometry validation, browser Web Crypto SHA-256
                audit verification, and zero-upload EU compliance software.
                Direct engineering accountability from initial file review
                through staging handoff.
              </p>
              {linkedinUrl && (
                <p className="pt-1">
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer me"
                    className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-accent underline decoration-rule-strong underline-offset-4 hover:text-accent-hover hover:decoration-accent"
                  >
                    <span>Verify founder on LinkedIn</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </p>
              )}
            </div>
          </div>
        </section>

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
              so your organization keeps full regulatory judgment, client
              relationships, and statutory sign-off authority.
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
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-sm border border-rule-subtle bg-paper/70 p-4">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                Single Module
              </p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-ink">
                €{siteConfig.pricing.portal.toLocaleString("en-IE")}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                Introductory rate (standard{" "}
                {siteConfig.pricing.portalStandardRange}). 5 business days for
                either EUDR Pre-Flight or PPWR Art. 16 Supplier Pack on your
                domain.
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
                Static bundle cap. 7–10 business days covering both EUDR and
                PPWR modules, shapefile/KMZ import, and custom CSV/JSON mappers.
              </p>
            </div>
            <div className="rounded-sm border border-rule-subtle bg-paper/70 p-4">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                Priority 48–72h Fast-Track
              </p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-ink">
                €2,490 / €4,400
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                Expedited queue (+€1,000 Single / +€1,200 Dual rush outside the
                static cap) with same-day kickoff assets &amp; cleared Wise EUR
                transfer.
              </p>
            </div>
            <div className="rounded-sm border border-rule-subtle bg-paper/70 p-4">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-brass">
                24h Emergency Rescue
              </p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-ink">
                €950 / €1,490
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                Non-portal batch formatting: EUDR €950 (≤500 plots) or PPWR
                €1,490 (≤10 SKUs). Credited within 30 days toward Dual (€3,200),
                Fast-Track (€2,490 / €4,400), Standard Single (€2,400–€2,800),
                or Custom (€9,500); capped at €950 toward €1,490 Intro Single
                (€540 min fee).
              </p>
            </div>
            <div className="rounded-sm border border-rule-subtle bg-paper/70 p-4">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                Custom Tier 3
              </p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-ink">
                €{siteConfig.pricing.customApp.toLocaleString("en-IE")}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                3–4 weeks multi-workspace web app deployed strictly on your own
                EU infrastructure with logins, audit logs, and direct
                integrations.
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
                Single 100% upfront Wise EUR bank transfer per signed SOW (excl.
                VAT), pre-IP-transfer 5-business-day cure with 100% refund gate
                for uncured AC-01–AC-05 defects, plus 30-day bug-fix window.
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

        <DeliveredPortalTour
          kicker="&sect; 02 &middot; Inside a Delivered Portal"
          className="mt-10 border-t border-rule pt-10"
        />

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
            <Link href="/trust/" className="hover:text-accent hover:underline">
              Trust &amp; Zero-Egress Hub
            </Link>
            <Link
              href="/sow-preview/"
              className="hover:text-accent hover:underline"
            >
              Redacted SOW Preview
            </Link>
            <Link
              href="/legal/#imprint"
              className="hover:text-accent hover:underline"
            >
              Imprint &amp; Legal Terms
            </Link>
            <Link
              href="/legal/#privacy"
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
