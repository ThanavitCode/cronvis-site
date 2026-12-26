import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  FileSpreadsheet,
  Globe,
  KeyRound,
  Mail,
  MapPin,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { hasPlaceholderEmail, siteConfig } from "@/config/site";
import { CalendarBookingWidget } from "@/components/CalendarBookingWidget";
import { FaqAccordion, type FaqItem } from "@/components/FaqAccordion";
import { HeroMicroPreview } from "@/components/HeroMicroPreview";
import { ProofAndWalkthrough } from "@/components/ProofAndWalkthrough";
import { RegulatorySourcesDrawer } from "@/components/RegulatorySourcesDrawer";
import { TcoCalculator } from "@/components/TcoCalculator";

const fmt = (n: number) => n.toLocaleString("en-IE");

const { pricing } = siteConfig;

const FAQS: FaqItem[] = [
  {
    question:
      "Why won’t your EUDR tool auto-pad 4-decimal GPS pins or convert >4 ha Points into polygons?",
    answer:
      "Because zero-padding 4-decimal coordinates (≈11.1 m) to 6 decimals (≈0.11 m) or fabricating a polygon around a >4 ha Point corrupts measured precision and audit traceability, producing unreliable TRACES NT inputs. This software provides deterministic technical validation only, not legal advice: our tool flags those records as BLOCKED and generates a supplier rejection CSV and plain-language fix-request email, while strictly preserving already-measured trailing zeros from raw text.",
  },
  {
    question:
      "Does the PPWR Art. 16 demo bundle Green Dot / DigiDot SVGs or issue compliance verdicts?",
    answer:
      "No. The Green Dot and DigiDot are registered EU trademarks requiring an active national Producer Responsibility Organization (PRO) license. Displaying an EPR symbol is optional EU-wide, and from 12 Feb 2027 PPWR Art. 12(9) bars standalone printed EPR-scheme symbols on new packaging unless provided via a QR code or other open digital carrier. Our tool flags Art. 12(9) artwork checks in plain text and exports structured JSON, flat CSV, and print-ready unsigned PDFs stamped “DRAFT INPUT PACK: NOT A COMPLIANCE VERDICT”.",
  },
  {
    question: "Can you connect the portal directly to TRACES NT?",
    answer: `Yes, as an optional +€900 add-on to any portal or Dual-Module build (outside the €${fmt(pricing.dualModule)} static cap, or included in the €${fmt(pricing.customApp)} multi-workspace scope) using your organization’s own EU EORI and Acceptance credentials. Because direct TRACES NT submission requires a private EU server rather than browser-only static hosting, we confirm exact interface requirements during scoping before starting. You can inspect our zero-egress architecture, CycloneDX SBOM, and 25-question DPO specification publicly at /trust/.`,
  },
  {
    question:
      "What happens when TRACES schemas or PPWR delegated acts update after launch?",
    answer: `Because your firm receives the complete, standard source code, any internal IT team or external web developer can update validation rules at any time. Alternatively, book us on demand at €${fmt(pricing.maintenancePerUpdate)}/update (100% upfront) or €${fmt(pricing.maintenanceHourly)}/hr (prepaid 5h or 10h blocks, or 100% upfront for 1–4h spot work) with no mandatory retainer.`,
  },
  {
    question: "Do you hold ISO 27001 or SOC 2 certifications?",
    answer: `No. Cronvis does not hold ISO 27001 or SOC 2 certifications because we deliver self-hosted, client-side static portals rather than operating a multi-tenant cloud SaaS. On static builds, zero supplier files, coordinates, or packaging BOMs ever reach our servers, enforced directly by browser security controls. On the €${fmt(pricing.customApp)} EU-database multi-workspace tier, the application deploys strictly inside your organization’s own EU infrastructure under your existing certifications and governance. Inspect our public Zero-Egress Verification Hub (/trust/), downloadable CycloneDX SBOM, offline SHA-256 Specimen ZIP, and full 25-question DPO specification without signing an NDA.`,
  },
  {
    question:
      "Why 100% upfront, and how are we protected before ownership handoff?",
    answer: `Three concrete safeguards back every build, billed via a single Wise EUR bank transfer per signed SOW from our Finland-based engineering studio (Kuopio, Finland & Thailand): (1) test both live branded workbenches for €0 and book a Free 15-Min Sample-File Review (€0) on one anonymized supplier file before signing; (2) verify every deliverable on a private HTTPS staging link with a pre-IP-transfer 5-business-day material-defect cure period before repository handoff, followed by a 30-calendar-day bug-fix window on all full builds; and (3) our on-time staging commitment lets you cancel prior to staging delivery for a 100% refund of unstarted or undelivered work if we miss the agreed date after receiving the signed SOW, cleared Wise EUR transfer, and required intake assets.`,
  },
];

interface ComparisonRow {
  dimension: string;
  saas: string;
  owned: string;
  numeric?: boolean;
}

const COMPARISON_ROWS: readonly ComparisonRow[] = [
  {
    dimension: "Year 1 Cost",
    saas: "€2,388–€7,188 (illustrative SaaS benchmark)",
    owned: `€${fmt(pricing.portal)} + your EU static host or Cloudflare Pages (€0–€5/mo), or Vercel Pro (~€20/mo)`,
    numeric: true,
  },
  {
    dimension: "5-Year Total Cost (EUDR & PPWR Statutory Retention)",
    saas: "€11,940–€35,940+ compounding across 5-year retention",
    owned: `€${fmt(pricing.portal)}–€${fmt(pricing.dualModule)} once + €0 license fee (optional €${fmt(pricing.maintenancePerUpdate)} update packs)`,
    numeric: true,
  },
  {
    dimension: "GDPR Art. 28 DPA & NIS2 Vendor Audit",
    saas: "4–12 week DPO/IT security review, sub-processor lists & transfer addenda",
    owned: "0 B uploaded to vendor servers; zero vendor DPA on default static builds",
  },
  {
    dimension: "Trade Secrets & Supplier Confidentiality",
    saas: "Farm plots & packaging BOMs stored inside multi-tenant vendor clouds",
    owned: "Processed strictly in local browser memory; zero external map-tile calls",
  },
  {
    dimension: "Supplier Friction, Seats & Scaling Tolls",
    saas: "Per-seat, per-EORI, per-SKU, or per-hectare fees + supplier login walls",
    owned: "Unlimited staff, suppliers, EORIs & SKUs with zero external login walls",
  },
  {
    dimension: "Brand Ownership & Advisory Margin",
    saas: "Vendor-branded or costly white-label add-on; vendor controls roadmap",
    owned: "100% exclusive branding on portal.yourfirm.eu; you keep full advisory margin",
  },
  {
    dimension: "Custom Exports & Statutory Updates",
    saas: "Locked to vendor release queue in exchange for perpetual monthly rent",
    owned: `Tailored to TRACES NT / TradeAware / Kolum / osapiens / ERP (no affiliation); optional €${fmt(pricing.maintenancePerUpdate)} update packs or any web developer`,
  },
  {
    dimension: "Continuity Past 5-Year Mandate",
    saas: "Cancelling terminates portal access and workflow continuity",
    owned: "100% yours permanently: full source code handoff with zero lock-in",
  },
];

const AUDIENCE_SEGMENTS = [
  {
    index: "01",
    tag: "Advisory · EUDR & PPWR",
    title: "Boutique EUDR & PPWR Consultancies",
    body: "Replace manual supplier KML/CSV cleaning and third-party white-label SaaS with a branded portal on your own domain, keeping advisory margins, schemas, and client relationships strictly yours.",
    href: "/scope/?buyer=consultancy&tier=dual",
    cta: "Scope Dual EUDR + PPWR portal",
  },
  {
    index: "02",
    tag: "Trade · Port Clearance",
    title: "Customs Brokers & Freight Forwarders",
    body: "Pre-screen upstream GeoJSON batches, polygon rings, and payload limits before TRACES NT filing & C716 CSW-CERTEX customs release stalls a container at port.",
    href: "/scope/?buyer=broker&mods=eudr",
    cta: "Scope EUDR Pre-Flight portal",
  },
  {
    index: "03",
    tag: "Mandate · Art. 17 / 45",
    title: "EU EPR Authorised Representatives",
    body: "Collect structured PPWR Art. 16 OEM packaging specifications, lab references, and unsigned Annex VIII inputs in one branded workflow, with Art. 16 DoC signature slots strictly locked.",
    href: "/scope/?buyer=ar&mods=ppwr",
    cta: "Scope PPWR Art. 16 portal",
  },
  {
    index: "04",
    tag: "Direct · Importers & Brands",
    title: "Direct EU Importers & Brand Owners",
    body: "Pre-screen supplier GeoJSON batches before Dec 30 C716 customs release without stalling containers or sending supplier data to third-party clouds. Assemble PPWR Art. 16 packs, unsigned Annex VIII drafts, and Art. 12(9) checks with zero per-DDS or per-supplier SaaS rent and no vendor DPA delays.",
    href: "/scope/?buyer=importer&mods=eudr",
    cta: "Scope Importer EUDR / PPWR portal",
  },
] as const;

const SAMPLE_ARTIFACTS = [
  {
    index: "01",
    name: "EUDR ≤18 MiB Child-DDS ZIP",
    format: "GeoJSON + Split Summary",
    detail:
      "Deterministic batch splits aligned with Reg. (EU) 2026/1565 size & plot-count boundaries.",
    href: "/demos/eudr-preflight/#export",
    cta: "Inspect in EUDR",
  },
  {
    index: "02",
    name: "Per-Producer Rejection CSV + Email",
    format: "CSV + plain text",
    detail:
      "Blocked geometry and precision defects grouped by supplier with a plain-language fix draft.",
    href: "/demos/eudr-preflight/#export",
    cta: "Inspect in EUDR",
  },
  {
    index: "03",
    name: "PPWR 42-Col Formula-Safe CSV & JSON",
    format: "CSV + JSON",
    detail:
      "Formula-neutralized spreadsheet export separating Art. 15 own-brand and Art. 16 OEM fields.",
    href: "/demos/ppwr-pack/?tab=export#export",
    cta: "Inspect in PPWR",
  },
  {
    index: "04",
    name: "Unsigned DIN A4 Annex VIII Print Sheet",
    format: "Print CSS / PDF",
    detail:
      "8-point declaration draft stamped “DRAFT INPUT PACK: NOT A COMPLIANCE VERDICT”.",
    href: "/demos/ppwr-pack/?tab=draft#export",
    cta: "Inspect in PPWR",
  },
] as const;

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

function SectionKicker({
  code,
  label,
  dark = false,
}: {
  code: string;
  label: string;
  dark?: boolean;
}) {
  return (
    <p
      className={`font-mono text-[11px] font-medium uppercase tracking-[0.12em] ${
        dark ? "text-brass-light" : "text-brass"
      }`}
    >
      <span>{code}</span>
      <span className="mx-2 opacity-50" aria-hidden="true">
        ·
      </span>
      <span>{label}</span>
    </p>
  );
}

function CornerCrosshairs() {
  const positions = [
    "top-3 left-3 sm:top-4 sm:left-4",
    "top-3 right-3 sm:top-4 sm:right-4",
    "bottom-3 left-3 sm:bottom-4 sm:left-4",
    "bottom-3 right-3 sm:bottom-4 sm:right-4",
  ];

  return (
    <>
      {positions.map((pos) => (
        <svg
          key={pos}
          viewBox="0 0 8 8"
          width="8"
          height="8"
          aria-hidden="true"
          className={`pointer-events-none absolute hidden text-rule-strong/70 sm:block ${pos}`}
        >
          <line x1="4" y1="0" x2="4" y2="8" stroke="currentColor" strokeWidth="1" />
          <line x1="0" y1="4" x2="8" y2="4" stroke="currentColor" strokeWidth="1" />
        </svg>
      ))}
    </>
  );
}

export default function HomePage() {
  const emailIsPlaceholder = hasPlaceholderEmail();

  const principalSocials = (["linkedin", "github"] as const)
    .map((key) => ({ key, url: (siteConfig.socials[key] ?? "").trim() }))
    .filter((entry) => entry.url.length > 0);

  return (
    <div>
      {/* Band 1: Warm-Paper Hero */}
      <section className="relative overflow-x-clip border-b border-rule bg-paper bg-graticule">
        {/* Subtle topographic contour lines behind right column */}
        <svg
          viewBox="0 0 640 520"
          fill="none"
          aria-hidden="true"
          className="cv-contour-enter pointer-events-none absolute -right-24 top-0 h-full w-[540px] text-ink opacity-[0.07] lg:w-[680px]"
          preserveAspectRatio="xMidYMid slice"
        >
          <path
            d="M48 92C146 28 292 18 418 76C544 134 612 252 586 368C560 484 428 518 296 488C164 458 46 392 24 276C2 160 -20 136 48 92Z"
            stroke="currentColor"
            strokeWidth="1"
          />
          <path
            d="M112 132C194 82 312 76 410 124C508 172 558 264 536 352C514 440 412 468 308 442C204 416 108 362 92 268C76 174 58 164 112 132Z"
            stroke="currentColor"
            strokeWidth="1"
          />
          <path
            d="M178 176C242 138 332 136 402 174C472 212 504 282 486 342C468 402 392 420 318 398C244 376 172 332 162 264C152 196 138 200 178 176Z"
            stroke="currentColor"
            strokeWidth="1"
          />
          <path
            d="M244 222C288 198 348 198 392 224C436 250 452 296 438 332C424 368 372 376 324 360C276 344 234 312 228 268C222 224 218 236 244 222Z"
            stroke="currentColor"
            strokeWidth="1"
          />
        </svg>

        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <CornerCrosshairs />

          <div className="grid items-start gap-10 lg:grid-cols-12 lg:items-center lg:gap-10">
            <div className="min-w-0 space-y-6 lg:col-span-6">
              <p className="cv-hero-enter font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
                EUDR (EU) 2023/1115 · PPWR (EU) 2025/40 · For EU Importers,
                Brands &amp; Compliance Firms
              </p>

              <h1 className="cv-hero-lcp text-balance font-display text-4xl font-normal leading-[1.06] tracking-[-0.02em] text-ink sm:text-5xl lg:text-[3.35rem]">
                Your EUDR &amp; PPWR intake portal.{" "}
                <em className="italic text-accent">Owned outright.</em> Zero data
                uploaded.
              </h1>

              <p className="cv-hero-enter cv-delay-1 max-w-xl text-base leading-relaxed text-ink-secondary sm:text-[17px]">
                Custom, browser-only portals for direct EU importers, brand
                owners, compliance consultancies, customs brokers, and EPR ARs.
                Deployed on your own domain with full source ownership, optional
                EN / DE / FR / NL UI, and zero vendor sub-processors or DPA
                delays. Standard build in 5 business days (
                <span className="font-mono text-[0.94em] font-medium tabular-nums text-ink">
                  €{fmt(pricing.portal)}
                </span>
                ), priority 48–72h fast-track available, or start with a Free
                15-Min Sample-File Review (€0).
              </p>

              <div className="cv-hero-enter cv-delay-2 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  href="/#demos"
                  className="cv-cta-group inline-flex items-center justify-center gap-2 rounded-sm bg-ink px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-ink-hover motion-reduce:transition-none"
                >
                  <span>Try Live Demos</span>
                  <ArrowRight className="cv-cta-arrow h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/#book"
                  className="cv-cta-group inline-flex items-center justify-center gap-2 rounded-sm border border-rule-strong bg-sheet px-5 py-3 text-sm font-medium text-ink transition-colors hover:bg-recessed motion-reduce:transition-none"
                >
                  <span>Free 3-Min File Teardown</span>
                  <ArrowRight className="cv-cta-arrow h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/#pricing"
                  className="inline-flex items-center justify-center px-1 py-1 font-mono text-xs text-ink-secondary underline decoration-rule-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent motion-reduce:transition-none"
                >
                  Pricing (from €{fmt(pricing.portal)} once)
                </Link>
              </div>

              <dl className="cv-hero-enter cv-delay-2 grid grid-cols-2 gap-4 border-t border-rule pt-4 sm:gap-6">
                <div className="min-w-0">
                  <dt className="inline-flex items-center gap-2 font-mono text-xs font-semibold tabular-nums text-ink sm:text-sm">
                    <span className="cv-live-dot shrink-0" aria-hidden="true" />
                    <span>0 B uploaded</span>
                  </dt>
                  <dd className="mt-0.5 text-[11px] leading-snug text-ink-muted sm:text-xs">
                    Files stay on user’s device · No vendor DPA
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="font-mono text-xs font-semibold tabular-nums text-accent sm:text-sm">
                    100% owned outright
                  </dt>
                  <dd className="mt-0.5 text-[11px] leading-snug text-ink-muted sm:text-xs">
                    Your domain &amp; complete source code handoff
                  </dd>
                </div>
              </dl>
            </div>

            <div className="cv-hero-enter cv-delay-3 min-w-0 lg:col-span-6">
              <HeroMicroPreview />
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Quiet Paper Audience Strip */}
      <section className="border-b border-rule bg-paper">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="cv-scroll-reveal max-w-3xl space-y-2.5">
            <SectionKicker
              code="§ 01"
              label="Built for EU importers, brands & compliance intermediaries"
            />
            <h2 className="font-display text-2xl font-normal leading-tight tracking-[-0.015em] text-ink sm:text-3xl lg:text-[2.125rem]">
              You own the supplier relationships and compliance judgment. We
              build the tooling.
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
              Whether you are a direct EU importer or brand clearing your own
              shipments, or an advisory practice serving multiple clients, every
              portal runs strictly in browser memory on your own domain with
              zero per-DDS or per-seat SaaS rent.
            </p>
          </div>

          <div className="cv-scroll-reveal mt-8 grid grid-cols-1 gap-px border border-rule bg-rule md:grid-cols-2 lg:grid-cols-4">
            {AUDIENCE_SEGMENTS.map((segment) => (
              <article
                key={segment.index}
                className="cv-card-lift flex min-w-0 flex-col justify-between bg-sheet p-5 xl:p-6"
              >
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 border-b border-rule-subtle pb-3 font-mono text-[10.5px] uppercase tracking-[0.07em]">
                    <span className="font-semibold text-brass">
                      {segment.index}
                    </span>
                    <span className="text-right text-ink-muted">
                      {segment.tag}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-normal leading-snug text-ink xl:text-xl">
                    {segment.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                    {segment.body}
                  </p>
                </div>
                <div className="mt-5 border-t border-rule-subtle pt-4">
                  <Link
                    href={segment.href}
                    className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-accent hover:text-accent-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <span>{segment.cta}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <p className="mt-6 border-l-2 border-accent pl-4 text-sm leading-relaxed text-ink-secondary">
            <strong className="font-semibold text-ink">
              Zero disintermediation, standalone or upstream:
            </strong>{" "}
            {siteConfig.brandName} never co-sells around your team. Run it
            standalone on your domain, or as a branded upstream intake gate
            feeding clean exports into TRACES NT, LiveEO TradeAware, Kolum,
            osapiens, IntegrityNext, or your internal ERP{" "}
            <em className="text-ink-muted">(no affiliation implied)</em>.
          </p>
        </div>
      </section>

      {/* Band 3: Clean Sheet Dual Workbenches */}
      <section id="demos" className="scroll-mt-20 border-b border-rule bg-sheet">
        <div className="mx-auto max-w-6xl space-y-8 px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="cv-scroll-reveal flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <div className="max-w-2xl space-y-2.5">
              <SectionKicker
                code="§ 02"
                label="Interactive reference builds · zero upload"
              />
              <h2 className="font-display text-2xl font-normal leading-tight tracking-[-0.015em] text-ink sm:text-3xl lg:text-[2.125rem]">
                Inspect the working software before we ever speak.
              </h2>
            </div>
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
              Browser-only execution · Synthetic specimens · Live white-label bar
            </p>
          </div>

          <div className="cv-scroll-reveal grid grid-cols-1 gap-px border border-rule bg-rule lg:grid-cols-2">
            {/* Module 01: EUDR */}
            <div className="cv-card-lift flex min-w-0 flex-col justify-between bg-sheet p-6 sm:p-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule-subtle pb-3">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-ink">
                    <MapPin
                      className="h-3.5 w-3.5 text-accent"
                      aria-hidden="true"
                    />
                    <span>Module 01 · EUDR Reg. (EU) 2023/1115</span>
                  </span>
                  <span className="rounded-sm border border-rule bg-paper px-2 py-0.5 font-mono text-[11px] font-medium text-ink-secondary">
                    30 Dec 2026 wave
                  </span>
                </div>

                {/* Module 01 SVG Schematic */}
                <div className="mt-4 rounded-sm border border-rule bg-paper p-2.5">
                  <svg
                    viewBox="0 0 400 92"
                    className="h-auto w-full"
                    aria-hidden="true"
                    fontFamily="var(--font-mono), ui-monospace, monospace"
                  >
                    {/* Mini map box with 2x2 graticule & scale tick */}
                    <rect
                      x="2"
                      y="4"
                      width="114"
                      height="84"
                      rx="2"
                      fill="#FCFBF8"
                      stroke="#D6D0C4"
                      strokeWidth="1"
                    />
                    <line x1="40" y1="4" x2="40" y2="88" stroke="#E5E0D5" strokeWidth="0.75" />
                    <line x1="78" y1="4" x2="78" y2="88" stroke="#E5E0D5" strokeWidth="0.75" />
                    <line x1="2" y1="32" x2="116" y2="32" stroke="#E5E0D5" strokeWidth="0.75" />
                    <line x1="2" y1="60" x2="116" y2="60" stroke="#E5E0D5" strokeWidth="0.75" />

                    {/* Valid CCW polygon */}
                    <polygon
                      points="15,16 17,50 49,47 45,14"
                      fill="#145339"
                      fillOpacity="0.16"
                      stroke="#145339"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />

                    {/* Bowtie polygon with crossing reticle */}
                    <polygon
                      points="64,19 104,57 104,19 64,57"
                      fill="#991B2B"
                      fillOpacity="0.15"
                      stroke="#991B2B"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                    <circle
                      cx="84"
                      cy="38"
                      r="5.5"
                      fill="none"
                      stroke="#991B2B"
                      strokeWidth="1"
                    />
                    <line x1="80" y1="34" x2="88" y2="42" stroke="#991B2B" strokeWidth="1.25" />
                    <line x1="88" y1="34" x2="80" y2="42" stroke="#991B2B" strokeWidth="1.25" />

                    {/* Scale tick */}
                    <line x1="10" y1="80" x2="38" y2="80" stroke="#59554D" strokeWidth="1" />
                    <line x1="10" y1="77" x2="10" y2="82" stroke="#59554D" strokeWidth="1" />
                    <line x1="24" y1="78" x2="24" y2="82" stroke="#59554D" strokeWidth="0.75" />
                    <line x1="38" y1="77" x2="38" y2="82" stroke="#59554D" strokeWidth="1" />
                    <text x="42" y="82.5" fontSize="6.5" fill="#59554D">
                      500 m
                    </text>

                    {/* Triage lines (<=260px text inside 272px box) */}
                    <rect
                      x="126"
                      y="4"
                      width="272"
                      height="24"
                      rx="2"
                      fill="#E7F2EC"
                      stroke="#B2D4C2"
                      strokeWidth="0.85"
                    />
                    <text x="135" y="19" fontSize="8.2" fill="#145339">
                      PASS · TH-01 · 6-dec preserved
                    </text>

                    <rect
                      x="126"
                      y="34"
                      width="272"
                      height="24"
                      rx="2"
                      fill="#FBF1DF"
                      stroke="#E5C48D"
                      strokeWidth="0.85"
                    />
                    <text x="135" y="49" fontSize="8.2" fill="#7C4806">
                      FIX  · Unclosed ring · string Area · vn→VN
                    </text>

                    <rect
                      x="126"
                      y="64"
                      width="272"
                      height="24"
                      rx="2"
                      fill="#FCEBED"
                      stroke="#EAB8BF"
                      strokeWidth="0.85"
                    />
                    <text x="135" y="79" fontSize="8.2" fill="#991B2B">
                      BLOCK· Bowtie · &gt;4 ha Pt · UK (use GB)
                    </text>
                  </svg>
                </div>

                <h3 className="mt-5 font-display text-xl font-normal leading-snug text-ink sm:text-2xl">
                  TRACES NT GeoJSON Pre-Flight, ≤18 MiB Splitter &amp; Rejection
                  Pack
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                  Drop <code className="font-mono text-xs text-ink">.geojson</code>
                  , <code className="font-mono text-xs text-ink">.kml</code>, or{" "}
                  <code className="font-mono text-xs text-ink">.csv</code> files
                  locally in your browser. Inspect farm boundary previews,
                  Implementing Reg. (EU) 2025/1093 risk tiers, Type I/II fields,
                  child-DDS ZIP splits, and supplier rejection emails before
                  defective plots stall customs release.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/demos/eudr-preflight/"
                  className="cv-cta-group inline-flex items-center justify-center gap-2 rounded-sm bg-ink px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-ink-hover motion-reduce:transition-none"
                >
                  <span>Open EUDR Pre-Flight App</span>
                  <ArrowRight className="cv-cta-arrow h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/eudr/taric-checker/"
                  className="inline-flex items-center gap-1 font-mono text-xs font-medium text-accent underline decoration-rule-strong underline-offset-4 hover:text-accent-hover hover:decoration-accent"
                >
                  <span>TARIC Code Checker</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
                <Link
                  href="/eudr/errors/area-string-type/"
                  className="inline-flex items-center gap-1 font-mono text-xs font-medium text-ink-secondary underline decoration-rule-strong underline-offset-4 hover:text-accent hover:decoration-accent"
                >
                  <span>TRACES Error Reference</span>
                </Link>
              </div>
            </div>

            {/* Module 02: PPWR */}
            <div className="cv-card-lift flex min-w-0 flex-col justify-between bg-sheet p-6 sm:p-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule-subtle pb-3">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-ink">
                    <FileSpreadsheet
                      className="h-3.5 w-3.5 text-accent"
                      aria-hidden="true"
                    />
                    <span>Module 02 · PPWR Reg. (EU) 2025/40</span>
                  </span>
                  <span className="rounded-sm border border-status-pass-border bg-status-pass-bg px-2 py-0.5 font-mono text-[11px] font-medium text-status-pass">
                    Live 12 Aug 2026
                  </span>
                </div>

                {/* Module 02 SVG Split-Flow Schematic */}
                <div className="mt-4 rounded-sm border border-rule bg-paper p-2.5">
                  <svg
                    viewBox="0 0 400 92"
                    className="h-auto w-full"
                    aria-hidden="true"
                    fontFamily="var(--font-mono), ui-monospace, monospace"
                  >
                    {/* Track A */}
                    <rect
                      x="2"
                      y="4"
                      width="190"
                      height="36"
                      rx="2"
                      fill="#E5ECF2"
                      stroke="#123552"
                      strokeOpacity="0.45"
                      strokeWidth="0.9"
                    />
                    <text
                      x="12"
                      y="18"
                      fontSize="8.2"
                      fontWeight="600"
                      fill="#123552"
                    >
                      Track A (Art. 15)
                    </text>
                    <text x="12" y="31" fontSize="8.2" fill="#171614">
                      → Annex VIII [8 pts]
                    </text>

                    {/* Track B */}
                    <rect
                      x="208"
                      y="4"
                      width="190"
                      height="36"
                      rx="2"
                      fill="#FCFBF8"
                      stroke="#D6D0C4"
                      strokeWidth="0.9"
                    />
                    <text
                      x="218"
                      y="18"
                      fontSize="8.2"
                      fontWeight="600"
                      fill="#171614"
                    >
                      Track B (Art. 16 OEM)
                    </text>
                    <text x="218" y="31" fontSize="8.2" fill="#784E0D">
                      → [DoC Locked]
                    </text>

                    {/* Feed stems */}
                    <line x1="97" y1="40" x2="97" y2="52" stroke="#857E72" strokeWidth="1" />
                    <polygon points="94,49 100,49 97,54" fill="#857E72" />
                    <line x1="303" y1="40" x2="303" y2="52" stroke="#857E72" strokeWidth="1" />
                    <polygon points="300,49 306,49 303,54" fill="#857E72" />

                    {/* Output & threshold bar */}
                    <rect
                      x="2"
                      y="54"
                      width="172"
                      height="34"
                      rx="2"
                      fill="#EAE6DC"
                      stroke="#D6D0C4"
                      strokeWidth="0.9"
                    />
                    <text
                      x="12"
                      y="69"
                      fontSize="8"
                      fontWeight="600"
                      fill="#171614"
                    >
                      5-yr / 10-yr · No CE
                    </text>
                    <text x="12" y="81" fontSize="7.6" fill="#46433D">
                      Unsigned A4 · JSON · CSV
                    </text>

                    <rect
                      x="182"
                      y="54"
                      width="216"
                      height="34"
                      rx="2"
                      fill="#FBF1DF"
                      stroke="#E5C48D"
                      strokeWidth="0.9"
                    />
                    <text
                      x="192"
                      y="69"
                      fontSize="8"
                      fontWeight="600"
                      fill="#7C4806"
                    >
                      FC PFAS &lt;50 ppm · Empty CN 4415
                    </text>
                    <text x="192" y="81" fontSize="7.6" fill="#46433D">
                      HM ≤100 mg/kg · Art. 12(9) check
                    </text>
                  </svg>
                </div>

                <h3 className="mt-5 font-display text-xl font-normal leading-snug text-ink sm:text-2xl">
                  PPWR Art. 16 Supplier Pack &amp; Unsigned Annex VIII Draft
                  Exporter
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                  Separates Own-Brand (Art. 15) from Private-Label/OEM (Art. 16
                  pack), monitors food-contact PFAS &lt;50 ppm and heavy metals
                  ≤100 mg/kg, flags listed empty wood/paper (empty CN 4415, Ch.
                  48; excl. 100% recycled), tracks Art. 12(9) marks, and exports
                  JSON, flat CSV, and print-ready unsigned PDFs.
                </p>
              </div>

              <div className="mt-6">
                <Link
                  href="/demos/ppwr-pack/"
                  className="cv-cta-group inline-flex items-center justify-center gap-2 rounded-sm bg-accent px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-accent-hover motion-reduce:transition-none"
                >
                  <span>Open PPWR Pack Exporter</span>
                  <ArrowRight className="cv-cta-arrow h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* 4-Row Sample-Pack Artifact Manifest */}
          <div className="overflow-hidden rounded-sm border border-rule bg-paper">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule bg-recessed/70 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.08em]">
              <span className="font-semibold text-ink">
                Sample-Pack Artifact Manifest
              </span>
              <span className="text-ink-muted">
                Generated locally from synthetic specimens
              </span>
            </div>
            <ul className="divide-y divide-rule-subtle">
              {SAMPLE_ARTIFACTS.map((item) => (
                <li
                  key={item.index}
                  className="grid grid-cols-1 items-center gap-2 px-4 py-3 text-sm sm:grid-cols-12 sm:gap-4"
                >
                  <div className="flex items-baseline gap-3 sm:col-span-4">
                    <span className="font-mono text-[11px] text-brass">
                      {item.index}
                    </span>
                    <span className="font-medium text-ink">{item.name}</span>
                  </div>
                  <span className="font-mono text-[11px] text-ink-muted sm:col-span-2">
                    {item.format}
                  </span>
                  <span className="text-xs leading-relaxed text-ink-secondary sm:col-span-4">
                    {item.detail}
                  </span>
                  <div className="sm:col-span-2 sm:text-right">
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-1 font-mono text-xs font-medium text-accent underline-offset-4 hover:underline"
                    >
                      <span>{item.cta}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule bg-recessed/70 px-4 py-2.5 text-xs text-ink-secondary">
              <span>
                Prefer inspecting real synthetic outputs offline? Download the
                unblurred SHA-256 specimen ZIP, cut Wi-Fi, and open{" "}
                <code className="font-mono text-[11px] text-ink">
                  VERIFY_AUDIT_PACK.html
                </code>
                .
              </span>
              <a
                href="/trust/cronvis-synthetic-audit-specimen.zip"
                download
                className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-semibold text-accent underline decoration-rule-strong underline-offset-4 hover:text-accent-hover hover:decoration-accent"
              >
                <span>Download Specimen ZIP</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Dual-Module Reference Capability Strip */}
          <div className="flex flex-col gap-3 rounded-sm border border-rule bg-paper px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-3xl text-xs leading-relaxed text-ink-secondary sm:text-sm">
              <strong className="font-semibold text-ink">
                Need both modules in one portal?
              </strong>{" "}
              Our Dual-Module Sovereign Portal (€{fmt(pricing.dualModule)}) adds
              shapefile (.shp.zip) &amp; Google Earth (.kmz) import, multi-SKU
              PPWR portfolios, EN / DE / FR / NL client UI, and combined
              compliance ZIP exports.
            </p>
            <Link
              href="/scope/?tier=dual"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-sm border border-rule-strong bg-sheet px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-recessed motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span>Configure Dual-Module Build</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Band 4: Executive Privacy & Full Ownership Band (Condensed) */}
      <section
        id="architecture"
        className="scroll-mt-20 border-b border-obsidian-rule bg-obsidian bg-graticule-dark text-obsidian-ink"
      >
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
          <div className="cv-scroll-reveal flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl space-y-2">
              <SectionKicker
                code="§ 03"
                label="Privacy & full ownership"
                dark
              />
              <h2 className="font-display text-2xl font-normal leading-tight tracking-[-0.015em] text-obsidian-ink sm:text-3xl">
                Client data stays local. The portal belongs completely to your
                firm.
              </h2>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <Link
                href="/sow-preview/"
                className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-obsidian-link px-3.5 py-2 text-xs font-semibold text-obsidian transition-colors hover:bg-obsidian-ink motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link"
              >
                <span>Redacted SOW Preview</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/brief/"
                className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-obsidian-rule bg-obsidian-raised px-3.5 py-2 text-xs font-semibold text-obsidian-ink transition-colors hover:border-obsidian-muted hover:text-obsidian-link motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link"
              >
                <span>1-Page Partner Brief</span>
              </Link>
              <Link
                href="/legal/#privacy"
                className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-obsidian-rule bg-obsidian-raised px-3.5 py-2 text-xs font-semibold text-obsidian-ink transition-colors hover:border-obsidian-muted hover:text-obsidian-link motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link"
              >
                <span>Privacy &amp; GDPR</span>
              </Link>
            </div>
          </div>

          <div className="cv-scroll-reveal grid grid-cols-1 gap-px border border-obsidian-rule bg-obsidian-rule sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-obsidian-raised p-5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-brass-light">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>01 · Zero Upload</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-obsidian-muted">
                Farm maps and packaging BOMs run strictly in browser memory.
                Zero vendor servers, zero external map tiles, zero Art. 28 DPA.
              </p>
            </div>
            <div className="bg-obsidian-raised p-5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-brass-light">
                <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>02 · Your Domain</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-obsidian-muted">
                Runs exclusively on{" "}
                <span className="font-mono text-obsidian-ink">
                  portal.yourfirm.eu
                </span>{" "}
                with your brand colors, never a co-selling third-party SaaS.
              </p>
            </div>
            <div className="bg-obsidian-raised p-5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-brass-light">
                <KeyRound className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>03 · Full Ownership</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-obsidian-muted">
                One build invoice transfers complete source code ownership with
                zero per-seat rent or renewal lock-in.
              </p>
            </div>
            <div className="bg-obsidian-raised p-5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-brass-light">
                <Scale className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>04 · DPO Ready</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-obsidian-muted">
                Zero third-party trackers in delivered portals, clear software
                vs. advisory boundaries, plus our public{" "}
                <Link
                  href="/trust/"
                  className="text-obsidian-link underline decoration-obsidian-rule underline-offset-2 hover:text-obsidian-ink"
                >
                  /trust/ hub
                </Link>
                , downloadable CycloneDX SBOM, and 25-question DPO spec (no NDA
                required).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Band 5: Warm-Paper Ownership Economics & Enterprise Risk Elimination */}
      <section id="compare" className="cv-deferred-section scroll-mt-20 border-b border-rule bg-paper">
        <div className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
          <div className="max-w-3xl space-y-2">
            <SectionKicker
              code="§ 04"
              label="Why self-hosted · Procurement & ROI"
            />
            <h2 className="font-display text-2xl font-normal leading-tight tracking-[-0.015em] text-ink sm:text-3xl lg:text-[2.25rem]">
              End recurring SaaS rent, skip vendor DPA delays, and protect
              supplier trade secrets.
            </h2>
            <p className="text-sm leading-relaxed text-ink-secondary">
              PPWR has applied since 12 Aug 2026 and EUDR takes effect 30 Dec
              2026: one stalled container or delisted retail SKU (€50,000+)
              dwarfs a one-time €{fmt(pricing.portal)}–€{fmt(pricing.dualModule)}{" "}
              portal with zero vendor DPA delays.
            </p>
          </div>

          {/* Expanded 8-Row Owned vs. Rented SaaS Comparison Table */}
          <div
            tabIndex={0}
            role="region"
            aria-label="Owned self-hosted portal versus rented compliance SaaS comparison"
            className="cv-table-scroll border-y border-rule bg-sheet"
          >
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-rule bg-recessed/60 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                <tr>
                  <th scope="col" className="px-5 py-3.5 font-medium">
                    Dimension
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-medium">
                    Typical White-Label SaaS (€199–€599/mo · illustrative
                    benchmark)
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 font-semibold text-accent"
                  >
                    {siteConfig.brandName} Self-Hosted (€{fmt(pricing.portal)}{" "}
                    once)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule-subtle text-ink-secondary">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.dimension}>
                    <th
                      scope="row"
                      className="px-5 py-3.5 align-top font-medium text-ink"
                    >
                      {row.dimension}
                    </th>
                    <td
                      className={`px-5 py-3.5 align-top ${
                        row.numeric ? "font-mono text-xs tabular-nums" : ""
                      }`}
                    >
                      {row.saas}
                    </td>
                    <td
                      className={`px-5 py-3.5 align-top font-medium text-ink ${
                        row.numeric
                          ? "font-mono text-xs tabular-nums text-accent"
                          : ""
                      }`}
                    >
                      {row.owned}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <TcoCalculator />

          {/* Inline Conversion Action Strip */}
          <div className="flex flex-col gap-3 rounded-sm border border-rule bg-sheet px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
              <strong className="font-semibold text-ink">
                Ready to run the numbers for your practice?
              </strong>{" "}
              Estimate your exact fixed build in 60 seconds, compare against
              SaaS alternatives, or request a free 3-minute file teardown.
            </p>
            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <Link
                href="/scope/"
                className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-ink px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-ink-hover motion-reduce:transition-none"
              >
                <span>Scope Your Portal (60 sec)</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/compare/liveeo-tradeaware-vs-self-hosted/"
                className="inline-flex items-center justify-center rounded-sm border border-rule-strong bg-paper px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-recessed motion-reduce:transition-none"
              >
                LiveEO vs. Self-Hosted
              </Link>
              <Link
                href="/guides/self-hosted-vs-saas-eudr-ppwr/"
                className="inline-flex items-center justify-center rounded-sm border border-rule bg-sheet px-3.5 py-2 text-xs font-medium text-ink-secondary transition-colors hover:border-rule-strong hover:text-ink motion-reduce:transition-none"
              >
                Self-Hosted vs. SaaS Guide
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Band 6: Validation Safeguards & Delivery Process */}
      <section id="process" className="cv-deferred-section scroll-mt-20 border-b border-rule bg-sheet">
        <div className="mx-auto max-w-6xl space-y-12 px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="space-y-6">
            <div className="max-w-3xl space-y-2.5">
              <SectionKicker
                code="§ 05"
                label="Validation safeguards & delivery process"
              />
              <h2 className="font-display text-2xl font-normal leading-tight tracking-[-0.015em] text-ink sm:text-3xl lg:text-[2.125rem]">
                What the portal fixes automatically, what it asks you to
                confirm, and what it blocks.
              </h2>
              <p className="text-sm leading-relaxed text-ink-secondary">
                Compliance portals must never guess or invent data. Safe
                formatting cleanup happens automatically, ambiguous entries
                pause for human confirmation, and legal-accuracy defects are
                blocked outright.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-px border border-rule bg-rule md:grid-cols-3">
              <div className="bg-paper p-6">
                <span className="inline-block rounded-sm border border-status-pass-border bg-status-pass-bg px-2 py-0.5 font-mono text-[11px] font-semibold text-status-pass">
                  11 automatic fixes
                </span>
                <h3 className="mt-3 font-sans text-base font-semibold text-ink">
                  Safe Automatic Cleanup
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  Fixes purely technical formatting issues that trigger TRACES
                  NT rejections, such as unclosed plot boundaries,
                  text-formatted area numbers, lowercase country codes, and
                  extra 3D elevation values.
                </p>
              </div>

              <div className="bg-paper p-6">
                <span className="inline-block rounded-sm border border-status-fix-border bg-status-fix-bg px-2 py-0.5 font-mono text-[11px] font-semibold text-status-fix">
                  2 manual confirmations
                </span>
                <h3 className="mt-3 font-sans text-base font-semibold text-ink">
                  Human Confirmation Required
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  Flags ambiguous entries (swapped latitude/longitude
                  coordinates and cattle 4 ha point exemptions) so your
                  compliance analyst explicitly reviews and approves before
                  anything changes.
                </p>
              </div>

              <div className="bg-paper p-6">
                <span className="inline-block rounded-sm border border-status-block-border bg-status-block-bg px-2 py-0.5 font-mono text-[11px] font-semibold text-status-block">
                  13 hard blocks · 13 alerts
                </span>
                <h3 className="mt-3 font-sans text-base font-semibold text-ink">
                  Hard Block: Never Guesses
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  Refuses to alter legal facts. Low-precision 4-decimal GPS
                  pins, crossing plot edges, interior holes, &gt;4 ha Points,
                  and invalid country codes are blocked and exported to a
                  supplier fix-request CSV &amp; email.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 rounded-sm border border-rule bg-paper px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
                Full validation specifications are shared privately with client
                teams during scoping, or test our safeguards directly in the
                live browser workbenches:
              </p>
              <div className="flex shrink-0 flex-wrap items-center gap-4">
                <Link
                  href="/demos/eudr-preflight/"
                  className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-accent hover:text-accent-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <span>Try EUDR Demo</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/demos/ppwr-pack/"
                  className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-accent hover:text-accent-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <span>Try PPWR Demo</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* Borderless Typographic Numbered Delivery Process */}
          <div className="border-t border-rule pt-10">
            <div className="max-w-2xl space-y-2">
              <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
                Delivery cadence
              </p>
              <h3 className="font-display text-2xl font-normal text-ink">
                From your brand brief to a deployed portal in 5 business days.
              </h3>
            </div>

            <ol className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  step: "01",
                  title: "Free 15-Min Sample-File Review (€0)",
                  body: "Send one anonymized supplier farm geolocation file (.geojson, .kml, or shapefile) or PPWR SKU spec plus your logo and domain. We test edge cases live (or send an Annotated Teardown Pack) and confirm a clear 1-page scope.",
                },
                {
                  step: "02",
                  title: "Single-Invoice Kickoff & SOW",
                  body: "Approve your 1-page SOW with one 100% upfront EUR invoice via Wise transfer, avoiding multi-invoice procurement drag.",
                },
                {
                  step: "03",
                  title: `5-Day Production Build (€${fmt(pricing.portal)})`,
                  body: "Built in your brand colors, domain config, and target schema, verified on a private preview link before handoff. Deployed to your EU static host, Cloudflare Pages, Vercel Pro, or EU server.",
                },
                {
                  step: "04",
                  title: "Ownership Transfer & Launch",
                  body: "Complete ownership transfer, plain-language launch guide, an optional 30-min launch call (or annotated deployment checklist) to confirm your domain and security setup, plus a 30-calendar-day bug-fix window.",
                },
              ].map((item) => (
                <li
                  key={item.step}
                  className="border-t border-rule-strong/50 pt-4"
                >
                  <span className="font-mono text-2xl font-light tabular-nums text-brass">
                    {item.step}
                  </span>
                  <h4 className="mt-2 font-sans text-base font-semibold text-ink">
                    {item.title}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {item.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          {/* 2-Line Regulatory Boundary Notice */}
          <div className="border-l-2 border-brass bg-paper px-4 py-3 text-xs leading-relaxed text-ink-secondary">
            <strong className="font-semibold text-ink">
              Clear software vs. advisory boundary:
            </strong>{" "}
            {siteConfig.brandName} builds and hands over your portal software
            only. Your consultancy, brokerage, or legal team retains all
            regulatory interpretation, TRACES NT filings, Annex VIII signing,
            and client contracts.{" "}
            <Link
              href="/legal/#terms"
              className="font-mono text-accent underline decoration-rule-strong underline-offset-4 hover:decoration-accent"
            >
              Read Terms &amp; Scope →
            </Link>
          </div>

          {/* Studio Authority & Guarantees Strip */}
          <div className="rounded-sm border border-rule bg-paper p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-rule pb-4 md:flex-row md:items-start">
              <div className="max-w-2xl space-y-1.5">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-brass">
                  Who builds this · Guarantees
                </p>
                <h3 className="font-display text-2xl font-normal text-ink">
                  Independent EU &amp; APAC engineering studio. Protected at
                  kickoff, never locked in.
                </h3>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  Our senior engineers operate across Kuopio, Finland (EET/EEST)
                  and Thailand (ICT, UTC+7) with zero sub-contractors and a
                  1-business-day reply SLA. Every build includes private staging
                  verification (5-business-day defect cure + on-time staging
                  refund safeguard), a 30-calendar-day bug-fix window, optional
                  EN/DE/FR/NL client UI, and optional €
                  {fmt(pricing.maintenancePerUpdate)} statutory update packs.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Link
                  href="/about/"
                  className="inline-flex items-center gap-1 rounded-sm border border-rule bg-sheet px-3 py-1.5 font-mono text-xs text-ink transition-colors hover:border-rule-strong hover:text-accent motion-reduce:transition-none"
                >
                  <span>About Cronvis</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/sow-preview/"
                  className="inline-flex items-center gap-1 rounded-sm border border-rule bg-sheet px-3 py-1.5 font-mono text-xs text-ink transition-colors hover:border-rule-strong hover:text-accent motion-reduce:transition-none"
                >
                  <span>Redacted SOW</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/legal/#imprint"
                  className="inline-flex items-center gap-1 rounded-sm border border-rule bg-sheet px-3 py-1.5 font-mono text-xs text-ink transition-colors hover:border-rule-strong hover:text-accent motion-reduce:transition-none"
                >
                  <span>Imprint &amp; Legal Entity</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                {principalSocials.map((entry) => (
                  <a
                    key={entry.key}
                    href={entry.url}
                    target="_blank"
                    rel="noopener noreferrer me"
                    className="inline-flex items-center gap-1 rounded-sm border border-rule bg-sheet px-3 py-1.5 font-mono text-xs capitalize text-ink transition-colors hover:border-rule-strong hover:text-accent motion-reduce:transition-none"
                  >
                    <span>{entry.key}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 7: Recessed Paper Pricing, FAQ & Legal Sources */}
      <section
        id="pricing"
        className="cv-deferred-section scroll-mt-20 border-b border-rule bg-recessed"
      >
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="cv-scroll-reveal max-w-3xl space-y-2.5">
            <SectionKicker code="§ 06" label="Pricing & ownership (EUR)" />
            <h2 className="font-display text-2xl font-normal leading-tight tracking-[-0.015em] text-ink sm:text-3xl lg:text-[2.25rem]">
              Fixed-scope pricing. One-time ownership. No per-seat rent.
            </h2>
            <p className="font-mono text-xs leading-relaxed text-ink-secondary">
              Single upfront EUR invoice · Staging verification before ownership
              handoff · On-time staging refund safeguard · 30-day bug-fix window
              · Wise EUR bank transfer only
            </p>
          </div>

          <div className="cv-scroll-reveal mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Card 1: Single-Module Portal */}
            <div className="cv-card-lift flex flex-col justify-between rounded-sm border border-rule bg-sheet p-6">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-accent">
                  Introductory rate (first 3 builds total) · Standard{" "}
                  {pricing.portalStandardRange}
                </p>
                <h3 className="mt-2 font-display text-xl font-normal text-ink">
                  Single-Module Portal
                </h3>
                <div className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="font-mono text-3xl font-semibold tabular-nums text-ink">
                    €{fmt(pricing.portal)}
                  </span>
                  <span className="text-xs text-ink-muted">
                    single invoice · 5 business days
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                  One complete browser-only portal deployed on your
                  organization&apos;s domain with zero server upload and full
                  source ownership.
                </p>
                <ul className="mt-5 space-y-2.5 border-t border-rule-subtle pt-5 text-sm text-ink-secondary">
                  <li className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span>
                      1 complete module: EUDR Pre-Flight OR PPWR Art. 16
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span>
                      Browser-only zero upload on your EU static host,
                      Cloudflare Pages (€0–€5/mo), Vercel Pro (~€20/mo), or EU
                      server
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span>
                      Complete code &amp; ownership handoff + 30-calendar-day
                      bug-fix window
                    </span>
                  </li>
                </ul>
              </div>
              <Link
                href="/scope/?tier=portal"
                className="mt-6 inline-flex items-center justify-center rounded-sm border border-rule-strong bg-sheet px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-paper motion-reduce:transition-none"
              >
                Scope 5-Day Portal (€{fmt(pricing.portal)})
              </Link>
            </div>

            {/* Card 2: Dual-Module Sovereign Portal (Featured Middle Tier) */}
            <div className="cv-card-lift flex flex-col justify-between rounded-sm border border-ink border-t-2 border-t-ink bg-sheet p-6">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
                  Most complete · 7–10 Business Days
                </p>
                <h3 className="mt-2 font-display text-xl font-normal text-ink">
                  Dual-Module Sovereign Portal
                </h3>
                <div className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="font-mono text-3xl font-semibold tabular-nums text-ink">
                    €{fmt(pricing.dualModule)}
                  </span>
                  <span className="text-xs text-ink-muted">
                    single invoice (static cap)
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                  Complete EUDR + PPWR client portal with shapefile &amp; Google
                  Earth import, downstream schema mappers, and optional
                  multilingual UI.
                </p>
                <ul className="mt-5 space-y-2.5 border-t border-rule-subtle pt-5 text-sm text-ink-secondary">
                  <li className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span>
                      Both EUDR Pre-Flight/Splitter &amp; PPWR Art. 16 modules +
                      shapefile (.shp.zip) &amp; Google Earth (.kmz) file import
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span>
                      Custom CSV/JSON mapping for TRACES NT, LiveEO TradeAware,
                      Kolum, osapiens, IntegrityNext, or ERP (no affiliation
                      implied) + optional DE/FR/NL/EN UI
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span>
                      Optional +€900 direct TRACES NT Acceptance connection or
                      webhook using your organization’s own credentials after
                      interface
                      review (billed outside static cap)
                    </span>
                  </li>
                </ul>
              </div>
              <Link
                href="/scope/?tier=dual"
                className="mt-6 inline-flex items-center justify-center rounded-sm bg-ink px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-ink-hover motion-reduce:transition-none"
              >
                Scope Dual-Module Build (€{fmt(pricing.dualModule)})
              </Link>
            </div>

            {/* Card 3: Custom Multi-Workspace EU Web App */}
            <div className="cv-card-lift flex flex-col justify-between rounded-sm border border-rule bg-sheet p-6">
              <div>
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-ink-muted">
                  3–4 Weeks · Client EU Infrastructure
                </p>
                <h3 className="mt-2 font-display text-xl font-normal text-ink">
                  Custom Multi-Workspace EU Web App
                </h3>
                <div className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="font-mono text-3xl font-semibold tabular-nums text-ink">
                    €{fmt(pricing.customApp)}
                  </span>
                  <span className="text-xs text-ink-muted">
                    single invoice
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                  Bespoke multi-tenant compliance platform deployed strictly on
                  your organization&apos;s EU cloud under your own security
                  governance.
                </p>
                <ul className="mt-5 space-y-2.5 border-t border-rule-subtle pt-5 text-sm text-ink-secondary">
                  <li className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span>
                      Client-hosted EU database, team logins &amp; 5-year
                      immutable audit logs
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span>
                      Includes complete EUDR &amp; PPWR workflow UI + custom
                      client export schemas
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span>
                      Direct TRACES NT Acceptance connection &amp; ERP
                      integrations using your organization’s own credentials
                      subject to
                      SOW
                    </span>
                  </li>
                </ul>
              </div>
              <Link
                href="/scope/?deploy=eu-db"
                className="mt-6 inline-flex items-center justify-center rounded-sm border border-rule-strong bg-sheet px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-paper motion-reduce:transition-none"
              >
                Scope Multi-Workspace (€{fmt(pricing.customApp)})
              </Link>
            </div>
          </div>

          {/* Urgent Deadlines: Priority 48–72h Fast-Track & 24h Emergency Batch Rescue */}
          <div className="mt-6 overflow-hidden rounded-sm border border-rule-strong bg-sheet">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-rule bg-paper px-5 py-3.5">
              <div className="space-y-0.5">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
                  Urgent Deadlines · Dec 30 EUDR &amp; Feb 12 PPWR
                </p>
                <h3 className="font-display text-lg font-normal text-ink sm:text-xl">
                  Priority 48–72h Fast-Track &amp; 24h Emergency Batch Rescue
                </h3>
              </div>
              <span className="font-mono text-[11px] text-ink-muted">
                Subject to same-day intake &amp; cleared Wise EUR transfer
              </span>
            </div>

            <div className="grid grid-cols-1 gap-px bg-rule lg:grid-cols-2">
              <div className="flex min-w-0 flex-col justify-between gap-4 bg-sheet p-5">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
                      Priority 48–72h Fast-Track Portal
                    </p>
                    <span className="rounded-sm border border-rule bg-paper px-2 py-0.5 font-mono text-[10.5px] font-medium text-ink-secondary">
                      Full portal ownership
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-ink-secondary">
                    Need your branded portal live ahead of an imminent customs
                    or supplier cutoff? Keep full source ownership and staging
                    verification on a dedicated 48–72h sprint queue:
                  </p>
                  <ul className="divide-y divide-rule-subtle border-y border-rule-subtle text-xs">
                    <li className="flex flex-wrap items-baseline justify-between gap-2 py-2">
                      <span className="font-medium text-ink">
                        Single-Module Fast-Track
                      </span>
                      <span className="font-mono tabular-nums text-ink">
                        <strong className="font-semibold">€2,490</strong>{" "}
                        <span className="text-ink-muted">
                          (€{fmt(pricing.portal)} + €1,000 rush)
                        </span>
                      </span>
                    </li>
                    <li className="flex flex-wrap items-baseline justify-between gap-2 py-2">
                      <span className="font-medium text-ink">
                        Dual-Module Fast-Track
                      </span>
                      <span className="font-mono tabular-nums text-ink">
                        <strong className="font-semibold">€4,400</strong>{" "}
                        <span className="text-ink-muted">
                          (€{fmt(pricing.dualModule)} + €1,200 rush)
                        </span>
                      </span>
                    </li>
                  </ul>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    href="/scope/?tier=portal&rush=express"
                    className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-ink px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-ink-hover motion-reduce:transition-none"
                  >
                    <span>Fast-Track Single (€2,490)</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/scope/?tier=dual&rush=express"
                    className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-recessed motion-reduce:transition-none"
                  >
                    <span>Fast-Track Dual (€4,400)</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="flex min-w-0 flex-col justify-between gap-4 bg-sheet p-5">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-brass">
                      24h Emergency Single-Batch File Rescue
                    </p>
                    <span className="rounded-sm border border-status-pass-border bg-status-pass-bg px-2 py-0.5 font-mono text-[10.5px] font-semibold text-status-pass">
                      30d upgrade credit
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-ink-secondary">
                    One stalled shipment or SKU pack due tomorrow with no time
                    for a portal rollout? Non-portal technical file formatting.
                    Within 30 calendar days,{" "}
                    <strong className="font-semibold text-ink">100%</strong>{" "}
                    credits toward Dual-Module (€{fmt(pricing.dualModule)}),
                    Priority Fast-Track (€2,490 / €4,400), Standard Single (
                    {pricing.portalStandardRange}), or Custom (€
                    {fmt(pricing.customApp)}) builds; toward an €
                    {fmt(pricing.portal)} Introductory Single-Module build,
                    credit caps at{" "}
                    <strong className="font-semibold text-ink">€950</strong>{" "}
                    (preserving a €540 minimum branding, configuration &amp;
                    repository-handoff fee):
                  </p>
                  <ul className="divide-y divide-rule-subtle border-y border-rule-subtle text-xs">
                    <li className="flex flex-wrap items-baseline justify-between gap-2 py-2">
                      <span className="font-medium text-ink">
                        EUDR Rescue (up to 500 plots)
                      </span>
                      <span className="font-mono tabular-nums text-ink">
                        <strong className="font-semibold">€950</strong>{" "}
                        <span className="text-ink-muted">
                          ≤18 MiB ZIPs + rejection CSV/emails
                        </span>
                      </span>
                    </li>
                    <li className="flex flex-wrap items-baseline justify-between gap-2 py-2">
                      <span className="font-medium text-ink">
                        PPWR Rescue (up to 10 SKUs)
                      </span>
                      <span className="font-mono tabular-nums text-ink">
                        <strong className="font-semibold">€1,490</strong>{" "}
                        <span className="text-ink-muted">
                          Art. 16 pack + Annex VIII &amp; Art. 12(9)
                        </span>
                      </span>
                    </li>
                  </ul>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/#book"
                    className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-accent px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-hover motion-reduce:transition-none"
                  >
                    <span>Book 24h Emergency Rescue</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <span className="font-mono text-[10.5px] text-ink-muted">
                    Select &ldquo;24h Emergency Batch Rescue&rdquo; below
                  </span>
                </div>
              </div>
            </div>

            <p className="border-t border-rule bg-paper px-5 py-2.5 font-mono text-[11px] leading-relaxed text-ink-muted">
              Same commercial terms apply: single upfront EUR invoice via Wise
              EUR bank transfer only · technical formatting and validation only
              (zero legal sign-off or Annex VIII compliance verdicts) · rush
              fees are billed outside the standard €{fmt(pricing.dualModule)}{" "}
              static cap.
            </p>
          </div>

          {/* Pre-Invoice Branded Preview, Consultancy Multi-Client Rollout & SOW Preview */}
          <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="flex flex-col justify-between gap-3 rounded-sm border border-rule bg-sheet p-5">
              <div className="space-y-1.5">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-status-pass">
                  Pre-Invoice Branded Preview &amp; SOW Proof (€0)
                </p>
                <p className="font-sans text-sm font-semibold text-ink">
                  Verify our work on your real edge cases before any invoice is
                  issued.
                </p>
                <p className="text-xs leading-relaxed text-ink-secondary">
                  Test both live branded workbenches now and request a Free
                  3-Min File Teardown (no call required) on one anonymized file
                  at €0. Every paid SOW includes HTTPS staging verification with
                  a pre-IP-transfer 5-business-day cure period and 100% refund
                  gate on undelivered work if we miss the agreed date.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/#book"
                  className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-recessed motion-reduce:transition-none"
                >
                  <span>Request Free 3-Min Teardown</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/sow-preview/"
                  className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-accent underline decoration-rule-strong underline-offset-4 hover:text-accent-hover hover:decoration-accent"
                >
                  <span>Preview Redacted SOW</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3 rounded-sm border border-rule bg-sheet p-5">
              <div className="space-y-1.5">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
                  Consultancy Multi-Client Rollout · €0 Royalties
                </p>
                <p className="font-sans text-sm font-semibold text-ink">
                  Deploy dedicated portals across your advisory client roster.
                </p>
                <p className="text-xs leading-relaxed text-ink-secondary">
                  Serve unlimited EU importers through your own firm portal with
                  €0 ongoing royalties. Need isolated client-branded domains for
                  key enterprise retainers? Spin up additional standalone client
                  domains for{" "}
                  <strong className="font-mono font-semibold text-ink">
                    €750–€950
                  </strong>{" "}
                  per extra domain.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/scope/?buyer=consultancy&tier=dual"
                  className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-recessed motion-reduce:transition-none"
                >
                  <span>Scope Consultancy Rollout</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* Billing Footer (3 crisp scannable lines) */}
          <div className="mt-5 space-y-1.5 border-t border-rule pt-4 font-mono text-xs leading-relaxed text-ink-muted">
            <p className="text-ink-secondary">
              One 100% upfront EUR invoice per signed SOW (5 business days
              single / 7–10 business days dual / 3–4 weeks multi-workspace from
              SOW, cleared Wise EUR transfer, and intake assets; priority 48–72h
              fast-track &amp; 24h rescue options above) · 30-day bug-fix window
              · on-time staging refund safeguard · optional €
              {fmt(pricing.maintenancePerUpdate)}/update or €
              {fmt(pricing.maintenanceHourly)}/hr blocks.
            </p>
            <p>
              {siteConfig.paymentNote} {siteConfig.vatNote}
            </p>
            <p className="text-brass">
              {siteConfig.availabilityLabel} · Multi-office rollouts &amp;
              partner introductions welcome (ask during your review).
            </p>
          </div>

          {/* Asymmetric 4/8 Commercial FAQ (6 questions) */}
          <div
            id="faq"
            className="scroll-mt-20 mt-14 grid grid-cols-1 gap-8 border-t border-rule pt-14 lg:grid-cols-12"
          >
            <div className="space-y-3 lg:col-span-4">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
                Frequently asked
              </p>
              <h2 className="font-display text-2xl font-normal leading-tight text-ink sm:text-[1.75rem]">
                Technical, GDPR, maintenance, and regulatory boundaries.
              </h2>
              <p className="text-sm leading-relaxed text-ink-secondary">
                Need formal terms or a printable privacy summary for your
                managing partner?
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1 font-mono text-xs">
                <Link
                  href="/trust/"
                  className="text-accent underline decoration-rule-strong underline-offset-4 hover:decoration-accent"
                >
                  Trust &amp; DPO Hub
                </Link>
                <Link
                  href="/legal/#terms"
                  className="text-accent underline decoration-rule-strong underline-offset-4 hover:decoration-accent"
                >
                  Terms &amp; Scope
                </Link>
                <Link
                  href="/legal/#privacy"
                  className="text-accent underline decoration-rule-strong underline-offset-4 hover:decoration-accent"
                >
                  Privacy &amp; GDPR
                </Link>
              </div>
            </div>
            <div className="lg:col-span-8">
              <FaqAccordion items={FAQS} />
            </div>
          </div>

          {/* Compact 2-Card EUDR & PPWR Reference Guides Strip */}
          <div className="mt-10 grid grid-cols-1 gap-px border border-rule bg-rule md:grid-cols-2">
            <Link
              href="/guides/#eudr-faq"
              className="group flex items-center justify-between gap-4 bg-sheet p-5 transition-colors hover:bg-paper motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
            >
              <div className="min-w-0 space-y-1">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-brass">
                  Regulatory Guide · Reg. (EU) 2023/1115
                </p>
                <p className="font-display text-lg font-normal text-ink group-hover:text-accent">
                  EUDR Essentials (11 plain-English Q&amp;As)
                </p>
                <p className="text-xs text-ink-secondary">
                  Deadlines, Annex I scope updates, sanctions, DDS batching &amp;
                  certification rules as of Dec 2026.
                </p>
              </div>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent motion-reduce:transition-none"
                aria-hidden="true"
              />
            </Link>

            <Link
              href="/guides/#ppwr-faq"
              className="group flex items-center justify-between gap-4 bg-sheet p-5 transition-colors hover:bg-paper motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
            >
              <div className="min-w-0 space-y-1">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-brass">
                  Regulatory Guide · Reg. (EU) 2025/40
                </p>
                <p className="font-display text-lg font-normal text-ink group-hover:text-accent">
                  PPWR Essentials (11 Q&amp;As + .ics Deadlines &amp; Annex VIII
                  Checklist)
                </p>
                <p className="text-xs text-ink-secondary">
                  PFAS/heavy-metal limits, Art. 12(9) EPR logos, downloadable
                  2026–2030 calendar &amp; blank checklist.
                </p>
              </div>
              <ArrowRight
                className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent motion-reduce:transition-none"
                aria-hidden="true"
              />
            </Link>
          </div>

          {/* Subtle Deep-Dive Guides & Reference Tools Links */}
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-sm border border-rule bg-sheet px-4 py-3 font-mono text-xs text-ink-muted">
            <span className="uppercase tracking-[0.08em] text-brass">
              Technical References:
            </span>
            <Link
              href="/eudr/taric-checker/"
              className="text-ink-secondary underline decoration-rule-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent motion-reduce:transition-none"
            >
              EUDR TARIC Checker
            </Link>
            <Link
              href="/eudr/errors/area-string-type/"
              className="text-ink-secondary underline decoration-rule-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent motion-reduce:transition-none"
            >
              TRACES Error Fixes
            </Link>
            <Link
              href="/compare/liveeo-tradeaware-vs-self-hosted/"
              className="text-ink-secondary underline decoration-rule-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent motion-reduce:transition-none"
            >
              LiveEO vs. Self-Hosted
            </Link>
            <Link
              href="/sow-preview/"
              className="text-ink-secondary underline decoration-rule-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent motion-reduce:transition-none"
            >
              Redacted SOW
            </Link>
            <Link
              href="/guides/eudr-traces-nt-geojson-errors/"
              className="text-ink-secondary underline decoration-rule-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent motion-reduce:transition-none"
            >
              TRACES NT GeoJSON Guide
            </Link>
            <Link
              href="/guides/ppwr-article-16-annex-viii-guide/"
              className="text-ink-secondary underline decoration-rule-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent motion-reduce:transition-none"
            >
              PPWR Art. 16 &amp; Annex VIII
            </Link>
            <Link
              href="/ppwr/art-12-9-checker/"
              className="text-ink-secondary underline decoration-rule-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent motion-reduce:transition-none"
            >
              PPWR Art. 12(9) Checker
            </Link>
            <Link
              href="/guides/self-hosted-vs-saas-eudr-ppwr/"
              className="text-ink-secondary underline decoration-rule-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent motion-reduce:transition-none"
            >
              Self-Hosted vs. SaaS TCO
            </Link>
          </div>

          {/* Server-rendered Primary Legal Sources Drawer (0 KB client JS) */}
          <div className="mt-8">
            <RegulatorySourcesDrawer domain="both" />
          </div>
        </div>
      </section>

      {/* Band 8: Full-Bleed Obsidian Closing Band (Final Band Above Footer) */}
      <div className="bg-obsidian text-obsidian-ink">
        <ProofAndWalkthrough variant="dark" />

        <section
          id="book"
          className="cv-deferred-section scroll-mt-20 border-t border-obsidian-rule bg-obsidian bg-graticule-dark text-obsidian-ink"
        >
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
              <div className="space-y-4 lg:col-span-5">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass-light">
                  § 07 · {siteConfig.availabilityLabel}
                </p>
                <h2 className="font-display text-3xl font-normal leading-tight tracking-[-0.015em] text-obsidian-ink sm:text-4xl">
                  Free Annotated Teardown Pack (No Call Required).
                </h2>
                <p className="max-w-xl text-sm leading-relaxed text-obsidian-muted sm:text-base">
                  Send your EUDR GeoJSON or PPWR Art. 16 edge case for a Free
                  Annotated Teardown Pack (written findings + branded preview
                  screenshots on your anonymized file), or switch tabs to pick a
                  live 15-minute CET review call. Every full build includes
                  staging verification prior to full ownership handoff.
                </p>
                <p className="border-l-2 border-brass-light pl-3 text-xs leading-relaxed text-obsidian-ink/90">
                  Async teardown delivers written findings and branded preview
                  screenshots on your anonymized file in your brand palette
                  within 1 business day by our Finland/Thailand engineers. Strip
                  supplier or farmer PII locally first with the{" "}
                  <Link
                    href="/trust/#pii-shield"
                    className="font-mono text-obsidian-link underline decoration-obsidian-rule underline-offset-2 hover:text-obsidian-ink"
                  >
                    Browser PII Anonymizer
                  </Link>
                  .
                </p>
                <div className="flex items-start gap-3 rounded-sm border border-obsidian-rule bg-obsidian-raised/70 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/founder-thanavit.webp"
                    alt="Thanavit Thongsodsaeng, Founder of Cronvis"
                    width={40}
                    height={40}
                    loading="eager"
                    decoding="sync"
                    className="h-10 w-10 shrink-0 rounded-full border border-obsidian-rule object-cover"
                  />
                  <p className="min-w-0 text-xs leading-relaxed text-obsidian-ink/90">
                    Reviewed within 1 business day by{" "}
                    <strong className="font-semibold text-obsidian-ink">
                      {siteConfig.founderName}
                    </strong>{" "}
                    (optional 15-min Teams or Google Meet engineer verification
                    call available on request before any invoice).{" "}
                    {siteConfig.socials.linkedin && (
                      <a
                        href={siteConfig.socials.linkedin}
                        target="_blank"
                        rel="noopener noreferrer me"
                        className="font-mono text-obsidian-link underline decoration-obsidian-rule underline-offset-2 hover:text-obsidian-ink"
                      >
                        LinkedIn
                      </a>
                    )}
                  </p>
                </div>
                <p className="font-mono text-xs text-obsidian-muted">
                  1-business-day reply SLA · {siteConfig.timezoneLabel}
                </p>
                {!emailIsPlaceholder && (
                  <p className="pt-1">
                    <a
                      href={`mailto:${siteConfig.email}?subject=${encodeURIComponent(
                        "Free Annotated Teardown Pack: Cronvis",
                      )}`}
                      className="inline-flex items-center gap-2 font-mono text-xs text-obsidian-link underline decoration-obsidian-rule underline-offset-4 hover:text-obsidian-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link rounded-xs"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{siteConfig.email}</span>
                    </a>
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-obsidian-rule pt-4 font-mono text-xs">
                  <Link
                    href="/scope/"
                    className="text-obsidian-link underline decoration-obsidian-rule underline-offset-4 hover:text-obsidian-ink"
                  >
                    Scope Estimator
                  </Link>
                  <Link
                    href="/sow-preview/"
                    className="text-obsidian-link underline decoration-obsidian-rule underline-offset-4 hover:text-obsidian-ink"
                  >
                    Redacted SOW
                  </Link>
                  <Link
                    href="/brief/"
                    className="text-obsidian-link underline decoration-obsidian-rule underline-offset-4 hover:text-obsidian-ink"
                  >
                    1-Page Partner Brief
                  </Link>
                  <Link
                    href="/legal/#privacy"
                    className="text-obsidian-link underline decoration-obsidian-rule underline-offset-4 hover:text-obsidian-ink"
                  >
                    Privacy &amp; GDPR
                  </Link>
                  <Link
                    href="/guides/"
                    className="text-obsidian-link underline decoration-obsidian-rule underline-offset-4 hover:text-obsidian-ink"
                  >
                    EUDR &amp; PPWR Guides
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 lg:pl-4">
                <CalendarBookingWidget />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
