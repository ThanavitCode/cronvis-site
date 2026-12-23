import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, FileCheck2 } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PrintPageButton } from "@/components/PrintPageButton";
import { siteConfig } from "@/config/site";
import { BOFU_DATE_PUBLISHED } from "@/data/bofu-seo";
import { buildArticleJsonLd, buildPageMetadata } from "@/lib/seo";

const PAGE_PATH = "/sow-preview/";
const PAGE_TITLE = "Commercial SOW & Acceptance Checklist (Preview)";
const PAGE_DESCRIPTION =
  "Printable redacted 1-page Statement of Work and staging acceptance checklist covering fixed EUR pricing, cure period, refund clause, IP transfer, and warranty.";

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: PAGE_PATH,
  ogType: "article",
  publishedTime: BOFU_DATE_PUBLISHED,
  modifiedTime: "2026-12-23",
});

const fmt = (n: number) => n.toLocaleString("en-IE");

export default function SowPreviewPage() {
  const { pricing, brandName, legalEntity, postalAddress, country, email, governingJurisdiction, paymentNote, vatNote, domain } =
    siteConfig;
  const cleanDomain = domain.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const baseUrl = domain.replace(/\/$/, "");

  const articleJsonLd = buildArticleJsonLd({
    headline: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: PAGE_PATH,
    image: `${baseUrl}/opengraph-image.png`,
    datePublished: BOFU_DATE_PUBLISHED,
    dateModified: "2026-12-23",
    about: [
      "Statement of Work",
      "Software Acceptance Checklist",
      "B2B Software IP Transfer",
    ],
    type: "TechArticle",
  });

  const acceptanceChecks = [
    {
      id: "AC-01",
      item: "Client Domain & Branding",
      criterion:
        "Portal loads cleanly on agreed HTTPS staging preview in client's brand palette, logo, and approved EN/DE/FR/NL copy (no vendor badge).",
    },
    {
      id: "AC-02",
      item: "Zero-Upload Verification",
      criterion:
        "Browser network inspection confirms 0 B of sample supplier GeoJSON, shapefile, or PPWR BOM payload leaves local browser memory (static default tiers).",
    },
    {
      id: "AC-03",
      item: "Core Module Behavior",
      criterion:
        "Agreed EUDR validation / <=18 MiB export flow and/or PPWR Art. 16 / Annex VIII draft generator passes on agreed anonymized test fixture.",
    },
    {
      id: "AC-04",
      item: "Output & Accessibility Check",
      criterion:
        "Exported CSV/JSON/GeoJSON/print summary matches agreed column mapping; responsive layout passes keyboard navigation and A4 print layout checks.",
    },
    {
      id: "AC-05",
      item: "Repository & Handover Pack",
      criterion:
        "Clean build passes with documented deployment guide; private repository transfer queued upon staging acceptance and cleared invoice.",
    },
  ] as const;

  return (
    <div className="bg-paper text-ink print:bg-white">
      <div className="cv-reading-progress no-print" aria-hidden="true" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: articleJsonLd }}
      />

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 print:max-w-none print:px-0 print:py-0">
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
          <Breadcrumbs
            items={[
              { name: "Home", path: "/" },
              { name: "Legal", path: "/legal/" },
              { name: "SOW Preview", path: PAGE_PATH },
            ]}
          />
          <span className="font-mono text-[11px]">
            Redacted specimen · 1-page A4 print layout
          </span>
        </div>

        <article className="print-sheet rounded-md border border-rule bg-sheet p-6 sm:p-8 print:border-0 print:p-0">
          <header className="flex flex-col gap-4 border-b border-rule pb-5 sm:flex-row sm:items-start sm:justify-between print:flex-row print:pb-3.5">
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-brass">
                <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{brandName} · Redacted Commercial SOW Preview</span>
              </p>
              <h1 className="font-display text-2xl font-normal leading-tight tracking-[-0.015em] text-ink sm:text-3xl print:text-xl">
                Statement of Work &amp; Staging Acceptance Checklist
              </h1>
              <p className="font-mono text-[11px] text-ink-muted">
                Specimen Rev. 2.2 · Updated 23 Dec 2026 · Non-binding preview until countersigned
              </p>
            </div>
            <PrintPageButton label="Print / Save SOW PDF" />
          </header>

          <div className="mt-5 space-y-5 print:mt-3.5 print:space-y-3.5">
            {/* Parties */}
            <section className="dossier-block grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 print:grid-cols-2">
              <div className="rounded-sm border border-rule bg-paper/60 p-3.5 print:p-2.5">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                  Supplier / Engineer
                </p>
                <p className="mt-1 font-semibold text-ink">{legalEntity}</p>
                <p className="mt-0.5 text-ink-secondary">
                  {postalAddress}, {country}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-accent">{email}</p>
              </div>
              <div className="rounded-sm border border-rule bg-paper/60 p-3.5 print:p-2.5">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                  Client (Redacted Specimen)
                </p>
                <p className="mt-1 font-semibold text-ink">
                  Client legal entity (redacted in public preview)
                </p>
                <p className="mt-0.5 text-ink-secondary">
                  Direct EU importer / brand owner or EU compliance intermediary
                  (consultancy, customs broker, EPR AR); address &amp; VAT ID
                  inserted on final order form
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                  Target domain: portal.client-example.eu
                </p>
              </div>
            </section>

            {/* Fixed Tiers */}
            <section className="dossier-block border-t border-rule-subtle pt-4 print:pt-3">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
                01 · Fixed Build Tiers &amp; Optional Multi-Client Rollout (EUR, excl. VAT)
              </h2>
              <div className="mt-2.5 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-3 print:grid-cols-3">
                <div className="rounded-sm border border-rule bg-paper/50 p-3 print:p-2">
                  <p className="font-semibold text-ink">Single-Module Portal</p>
                  <p className="mt-0.5 font-mono text-base font-semibold tabular-nums text-accent">
                    €{fmt(pricing.portal)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-secondary">
                    Intro rate (Std {pricing.portalStandardRange}). EUDR or PPWR. 5 business days.
                  </p>
                </div>
                <div className="rounded-sm border border-accent/50 bg-paper/50 p-3 print:p-2">
                  <p className="font-semibold text-ink">Dual-Module Sovereign</p>
                  <p className="mt-0.5 font-mono text-base font-semibold tabular-nums text-accent">
                    €{fmt(pricing.dualModule)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-secondary">
                    Static bundle cap. Both EUDR + PPWR. 7–10 business days.
                  </p>
                </div>
                <div className="rounded-sm border border-rule bg-paper/50 p-3 print:p-2">
                  <p className="font-semibold text-ink">Custom Multi-Workspace</p>
                  <p className="mt-0.5 font-mono text-base font-semibold tabular-nums text-accent">
                    €{fmt(pricing.customApp)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-secondary">
                    Client EU cloud, auth, DB &amp; audit logs. 3–4 weeks.
                  </p>
                </div>
              </div>
              {/* Optional Priority & Emergency Schedule */}
              <div
                tabIndex={0}
                role="region"
                aria-label="Optional priority fast-track and emergency schedule"
                className="cv-table-scroll mt-3 rounded-sm border border-rule bg-paper/40"
              >
                <table className="min-w-[540px] w-full sm:table-fixed border-collapse text-left text-xs print:table-fixed print:text-[10px]">
                  <caption className="border-b border-rule bg-recessed/50 px-3 py-1.5 text-left font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-ink-secondary print:py-1">
                    Optional Priority Fast-Track &amp; 24h Emergency Schedule (EUR, excl. VAT)
                  </caption>
                  <thead>
                    <tr className="border-b border-rule bg-recessed/70 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-secondary">
                      <th scope="col" className="w-[19%] px-3 py-2 font-semibold print:py-1.5">Option</th>
                      <th scope="col" className="w-[21%] px-3 py-2 font-semibold print:py-1.5">Fee (excl. VAT)</th>
                      <th scope="col" className="w-[17%] px-3 py-2 font-semibold print:py-1.5">Turnaround</th>
                      <th scope="col" className="w-[43%] min-w-[260px] px-3 py-2 font-semibold print:py-1.5">Conditions &amp; Scope</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule-subtle align-top bg-sheet">
                    <tr>
                      <th
                        scope="row"
                        className="px-3 py-2 font-semibold leading-snug text-ink print:py-1.5"
                      >
                        Standard Portals
                      </th>
                      <td className="px-3 py-2 font-mono leading-snug tabular-nums text-ink print:py-1.5">
                        €{fmt(pricing.portal)} · €{fmt(pricing.dualModule)}
                        <br />
                        €{fmt(pricing.customApp)}
                      </td>
                      <td className="px-3 py-2 leading-snug text-ink-secondary print:py-1.5">
                        5 bus. d / 7–10 bus. d
                        <br />
                        3–4 wks
                      </td>
                      <td className="px-3 py-2 leading-snug text-ink-secondary print:py-1.5">
                        Single-Module, Dual-Module static cap, or Custom Multi-Workspace; 100% source ownership &amp; 30-day warranty.
                      </td>
                    </tr>
                    <tr>
                      <th
                        scope="row"
                        className="px-3 py-2 font-semibold leading-snug text-ink print:py-1.5"
                      >
                        Priority 48–72h Fast-Track
                      </th>
                      <td className="px-3 py-2 font-mono leading-snug tabular-nums text-accent print:py-1.5">
                        +€1,000 (€2,490)
                        <br />
                        +€1,200 (€4,400)
                      </td>
                      <td className="px-3 py-2 leading-snug text-ink-secondary print:py-1.5">
                        48–72 hours
                        <br />
                        (static only)
                      </td>
                      <td className="px-3 py-2 leading-snug text-ink-secondary print:py-1.5">
                        Single or Dual static build only (billed outside €{fmt(pricing.dualModule)} cap); subject to same-day kickoff assets &amp; cleared Wise EUR transfer.
                      </td>
                    </tr>
                    <tr>
                      <th
                        scope="row"
                        className="px-3 py-2 font-semibold leading-snug text-ink print:py-1.5"
                      >
                        24h Emergency Batch Rescue
                      </th>
                      <td className="px-3 py-2 font-mono leading-snug tabular-nums text-accent print:py-1.5">
                        €950 EUDR
                        <br />
                        €1,490 PPWR
                      </td>
                      <td className="px-3 py-2 leading-snug text-ink-secondary print:py-1.5">
                        24 hours
                        <br />
                        (no portal)
                      </td>
                      <td className="px-3 py-2 leading-snug text-ink-secondary print:py-1.5">
                        Non-software deliverable (EUDR &lt;=500 plots or PPWR &lt;=10 SKUs); technical formatting only, no legal sign-off. Non-PII anonymized intake required (replace personal names/phones with opaque IDs before emailing). 30-day credit: 100% toward Dual-Module (€3,200), Priority Fast-Track (€2,490 / €4,400), Standard Single (€2,400–€2,800), or Custom (€9,500) SOWs; capped at €950 toward an €1,490 Introductory Single-Module build (€540 minimum branding, configuration &amp; repository-handoff fee).
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p className="mt-2 text-[11px] leading-relaxed text-ink-secondary">
                <strong className="font-semibold text-ink">
                  Usage &amp; Multi-Client Rollout:
                </strong>{" "}
                Direct EU importers and brand owners receive unlimited internal team
                access with €0 per-DDS or per-supplier fees. Compliance consultancies,
                customs brokers, and EPR ARs receive unlimited client submissions on
                their primary domain with{" "}
                <strong className="font-semibold text-ink">€0 per-client royalties</strong>.
                Additional standalone client-branded domain deployments:{" "}
                <strong className="font-semibold text-ink">€750–€950 per extra domain</strong>{" "}
                (cloned from the approved build; separate scope only for bespoke features).
              </p>
            </section>

            {/* Staging-First & Core Terms */}
            <section className="dossier-block border-t border-rule-subtle pt-4 print:pt-3">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
                02 · Core Commercial Protections
              </h2>
              <dl className="mt-2.5 grid grid-cols-1 gap-x-5 gap-y-2.5 text-xs sm:grid-cols-2 print:grid-cols-2">
                <div className="border-l-2 border-accent pl-3">
                  <dt className="font-semibold text-ink">
                    Pre-Invoice Branded Preview &amp; SOW Proof (€0)
                  </dt>
                  <dd className="mt-0.5 leading-relaxed text-ink-secondary">
                    Verify €0 proof before signing any paid invoice: live{" "}
                    <code className="font-mono text-[10.5px] text-ink">?brand=</code>{" "}
                    preview in your palette, public{" "}
                    <Link
                      href="/trust/"
                      className="text-accent underline decoration-rule-strong underline-offset-2 hover:text-accent-hover"
                    >
                      /trust/ zero-egress self-test
                    </Link>
                    , CycloneDX SBOM &amp; offline SHA-256 specimen ZIP, plus an
                    optional 3-minute teardown on 1 anonymized non-PII file.
                    Paid build SOWs bill 100% upfront before the sprint clock
                    starts. {paymentNote}
                  </dd>
                </div>
                <div className="border-l-2 border-accent pl-3">
                  <dt className="font-semibold text-ink">
                    5-Business-Day Cure, Pre-IP Refund &amp; On-Time Clause
                  </dt>
                  <dd className="mt-0.5 leading-relaxed text-ink-secondary">
                    Documented material non-conformances against AC-01 through
                    AC-05 carry a 5-business-day cure period. If a verified
                    material defect remains uncured after 5 business days{" "}
                    <em>prior to private GitHub repository &amp; IP transfer</em>
                    , client may cancel before handover for a{" "}
                    <strong className="font-semibold text-ink">100% refund</strong>.
                    If we miss the agreed staging date after signed SOW, cleared
                    payment, and intake assets, client may cancel prior to
                    staging delivery for a refund of unstarted or undelivered
                    work.
                  </dd>
                </div>
                <div className="border-l-2 border-brass pl-3">
                  <dt className="font-semibold text-ink">
                    14-Day Deemed Acceptance
                  </dt>
                  <dd className="mt-0.5 leading-relaxed text-ink-secondary">
                    Client reviews staging against the 5-item checklist below.
                    Deemed acceptance occurs after 14 calendar days (10 business
                    days) without written notice of material non-conformance.
                  </dd>
                </div>
                <div className="border-l-2 border-brass pl-3">
                  <dt className="font-semibold text-ink">
                    100% IP Transfer &amp; 30-Day Defect Warranty
                  </dt>
                  <dd className="mt-0.5 leading-relaxed text-ink-secondary">
                    Upon full cleared payment and staging acceptance, 100% of
                    custom deliverable IP and private GitHub repository transfer
                    to client (excluding broad commercial resale of the underlying
                    starter framework unless agreed). Includes a 30-calendar-day
                    bug-fix warranty against agreed SOW specs.
                  </dd>
                </div>
              </dl>
              <div className="mt-3 rounded-sm border border-accent/40 bg-paper/70 p-3.5 text-xs leading-relaxed text-ink-secondary print:p-2.5">
                <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-accent">
                  SEPA VoP (EU 2024/886) Pre-Wire Clarity &amp; 5-Step Payment Safety
                </p>
                <p className="mt-1">
                  Every invoice supplies exact Wise legal payee name details and
                  a Wise Account Ownership PDF before wire so your finance desk
                  can confirm an exact Verification of Payee (SEPA VoP) match:
                </p>
                <ol className="mt-1.5 list-decimal space-y-0.5 pl-4 text-[11px] print:text-[10px]">
                  <li>Verify €0 proof first (live preview, teardown &amp; public <Link href="/trust/" className="text-accent underline-offset-2 hover:underline">/trust/</Link> self-test).</li>
                  <li>Inspect CycloneDX SBOM &amp; offline <a href="/trust/cronvis-synthetic-audit-specimen.zip" download className="text-accent underline-offset-2 hover:underline">SHA-256 Specimen ZIP</a>.</li>
                  <li>Countersign fixed-fee SOW locking criteria AC-01 through AC-05.</li>
                  <li>Confirm exact legal payee name via SEPA VoP + Wise Account Ownership PDF before wiring EUR.</li>
                  <li>Verify staging against AC-01 to AC-05 (5-day cure or 100% pre-IP refund) before private GitHub repo transfer.</li>
                </ol>
              </div>
            </section>

            {/* Staging Acceptance Checklist */}
            <section className="dossier-block border-t border-rule-subtle pt-4 print:pt-3">
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
                03 · Staging Acceptance Checklist (Review Window: 14 Calendar Days)
              </h2>
              <div
                tabIndex={0}
                role="region"
                aria-label="Staging acceptance checklist table"
                className="cv-table-scroll mt-2.5 rounded-sm border border-rule bg-paper/40"
              >
                <table className="min-w-[540px] w-full border-collapse text-left text-xs print:text-[10.5px]">
                  <thead>
                    <tr className="border-b border-rule bg-recessed/70 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-secondary">
                      <th scope="col" className="px-3 py-2 font-semibold">ID</th>
                      <th scope="col" className="px-3 py-2 font-semibold">Check</th>
                      <th scope="col" className="px-3 py-2 font-semibold">Acceptance Criterion</th>
                      <th scope="col" className="px-3 py-2 font-semibold text-center">Sign-off</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule-subtle align-top bg-sheet">
                    {acceptanceChecks.map((row) => (
                      <tr key={row.id}>
                        <th
                          scope="row"
                          className="px-3 py-2 font-mono text-[11px] font-semibold text-accent whitespace-nowrap"
                        >
                          {row.id}
                        </th>
                        <td className="px-3 py-2 font-semibold text-ink whitespace-nowrap">
                          {row.item}
                        </td>
                        <td className="px-3 py-2 leading-snug text-ink-secondary">
                          {row.criterion}
                        </td>
                        <td className="px-3 py-2 text-center font-mono text-[10px] text-ink-muted whitespace-nowrap">
                          [ ] Pass / [ ] Note
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Legal Footnotes & Optional Updates */}
            <section className="dossier-block border-t border-rule-subtle pt-4 text-[11px] leading-relaxed text-ink-secondary print:pt-3">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 print:grid-cols-2">
                <p className="flex items-start gap-1.5">
                  <Check
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-semibold text-ink">Optional maintenance:</strong>{" "}
                    €{fmt(pricing.maintenancePerUpdate)}/update pack or €
                    {fmt(pricing.maintenanceHourly)}/hr prepaid blocks. Zero mandatory retainers.
                  </span>
                </p>
                <p className="flex items-start gap-1.5">
                  <Check
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-semibold text-ink">Law &amp; liability:</strong>{" "}
                    Governing jurisdiction: {governingJurisdiction}. Aggregate cap limited to
                    fees paid for the engagement; software engineering only, not legal advice.
                  </span>
                </p>
              </div>
              <p className="mt-2 font-mono text-[10.5px] text-ink-muted">
                {vatNote} Full governing terms published at {cleanDomain}/legal/.
              </p>
            </section>

            {/* Redacted Signatures */}
            <footer className="dossier-block grid grid-cols-1 gap-4 border-t border-rule pt-4 text-xs sm:grid-cols-2 print:grid-cols-2 print:pt-3">
              <div className="rounded-sm border border-dashed border-rule-strong p-3 print:p-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted">
                  For Supplier ({legalEntity})
                </p>
                <p className="mt-4 border-t border-rule pt-1 font-mono text-[10px] text-ink-muted">
                  Authorized signature · Date (signed electronically on final order form)
                </p>
              </div>
              <div className="rounded-sm border border-dashed border-rule-strong p-3 print:p-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted">
                  For Client (Name &amp; Title redacted)
                </p>
                <p className="mt-4 border-t border-rule pt-1 font-mono text-[10px] text-ink-muted">
                  Authorized signature · Date (signed electronically on final order form)
                </p>
              </div>
            </footer>
          </div>
        </article>

        <div className="no-print mt-6 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-rule bg-sheet px-5 py-4">
          <p className="text-xs text-ink-secondary">
            Want your tailored order form pre-filled with scope, timeline, and staging dates?
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/scope/"
              className="inline-flex items-center gap-1.5 rounded-sm bg-ink px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-ink-hover"
            >
              <span>Configure Scope &amp; Request SOW</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/brief/"
              className="inline-flex items-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-recessed"
            >
              <span>1-Page Partner Brief</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
