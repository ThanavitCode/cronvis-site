import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Layers, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { siteConfig } from "@/config/site";
import { buildArticleJsonLd, buildPageMetadata } from "@/lib/seo";

const PAGE_PATH = "/guides/self-hosted-vs-saas-eudr-ppwr/";
const PAGE_TITLE = "Self-Hosted vs. SaaS EUDR & PPWR Portals";
const PAGE_DESCRIPTION =
  "Compare 5-year TCO, GDPR Art. 28 DPA avoidance, EU trade secrets protection, zero supplier login walls, and code ownership for compliance portals.";
const OG_IMAGE = "/images/self-hosted-vs-saas-architecture.png";
const DATE_PUBLISHED = "2026-12-19";
const DATE_MODIFIED = "2026-12-19";

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: PAGE_PATH,
  ogImage: OG_IMAGE,
  ogImageAlt:
    "Architecture comparison diagram showing a self-hosted browser-only EUDR and PPWR portal with 0 B vendor upload versus a multi-tenant SaaS subscription",
  ogType: "article",
  publishedTime: DATE_PUBLISHED,
  modifiedTime: DATE_MODIFIED,
});

const TCO_ROWS = [
  {
    option: "Cronvis Single-Module Portal (introductory)",
    pricingModel: "€1,490 once (excl. VAT)",
    year1: "€1,490",
    year3: "€1,490–€2,470",
    year5: "€1,490–€3,940",
    notes: "Optional €490 schema update packs only when requested; static hosting €0–€5/mo.",
  },
  {
    option: "Cronvis Dual-Module Portal (EUDR + PPWR)",
    pricingModel: "€3,200 once (excl. VAT)",
    year1: "€3,200",
    year3: "€3,200–€4,180",
    year5: "€3,200–€5,650",
    notes: "Full source handover, both modules, no per-seat or supplier caps.",
  },
  {
    option: "Illustrative Compliance SaaS (Entry)",
    pricingModel: "€199/mo per workspace*",
    year1: "€2,388",
    year3: "€7,164",
    year5: "€11,940",
    notes: "Illustrative market benchmark before seat overages or annual price uplifts.",
  },
  {
    option: "Illustrative Compliance SaaS (Mid-tier)",
    pricingModel: "€349/mo per workspace*",
    year1: "€4,188",
    year3: "€12,564",
    year5: "€20,940",
    notes: "Illustrative market benchmark matching typical multi-client consultancy usage.",
  },
  {
    option: "Illustrative Compliance SaaS (Enterprise)",
    pricingModel: "€599/mo per workspace*",
    year1: "€7,188",
    year3: "€21,564",
    year5: "€35,940+",
    notes: "Illustrative market benchmark; excludes onboarding fees and paid API tiers.",
  },
] as const;

export default function SelfHostedVsSaasGuidePage() {
  const articleJsonLd = buildArticleJsonLd({
    headline: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: PAGE_PATH,
    image: `${siteConfig.domain}${OG_IMAGE}`,
    datePublished: DATE_PUBLISHED,
    dateModified: DATE_MODIFIED,
    about: [
      "Self-Hosted EUDR Software",
      "GDPR Article 28",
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
            { name: "Self-Hosted vs. SaaS", path: PAGE_PATH },
          ]}
        />

        <header className="mt-6 border-b border-rule pb-8">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Buyer Decision Guide · TCO &amp; Governance · Dec 2026</span>
          </p>
          <h1 className="mt-3 font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            Self-Hosted vs. SaaS EUDR &amp; PPWR Portals: 5-Year Decision Guide
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-secondary">
            Direct EU importers, brand owners, compliance consultancies, customs
            brokers, and EPR Authorised Representatives face a clear
            architectural choice before collecting supplier GeoJSON boundaries
            and packaging BOMs at scale: rent a multi-tenant SaaS subscription
            every month, or own a zero-upload browser portal deployed on your
            organization&apos;s own domain. Here is how the five-year economics,
            GDPR obligations, and supplier friction compare.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] text-ink-muted">
            <span>Reading time: ~6 min</span>
            <span>Retention horizon: 60 mo (5 yr)</span>
            <span>Engineering comparison, not legal advice</span>
          </div>
        </header>

        <figure className="mt-8 overflow-hidden rounded-sm border border-rule bg-sheet">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={OG_IMAGE}
            alt="Architecture comparison diagram showing a self-hosted browser-only EUDR and PPWR portal with 0 B vendor upload versus a multi-tenant SaaS subscription"
            width={1200}
            height={630}
            fetchPriority="high"
            decoding="async"
            className="h-auto w-full object-cover"
          />
          <figcaption className="border-t border-rule-subtle bg-paper/70 px-4 py-2.5 font-mono text-[11px] text-ink-muted">
            Data-flow boundary comparison: on a self-hosted static portal, file
            parsing, geometry validation, and draft generation execute in local
            browser memory (0 B uploaded to Cronvis or any third-party vendor).
          </figcaption>
        </figure>

        <section id="five-year-tco" className="mt-10 scroll-mt-20">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
            &sect; 01 &middot; Five-Year Total Cost of Ownership
          </p>
          <h2 className="mt-2 font-display text-2xl font-medium tracking-tight text-ink">
            Why a 60-month horizon matches EU statutory retention
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            Both EUDR Article 12 and PPWR Article 15 (for single-use packaging)
            mandate 5-year record retention. Comparing a one-time build against
            only the first month of SaaS hides the compounding effect across a
            single statutory audit cycle.
          </p>

          <div
            tabIndex={0}
            role="region"
            aria-label="Five-year total cost of ownership comparison"
            className="cv-table-scroll mt-5 rounded-sm border border-rule bg-sheet"
          >
            <table className="min-w-[660px] w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-rule bg-recessed/70 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-secondary">
                  <th scope="col" className="px-4 py-3 font-semibold">Deployment Option</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Fee Structure</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Year 1</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Year 3</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Year 5 (60 mo)</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Operational Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule-subtle align-top tabular-nums">
                {TCO_ROWS.map((row) => (
                  <tr key={row.option} className="hover:bg-paper/60">
                    <th scope="row" className="px-4 py-3.5 text-left font-semibold text-ink">
                      {row.option}
                    </th>
                    <td className="px-4 py-3.5 font-mono text-[11px] text-accent">
                      {row.pricingModel}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-ink-secondary">
                      {row.year1}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-ink-secondary">
                      {row.year3}
                    </td>
                    <td className="px-4 py-3.5 font-mono font-semibold text-ink">
                      {row.year5}
                    </td>
                    <td className="px-4 py-3.5 leading-relaxed text-ink-secondary">
                      {row.notes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2.5 text-[11px] leading-relaxed text-ink-muted">
            *SaaS figures (€199 to €599/month) are illustrative market
            benchmarks shown for comparison only and do not represent quotes from
            any specific vendor. Cronvis ranges reflect 0 to 5 optional €490
            schema update packs over 5 years.
          </p>

          <div className="mt-4 rounded-sm border border-rule bg-sheet p-4 text-xs leading-relaxed text-ink-secondary">
            <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-brass">
              Standard Tiers, Priority Fast-Track &amp; 24h Emergency Rescue
            </p>
            <p className="mt-1.5">
              Standard one-time builds:{" "}
              <strong className="font-semibold text-ink tabular-nums">
                €1,490
              </strong>{" "}
              Single-Module,{" "}
              <strong className="font-semibold text-ink tabular-nums">
                €3,200
              </strong>{" "}
              Dual EUDR + PPWR, or{" "}
              <strong className="font-semibold text-ink tabular-nums">
                €9,500
              </strong>{" "}
              Custom Multi-Workspace (excl. VAT). Need urgent delivery?{" "}
              <Link
                href="/scope/?tier=portal&rush=express"
                className="font-semibold text-accent underline decoration-rule-strong underline-offset-2 hover:decoration-accent"
              >
                Priority 48–72h Fast-Track
              </Link>{" "}
              is{" "}
              <span className="font-mono tabular-nums text-ink">€2,490</span>{" "}
              Single /{" "}
              <span className="font-mono tabular-nums text-ink">€4,400</span>{" "}
              Dual (same-day assets &amp; cleared Wise EUR transfer). For an
              immediate filing crunch, our{" "}
              <Link
                href="/#book"
                className="font-semibold text-accent underline decoration-rule-strong underline-offset-2 hover:decoration-accent"
              >
                24h Emergency Batch Rescue
              </Link>{" "}
              formats 1 batch at{" "}
              <span className="font-mono tabular-nums text-ink">€950</span> EUDR
              (up to 500 plots) or{" "}
              <span className="font-mono tabular-nums text-ink">€1,490</span>{" "}
              PPWR (up to 10 SKUs). Within 30 calendar days, 100% credits
              toward Dual-Module (€3,200), Priority Fast-Track (€2,490 /
              €4,400), Standard Single (€2,400–€2,800), or Custom (€9,500)
              builds; toward an €1,490 Introductory Single-Module build, credit
              caps at €950 (preserving a €540 minimum branding, configuration
              &amp; repository-handoff fee).
            </p>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-label="Self-hosted browser portal versus multi-tenant SaaS governance matrix"
            className="cv-table-scroll mt-6 rounded-sm border border-rule bg-sheet"
          >
            <table className="min-w-[600px] w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-rule bg-recessed/70 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-secondary">
                  <th scope="col" className="px-4 py-3 font-semibold">Governance Criterion</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Self-Hosted Browser Portal</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Multi-Tenant SaaS Platform</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule-subtle align-top">
                <tr className="hover:bg-paper/60">
                  <th scope="row" className="px-4 py-3 text-left font-semibold text-ink">Source code &amp; IP ownership</th>
                  <td className="px-4 py-3 text-ink-secondary">100% handed over to your organization; any developer can inspect or maintain the codebase.</td>
                  <td className="px-4 py-3 text-ink-secondary">Vendor-owned proprietary software; access ends the day subscription billing stops.</td>
                </tr>
                <tr className="hover:bg-paper/60">
                  <th scope="row" className="px-4 py-3 text-left font-semibold text-ink">File residency during intake</th>
                  <td className="px-4 py-3 text-ink-secondary">0 B uploaded to vendor servers; GeoJSON and BOM parsing stays inside local browser RAM.</td>
                  <td className="px-4 py-3 text-ink-secondary">Uploaded to vendor-controlled cloud storage and regional sub-processors.</td>
                </tr>
                <tr className="hover:bg-paper/60">
                  <th scope="row" className="px-4 py-3 text-left font-semibold text-ink">GDPR Art. 28 DPA overhead</th>
                  <td className="px-4 py-3 text-ink-secondary">No vendor processor relationship on static default builds; faster DPO approval.</td>
                  <td className="px-4 py-3 text-ink-secondary">Requires DPA review, sub-processor tracking, and periodic security questionnaires.</td>
                </tr>
                <tr className="hover:bg-paper/60">
                  <th scope="row" className="px-4 py-3 text-left font-semibold text-ink">Supplier onboarding friction</th>
                  <td className="px-4 py-3 text-ink-secondary">Zero login walls; open link under your own domain, validate locally, return clean pack.</td>
                  <td className="px-4 py-3 text-ink-secondary">Typically requires supplier account creation, passwords, and seat invitations.</td>
                </tr>
                <tr className="hover:bg-paper/60">
                  <th scope="row" className="px-4 py-3 text-left font-semibold text-ink">White-label client trust</th>
                  <td className="px-4 py-3 text-ink-secondary">Hosted on portal.yourfirm.eu with your branding only; zero competitor cross-selling.</td>
                  <td className="px-4 py-3 text-ink-secondary">Shared vendor domain or visible platform footer exposing the underlying tool.</td>
                </tr>
                <tr className="hover:bg-paper/60">
                  <th scope="row" className="px-4 py-3 text-left font-semibold text-ink">Regulatory schema updates</th>
                  <td className="px-4 py-3 text-ink-secondary">Optional flat €490 update packs on demand, or self-maintain in Git when rules shift.</td>
                  <td className="px-4 py-3 text-ink-secondary">Bundled into ongoing monthly rent whether or not you need major updates that year.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section id="gdpr-nis2" className="cv-deferred-section mt-12 scroll-mt-20 space-y-4">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
            &sect; 02 &middot; Privacy &amp; Security Review
          </p>
          <h2 className="font-display text-2xl font-medium tracking-tight text-ink">
            GDPR Article 28 DPA avoidance and lighter NIS2 vendor reviews
          </h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Every third-party cloud platform that receives supplier contact
            names, farm GPS coordinates, or shipment quantities acts as a data
            processor under GDPR Article 28. Legal and procurement teams then
            spend weeks negotiating Data Processing Agreements, Transfer Impact
            Assessments, sub-processor lists, and NIS2 supply-chain security
            questionnaires before a single file can be tested.
          </p>
          <p className="text-sm leading-relaxed text-ink-secondary">
            On a default Cronvis static portal hosted on your organization&apos;s
            own domain, processing happens strictly in browser memory with{" "}
            <strong className="font-semibold text-ink">
              0 B uploaded to vendor servers
            </strong>
            . There are no external map-tile calls leaking smallholder GPS
            coordinates, no third-party analytics tracking client file names,
            and no Cronvis sub-processor relationship to clear through DPO
            review.
          </p>
        </section>

        <section id="trade-secrets" className="cv-deferred-section mt-12 scroll-mt-20 space-y-4">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
            &sect; 03 &middot; Commercial Confidentiality
          </p>
          <h2 className="font-display text-2xl font-medium tracking-tight text-ink">
            EU Trade Secrets Directive 2016/943 and zero supplier login walls
          </h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Upstream supplier lists, origin cooperatives, packaging bills of
            materials, and PFAS lab reports are core commercial assets protected
            under the EU Trade Secrets Directive (Directive (EU) 2016/943). Many
            family-owned mills, importers, and tier-2 suppliers hesitate to
            create accounts on a shared multi-tenant compliance network where
            competitors and buyers converge.
          </p>
          <p className="text-sm leading-relaxed text-ink-secondary">
            A white-label portal under your own domain removes both barriers at
            once: suppliers open a clean link with zero login walls, validate or
            assemble their draft pack locally, and send only the verified file
            back through the channel your organization already trusts (encrypted
            email, SFTP, or your existing client DMS).
          </p>
        </section>

        <section id="interoperability" className="cv-deferred-section mt-12 scroll-mt-20 space-y-4">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
            &sect; 04 &middot; Honest Fit &amp; Interoperability
          </p>
          <h2 className="font-display text-2xl font-medium tracking-tight text-ink">
            Interoperability with TRACES NT, enterprise platforms, and ERPs
          </h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            A self-hosted pre-flight portal does not lock you out of downstream
            systems. Clean GeoJSON, CSV, JSON, and unsigned Annex VIII PDF
            outputs plug straight into the European Commission&apos;s TRACES NT
            portal, internal ERP staging folders, or client-chosen enterprise
            platforms such as LiveEO TradeAware, Kolum, osapiens, or
            IntegrityNext (named strictly as interoperability examples; Cronvis
            has no affiliation, partnership, or endorsement with any of those
            vendors).
          </p>
          <div className="rounded-sm border border-rule border-l-2 border-l-accent bg-sheet p-4 text-xs leading-relaxed text-ink-secondary">
            <p className="font-semibold text-ink">When to rent SaaS instead</p>
            <p className="mt-1">
              We recommend renting a full SaaS platform if your organization
              needs automated email chasing campaigns across hundreds of non-EU
              suppliers, continuous satellite deforestation monitoring, or a
              hosted multi-entity database without managing any internal domain
              or static hosting. Our portals shine as the owned, branded intake
              and pre-flight layer right in front of those downstream filings.
            </p>
          </div>
          <p className="text-xs leading-relaxed text-ink-muted">
            Note: Software ownership does not constitute legal advice. All
            outputs remain draft preparation packs until reviewed by qualified
            compliance staff or counsel.
          </p>
        </section>

        <section className="cv-deferred-section mt-12 rounded-sm border border-rule bg-sheet p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Full Code Ownership · Wise EUR Once</span>
              </p>
              <h2 className="font-display text-xl font-medium text-ink">
                Model your own break-even month or review the 1-page brief.
              </h2>
              <p className="text-xs leading-relaxed text-ink-secondary">
                Compare interactive 12 to 60 month scenarios or forward a clean
                A4 partner overview internally.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/#compare"
                className="inline-flex items-center gap-1.5 rounded-sm bg-ink px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-ink-hover"
              >
                <span>Open TCO Calculator</span>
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
              href="/demos/eudr-preflight/"
              className="hover:text-accent hover:underline"
            >
              EUDR Demo
            </Link>
            <Link
              href="/demos/ppwr-pack/"
              className="hover:text-accent hover:underline"
            >
              PPWR Demo
            </Link>
            <Link href="/scope/" className="hover:text-accent hover:underline">
              Scope Estimator &rarr;
            </Link>
            <Link href="/guides/" className="hover:text-accent hover:underline">
              All Guides
            </Link>
          </div>
        </section>
      </article>
    </div>
  );
}
