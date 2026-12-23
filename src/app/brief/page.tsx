import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PrintPageButton } from "@/components/PrintPageButton";

const fmt = (n: number) => n.toLocaleString("en-IE");

export const metadata: Metadata = buildPageMetadata({
  title: "Executive Partner Brief (1-Page Overview)",
  description:
    "Forwardable 1-page commercial brief covering self-hosted EUDR and PPWR portals, fixed Wise EUR pricing, zero-upload privacy, and buyer safeguards.",
  path: "/brief/",
});

export default function ExecutiveBriefPage() {
  const { pricing, brandName, domain } = siteConfig;
  const cleanDomain = domain.replace(/^https?:\/\//, "").replace(/\/$/, "");

  const tiers = [
    {
      name: "Single-Module Portal",
      price: `€${fmt(pricing.portal)}`,
      note: `Introductory rate (Std ${pricing.portalStandardRange}) · 5 business days`,
      detail:
        "1 complete module (EUDR Pre-Flight & Splitter OR PPWR Art. 16 Supplier Pack) deployed on your domain with zero server upload.",
    },
    {
      name: "Dual-Module Sovereign Portal",
      price: `€${fmt(pricing.dualModule)}`,
      note: "Static bundle cap · 7–10 business days",
      detail:
        "Both EUDR + PPWR modules, shapefile (.shp.zip) & KMZ import, custom downstream CSV/JSON mappers, and optional EN/DE/FR/NL UI. Optional +€900 direct TRACES NT Acceptance bridge (billed outside static cap; client EU server).",
    },
    {
      name: "Custom Multi-Workspace EU Web App",
      price: `€${fmt(pricing.customApp)}`,
      note: "3–4 weeks · Client EU cloud",
      detail:
        "Bespoke multi-tenant portal on your EU infrastructure with team accounts, database, 5-year audit logs, and custom ERP/TRACES integrations.",
    },
  ] as const;

  const referenceLinks = [
    { label: "Live EUDR Workbench", href: "/demos/eudr-preflight/" },
    { label: "Live PPWR Workbench", href: "/demos/ppwr-pack/" },
    { label: "Trust & DPO Verification", href: "/trust/" },
    { label: "Sample SOW & Acceptance", href: "/sow-preview/" },
    { label: "Privacy & GDPR", href: "/legal/#privacy" },
    { label: "Scope Estimator", href: "/scope/" },
    { label: "Imprint & Legal Terms", href: "/legal/#imprint" },
  ] as const;

  return (
    <div className="bg-paper print:bg-white">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 print:max-w-none print:px-0 print:py-0">
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
          <Breadcrumbs
            items={[
              { name: "Home", path: "/" },
              { name: "Executive Brief", path: "/brief/" },
            ]}
          />
          <span className="font-mono text-[11px]">
            Forwardable partner &amp; CFO summary · 1-page A4 print layout
          </span>
        </div>

        <article className="print-sheet rounded-md border border-rule bg-sheet p-6 sm:p-8 print:border-0 print:p-0">
          {/* Document Header */}
          <header className="flex flex-col gap-4 border-b border-rule pb-5 sm:flex-row sm:items-start sm:justify-between print:flex-row print:pb-3.5">
            <div className="space-y-1.5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-brass">
                {brandName} · 1-Page Executive Brief
              </p>
              <h1 className="font-display text-2xl font-normal leading-tight tracking-[-0.015em] text-ink sm:text-3xl print:text-2xl">
                Self-Hosted EUDR &amp; PPWR Client Portals
              </h1>
              <p className="font-mono text-[11px] text-ink-muted">
                Built for direct EU importers, brand owners, compliance
                consultancies, customs brokers, and EPR Authorised
                Representatives · Effective 23 Dec 2026
              </p>
            </div>
            <PrintPageButton label="Print / Save A4 PDF" />
          </header>

          <div className="mt-6 space-y-6 print:mt-4 print:space-y-4">
            {/* Section 1: What We Build */}
            <section className="dossier-block space-y-2.5">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
                01 · What We Build
              </h2>
              <p className="text-sm leading-relaxed text-ink-secondary print:text-xs">
                We build custom, browser-only pre-flight portals deployed
                directly on your organization&apos;s own domain (for example,{" "}
                <span className="font-mono text-[0.92em] text-ink">
                  portal.yourfirm.eu
                </span>
                ) so your team and clients can validate EUDR farm geolocations
                and assemble PPWR Art. 16 / Annex VIII packaging packs without
                uploading sensitive supplier files to third-party SaaS vendors.
              </p>
              <div className="grid grid-cols-1 gap-2 pt-1 text-xs text-ink-secondary sm:grid-cols-2 print:grid-cols-2">
                <p className="flex items-start gap-2">
                  <Check
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-semibold text-ink">
                      5–10 business-day delivery:
                    </strong>{" "}
                    100% source ownership handed over to your organization with
                    zero per-seat recurring rent.
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <Check
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-semibold text-ink">
                      Multilingual EU client UI:
                    </strong>{" "}
                    optional{" "}
                    <span className="font-mono text-[0.92em] text-ink">
                      EN / DE / FR / NL
                    </span>{" "}
                    client-facing labels from client-reviewed copy.
                  </span>
                </p>
              </div>
            </section>

            {/* Section 2: Fixed Pricing vs SaaS Economics */}
            <section className="dossier-block space-y-3 border-t border-rule-subtle pt-5 print:pt-3.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
                  02 · Fixed Pricing vs. SaaS Economics (EUR, excl. VAT)
                </h2>
                <span className="font-mono text-[11px] text-ink-muted">
                  vs. typical €2,388–€7,188/yr SaaS subscriptions
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 print:grid-cols-3">
                {tiers.map((tier) => (
                  <div
                    key={tier.name}
                    className="rounded-sm border border-rule bg-paper/70 p-3.5 print:p-2.5"
                  >
                    <p className="text-xs font-semibold text-ink">
                      {tier.name}
                    </p>
                    <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-accent print:text-base">
                      {tier.price}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] leading-snug text-ink-muted">
                      {tier.note}
                    </p>
                    <p className="mt-2 text-[11px] leading-relaxed text-ink-secondary">
                      {tier.detail}
                    </p>
                  </div>
                ))}
              </div>

              <p className="rounded-sm border border-status-pass-border bg-status-pass-bg/60 px-3.5 py-2 text-xs leading-relaxed text-ink">
                <strong className="font-semibold text-status-pass">
                  Zero-Risk Entry (€0):
                </strong>{" "}
                Start with a Free 3-Min File Teardown (no call required) or
                15-Min Review on 1 anonymized supplier GeoJSON, shapefile, or
                PPWR SKU spec.{" "}
                <strong className="font-semibold text-ink">
                  Consultancy Multi-Client Rollout:
                </strong>{" "}
                €0 ongoing royalties; deploy additional standalone client
                domains at €750–€950 per extra domain.
              </p>
              <p className="font-mono text-[10.5px] leading-relaxed text-ink-secondary print:text-[9.5px]">
                <strong className="font-semibold text-ink">
                  Urgent Deadlines:
                </strong>{" "}
                Priority 48–72h Fast-Track{" "}
                <span className="tabular-nums text-accent">€2,490</span> Single
                / <span className="tabular-nums text-accent">€4,400</span> Dual
                (same-day assets &amp; cleared Wise transfer) · 24h Emergency
                Batch Rescue{" "}
                <span className="tabular-nums text-accent">€950</span> EUDR (up
                to 500 plots) /{" "}
                <span className="tabular-nums text-accent">€1,490</span> PPWR
                (up to 10 SKUs). 30-day credit: 100% toward Dual-Module
                (€{fmt(pricing.dualModule)}), Fast-Track (€2,490 / €4,400),
                Standard Single ({pricing.portalStandardRange}), or Custom
                (€{fmt(pricing.customApp)}) SOWs; capped at €950 toward €
                {fmt(pricing.portal)} Introductory Single-Module (€540 minimum
                branding, configuration &amp; repository-handoff fee).
              </p>
            </section>

            {/* Section 3: Privacy & Legal Boundary */}
            <section className="dossier-block space-y-2.5 border-t border-rule-subtle pt-5 print:pt-3.5">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
                03 · Privacy &amp; Legal Boundary
              </h2>
              <div className="grid grid-cols-1 gap-3 text-xs leading-relaxed text-ink-secondary sm:grid-cols-2 print:grid-cols-2">
                <div className="rounded-sm border border-rule bg-paper/50 p-3.5 print:p-2.5">
                  <p className="flex items-center gap-1.5 font-semibold text-ink">
                    <ShieldCheck
                      className="h-3.5 w-3.5 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span>0 B Uploaded · No Vendor DPA Needed</span>
                  </p>
                  <p className="mt-1.5">
                    On default browser-only portals, farmer coordinates and
                    packaging BOMs never leave the user&apos;s computer: no
                    vendor sub-processors, no external map-tile calls leaking
                    GPS plots, and private on-device map previews throughout.
                    Detailed architecture specs, 25-Q DPO sheet, CycloneDX
                    SBOM, and offline{" "}
                    <a
                      href="/trust/cronvis-synthetic-audit-specimen.zip"
                      download
                      className="text-accent underline decoration-rule-strong underline-offset-2 hover:text-accent-hover"
                    >
                      SHA-256 Specimen ZIP
                    </a>{" "}
                    are openly published at{" "}
                    <Link
                      href="/trust/"
                      className="text-accent underline decoration-rule-strong underline-offset-2 hover:text-accent-hover"
                    >
                      cronvis.com/trust/
                    </Link>{" "}
                    (no NDA required).
                  </p>
                </div>
                <div className="rounded-sm border border-rule bg-paper/50 p-3.5 print:p-2.5">
                  <p className="font-semibold text-ink">
                    Software Engineering Only · Your Team Keeps Authority
                  </p>
                  <p className="mt-1.5">
                    {brandName} builds and hands over custom software tooling
                    only. We never act as a law firm, compliance auditor, EUDR
                    operator, or PPWR Art. 17/45 Authorised Representative. Your
                    firm retains all client trust, regulatory judgment, and
                    official filings.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 4: Buyer Safeguards & Day 6–365 Ownership Plan */}
            <section className="dossier-block space-y-2.5 border-t border-rule-subtle pt-5 print:pt-3.5">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
                04 · Buyer Safeguards &amp; Day 6–365 Ownership Plan
              </h2>
              <dl className="grid grid-cols-1 gap-x-5 gap-y-2.5 text-xs sm:grid-cols-2 print:grid-cols-2">
                <div className="border-l-2 border-accent pl-3">
                  <dt className="font-semibold text-ink">
                    Staging Approval, 5-Day Cure &amp; Refund Safeguard
                  </dt>
                  <dd className="mt-0.5 leading-relaxed text-ink-secondary">
                    Verify your live staging portal before ownership transfer
                    (14-calendar-day deemed acceptance; 5-business-day defect
                    cure). Uncured verified AC-01 to AC-05 defects prior to
                    GitHub IP transfer qualify for a 100% refund; missed staging
                    dates prior to delivery also qualify for a refund.
                  </dd>
                </div>
                <div className="border-l-2 border-accent pl-3">
                  <dt className="font-semibold text-ink">
                    Single EUR Invoice via Wise (SEPA VoP Ready)
                  </dt>
                  <dd className="mt-0.5 leading-relaxed text-ink-secondary">
                    One 100% upfront EUR B2B invoice via Wise EUR bank transfer
                    only, paired with exact legal payee verification under SEPA
                    VoP (EU 2024/886) and a Wise Account Ownership PDF before
                    wire.
                  </dd>
                </div>
                <div className="border-l-2 border-brass pl-3">
                  <dt className="font-semibold text-ink">
                    30-Day Warranty &amp; Optional 2027–2030 Update Packs
                  </dt>
                  <dd className="mt-0.5 leading-relaxed text-ink-secondary">
                    Every full build includes a 30-calendar-day bug-fix
                    warranty. For future statutory waves, book fixed €
                    {fmt(pricing.maintenancePerUpdate)}/update packs or €
                    {fmt(pricing.maintenanceHourly)}/hr blocks, or maintain the
                    owned codebase with any web developer.
                  </dd>
                </div>
                <div className="border-l-2 border-brass pl-3">
                  <dt className="font-semibold text-ink">
                    1-Business-Day Reply SLA (Finland &amp; Thailand Team)
                  </dt>
                  <dd className="mt-0.5 leading-relaxed text-ink-secondary">
                    Direct response from the Cronvis engineering team within 1
                    business day across EU/UK and Asia-Pacific hours (Finland
                    EET/EEST &amp; Thailand ICT, UTC+7).
                  </dd>
                </div>
              </dl>
              <div className="rounded-sm border border-accent/40 bg-paper/70 px-3.5 py-2.5 text-[11px] leading-relaxed text-ink-secondary print:py-2 print:text-[9.5px]">
                <strong className="font-semibold text-ink">
                  5-Step Payment-Safety Flow (SEPA VoP EU 2024/886):
                </strong>{" "}
                1. Test €0 live preview &amp;{" "}
                <Link href="/trust/" className="text-accent underline-offset-2 hover:underline">/trust/</Link>{" "}
                zero-egress self-test &rarr; 2. Download CycloneDX SBOM &amp;{" "}
                <a href="/trust/cronvis-synthetic-audit-specimen.zip" download className="text-accent underline-offset-2 hover:underline">SHA-256 Specimen ZIP</a>{" "}
                &rarr; 3. Countersign SOW (AC-01 to AC-05) &rarr; 4. Confirm exact Wise legal payee name via SEPA VoP + Account Ownership PDF &rarr; 5. Approve staging (or 100% refund on uncured defects) before private GitHub repo transfer.
              </div>
            </section>

            {/* Bottom Reference & Verification Strip */}
            <footer className="dossier-block border-t border-rule pt-4 print:pt-3">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                Inspect Online Before Speaking
              </p>

              {/* Interactive screen buttons */}
              <div className="no-print mt-3 flex flex-wrap items-center gap-2.5">
                {referenceLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="inline-flex items-center gap-1.5 rounded-sm border border-rule bg-paper px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-rule-strong hover:bg-recessed hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 motion-reduce:transition-none"
                  >
                    <span>{item.label}</span>
                    <ArrowRight
                      className="h-3 w-3 text-ink-muted"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>

              {/* Print-readable URL directory */}
              <ul className="mt-3 grid grid-cols-1 gap-x-4 gap-y-1 font-mono text-[10px] text-ink-secondary sm:grid-cols-2 print:mt-2 print:grid-cols-2">
                {referenceLinks.map((item) => (
                  <li key={`print-${item.href}`}>
                    <span className="font-semibold text-ink">
                      {item.label}:
                    </span>{" "}
                    {cleanDomain}
                    {item.href}
                  </li>
                ))}
              </ul>
            </footer>
          </div>
        </article>
      </div>
    </div>
  );
}
