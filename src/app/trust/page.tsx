import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  FileCode2,
  Lock,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CopyButton } from "@/components/CopyButton";
import { DeliveredPortalTour } from "@/components/DeliveredPortalTour";
import { PrintPageButton } from "@/components/PrintPageButton";
import { TrustPiiShield } from "@/components/TrustPiiShield";
import { TrustZeroEgressSelfTest } from "@/components/TrustZeroEgressSelfTest";
import { siteConfig } from "@/config/site";
import {
  buildArticleJsonLd,
  buildPageMetadata,
  serializeJsonLd,
} from "@/lib/seo";

const PAGE_PATH = "/trust/";
const PAGE_TITLE = "Trust, Security & Zero-Egress Verification";
const PAGE_DESCRIPTION =
  "Verify Cronvis zero-egress portals in 60s: live 0-byte test, CycloneDX SBOM, offline SHA-256 specimen ZIP, 25-Q DPO pack, and PII anonymizer.";
const VERIFIED_DATE = "23 Dec 2026";

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: PAGE_PATH,
  ogImage: "/images/self-hosted-vs-saas-architecture.png",
  ogImageAlt:
    "Cronvis zero-egress self-hosted compliance portal verification hub with live 0-byte test, CycloneDX SBOM, offline SHA-256 specimen ZIP, and 25-question DPO pack",
  ogType: "article",
  publishedTime: "2026-12-23",
  modifiedTime: "2026-12-23",
});

const DPO_QUESTIONS: ReadonlyArray<{
  num: number;
  area: string;
  question: string;
  answer: string;
}> = [
  {
    num: 1,
    area: "Certifications",
    question: "Do you hold ISO 27001 or SOC 2 Type II?",
    answer:
      "No. Cronvis is a small independent engineering studio without ISO 27001 or SOC 2 Type II certification. Default static portals remove vendor cloud custody completely (0 B uploaded; client owns repo and hosting).",
  },
  {
    num: 2,
    area: "Hosting Model",
    question: "Where is client compliance data processed and stored?",
    answer:
      "Strictly inside the end user's local browser RAM (plus optional browser localStorage capped at 512 KiB for session continuity). Nothing is sent to Cronvis servers.",
  },
  {
    num: 3,
    area: "Sub-Processors",
    question: "Which sub-processors handle supplier data?",
    answer:
      "None on the software side for default static builds. Your organization holds its own hosting relationship (e.g., Cloudflare Pages or an EU VPS) solely for static asset delivery and transient HTTP access logs.",
  },
  {
    num: 4,
    area: "GDPR Art. 28 DPA",
    question: "Is a software-vendor DPA required?",
    answer:
      "For default static browser-only deployments, Cronvis neither accesses nor processes personal data at runtime, so no runtime software-vendor Art. 28 DPA is typically required (confirm with your DPO; infrastructure DPA sits with your static host).",
  },
  {
    num: 5,
    area: "International Transfers",
    question: "Does supplier data cross outside the EEA?",
    answer:
      "No application data leaves the user's browser. Static hosting location is chosen directly by the client (e.g., Hetzner Germany/Finland or Cloudflare EU-edge configuration).",
  },
  {
    num: 6,
    area: "Data Minimization",
    question: "Is PII anonymization available prior to sharing samples?",
    answer:
      "Yes. Built-in browser anonymization strips names, emails, phones, tax IDs, and addresses into opaque SUP-001 / PLOT-001 aliases with a local-only re-hydration CSV.",
  },
  {
    num: 7,
    area: "Encryption in Transit",
    question: "How is static delivery encrypted?",
    answer:
      "HTTPS / TLS 1.2+ enforced via client host and Strict-Transport-Security: max-age=31536000; includeSubDomains.",
  },
  {
    num: 8,
    area: "Encryption at Rest",
    question: "How is backend database data encrypted at rest?",
    answer:
      "N/A for default static builds (no backend database). For optional EU-DB multi-workspace builds, disk/DB encryption is configured inside the client's EU cloud tenant.",
  },
  {
    num: 9,
    area: "Authentication",
    question: "How do users authenticate to the portal?",
    answer:
      "Default static app contains no built-in credential store; protect analyst instances at the edge via Cloudflare Zero Trust Access (SSO / email OTP) or Nginx BasicAuth / VPN / IP allowlist.",
  },
  {
    num: 10,
    area: "Authorization / RBAC",
    question: "Does the app enforce multi-tenant RBAC?",
    answer:
      "Not in static single-tenant mode. Multi-tenant RBAC requires the optional custom EU-DB multi-workspace architecture.",
  },
  {
    num: 11,
    area: "Audit Integrity",
    question: "How are exported compliance packs protected against tampering?",
    answer:
      "Every Combined Compliance ZIP automatically includes AUDIT_MANIFEST.sha256.json (native Web Crypto SHA-256 per file) and VERIFY_AUDIT_PACK.html (zero-network offline verifier).",
  },
  {
    num: 12,
    area: "Cookies & Tracking",
    question: "Does the client portal set cookies or load third-party trackers?",
    answer:
      "No. Zero cookies, zero Google/Meta tags, zero analytics beacons, zero external fonts, and zero external map-tile calls in client-delivered portals.",
  },
  {
    num: 13,
    area: "CSP / Isolation",
    question: "How is outbound exfiltration blocked?",
    answer:
      "HTTP Content-Security-Policy enforces connect-src 'self', form-action 'self', img-src 'self' data: blob:, object-src 'none', and frame-ancestors 'none' (see honest 'unsafe-inline' note below).",
  },
  {
    num: 14,
    area: "Code Ownership",
    question: "Who owns the source code and can it be audited?",
    answer:
      "100% client ownership of custom deliverables upon acceptance and payment, delivered in unobfuscated TypeScript to the client's private repository (no vendor lock-in or escrow needed).",
  },
  {
    num: 15,
    area: "Supply Chain / SBOM",
    question: "Can you provide a machine-readable SBOM?",
    answer:
      "Yes. Download our CycloneDX 1.5 JSON SBOM directly above (474 locked npm components, 39 required runtime packages, 8 direct runtime deps, SHA-512 SRI hashes).",
  },
  {
    num: 16,
    area: "Secure SDLC",
    question: "What automated checks run before release?",
    answer:
      "npm run check:config (branding/leak gate), npm run typecheck, npm run lint, npm run test:engines (7 deterministic engine suites), npm run build, and npm run smoke:live.",
  },
  {
    num: 17,
    area: "CVEs / Dependencies",
    question: "How are vulnerabilities in npm packages handled?",
    answer:
      "Minimal direct runtime dependencies (next, react, react-dom, lucide-react, jszip, @turf/area, @turf/helpers, @turf/kinks). Clients run npm audit / Dependabot / Renovate directly in their repo.",
  },
  {
    num: 18,
    area: "Patching & Upgrades",
    question: "How are upstream bug fixes applied safely?",
    answer:
      "Via scripts/apply-upstream-patch.mjs, which backs up replaced files and protects portal.config.ts, public/_headers, CSS brand tokens, and deployment config from overwrite.",
  },
  {
    num: 19,
    area: "Logging & Retention",
    question: "Does Cronvis retain logs of user uploads or validation runs?",
    answer:
      "No. Zero telemetry or upload logging exists. Optional browser localStorage snapshots (capped at 512 KiB) can be wiped in 1 click inside the portal settings.",
  },
  {
    num: 20,
    area: "Incident Response",
    question: "What happens if a bug or vulnerability is reported?",
    answer:
      "30-calendar-day post-handoff warranty covers specification defects. Because zero backend or multi-tenant data sits with Cronvis, a flaw in one deployment cannot expose another client's data.",
  },
  {
    num: 21,
    area: "Disclosure",
    question: "How should security findings be reported?",
    answer:
      "Via the technical contact in the signed SOW or security contact published at /.well-known/security.txt. Clients control their own repository permissions immediately post-handoff.",
  },
  {
    num: 22,
    area: "Business Continuity",
    question: "What happens if Cronvis ceases operations?",
    answer:
      "Zero service disruption. Portals run independently on your own domain/host using standard open-source React/Next.js tooling with no phone-home license checks.",
  },
  {
    num: 23,
    area: "Penetration Testing",
    question: "Do you commission annual third-party pentests?",
    answer:
      "No. Not commissioned on the studio baseline; clients receive full static source code and may run SAST/DAST or pentests directly inside their own environment before go-live.",
  },
  {
    num: 24,
    area: "AI Usage / EU AI Act",
    question: "Does the portal run ML/LLM inference or autonomous verdicts?",
    answer:
      "No. All 29 EUDR and 10 PPWR checks are strictly deterministic TypeScript rules (zero LLM calls, zero external AI APIs, zero automated compliance verdicts).",
  },
  {
    num: 25,
    area: "NIS2 Fit",
    question: "How does this support client NIS2 supply-chain risk management?",
    answer:
      "Eliminates SaaS multi-tenant blast radius, minimizes runtime dependencies, ships SBOM + reproducible build + SHA-256 export manifests, and keeps infrastructure inside your EU perimeter.",
  },
];

const QA_SUITES: ReadonlyArray<{
  id: string;
  suite: string;
  verifiedCoverage: string;
}> = [
  {
    id: "1/7",
    suite: "EUDR Core (29 Rules)",
    verifiedCoverage:
      "Raw 6-decimal trailing-zero preservation, scientific-notation expansion, refusal to zero-pad <6-dec GPS pins, bowtie SELF_INTERSECTION & INTERIOR_HOLE blocks, Type I <=18 MiB splitter & manifest schema.",
  },
  {
    id: "2/7",
    suite: "Binary .shp.zip Round-Trip",
    verifiedCoverage:
      "SHP-01..03 Polygons, .shx index & UTF-8 .cpg verification, non-WGS84 projected UTM .prj warning trigger, and Windows-1252 .dbf accent decoding (Sao Paulo / Munster) without .cpg.",
  },
  {
    id: "3/7",
    suite: "Binary .kmz Round-Trip",
    verifiedCoverage:
      "KMZ decompression and placemarks parsing into validated WGS 84 plot records.",
  },
  {
    id: "4/7",
    suite: "Platform Mapper & Emails",
    verifiedCoverage:
      "<=10 MB TradeAware chunk splitting, negative-coordinate-safe CSV formula-injection neutralization (=, +, -, @), EU semicolon/comma-decimal CSV parsing, custom header mapping, and distinct EN/DE/FR/NL rejection emails.",
  },
  {
    id: "5/7",
    suite: "PPWR Engine & Combined ZIP",
    verifiedCoverage:
      "Track A vs. Track B signature locking, Art. 12(9) flag, empty virgin CN 4819 EUDR alert, exact 42-col batch CSV, EU comma-decimal HM (>100 mg/kg) & TF (>50 mg/kg), strict JSON import validation, 512 KiB quota cap, AUDIT_MANIFEST.sha256.json & VERIFY_AUDIT_PACK.html hash verification.",
  },
  {
    id: "6/7",
    suite: "Localization Parity",
    verifiedCoverage:
      "Exact structural leaf-string parity check across all 4 portal locales (EN, DE, FR, NL).",
  },
  {
    id: "7/7",
    suite: "Browser PII Anonymizer",
    verifiedCoverage:
      "SUP-001 / PLOT-001 pseudonymization, byte-exact 6-decimal coordinate preservation, inline phone/email redaction, and lookup CSV re-hydration round-trip.",
  },
];

const PAYMENT_STEPS: ReadonlyArray<{
  step: string;
  title: string;
  detail: string;
}> = [
  {
    step: "01",
    title: "Anonymized Teardown & Live Preview (€0)",
    detail:
      "Inspect your branded ?brand= preview, run the 0-byte self-test on this page, download the offline SHA-256 specimen ZIP, or request a 3-min async teardown using PII-stripped data.",
  },
  {
    step: "02",
    title: "Signed 1-Page Fixed-Fee SOW (AC-01 to AC-05)",
    detail:
      "Locks exact scope, delivery window, zero-egress requirement, white-label purity (AC-01), and acceptance criteria before any invoice is issued.",
  },
  {
    step: "03",
    title: "SEPA VoP (EU 2024/886) Pre-Wire Verification",
    detail:
      "Every EUR Wise bank transfer invoice includes exact legal payee holder wording plus a Wise Account Ownership PDF so your AP team resolves Confirmation of Payee checks before wiring.",
  },
  {
    step: "04",
    title: "Live HTTPS Staging & Pre-IP-Transfer Cure / Refund Gate",
    detail:
      "Test AC-01..AC-05 on a private HTTPS staging link. If staging shows a verified material defect uncured after 5 business days prior to repository & IP transfer, cancel for a 100% refund.",
  },
  {
    step: "05",
    title: "Private GitHub Repository & IP Transfer",
    detail:
      "Receive 100% unobfuscated TypeScript source ownership, run npm run check:config && npm run test:engines yourself, and deploy on your own domain with 30-day defect warranty.",
  },
];

const DOWNLOAD_CARDS: ReadonlyArray<{
  filename: string;
  href: string;
  sizeNote: string;
  badge: string;
  summary: string;
}> = [
  {
    filename: "nordhafen-portal-sbom.cyclonedx.json",
    href: "/trust/nordhafen-portal-sbom.cyclonedx.json",
    sizeNote: "385 KB · CycloneDX 1.5 JSON",
    badge: "474 Locked Components · 8 Direct Deps",
    summary:
      "Full SHA-512 SRI dependency bill of materials from our reference portal (39 required runtime, 98 optional platform binaries, 337 dev-only). Zero telemetry, AI, or map-tile SDKs.",
  },
  {
    filename: "cronvis-synthetic-audit-specimen.zip",
    href: "/trust/cronvis-synthetic-audit-specimen.zip",
    sizeNote: "Deterministic ZIP · 6 Entries",
    badge: "Offline SHA-256 Verifier",
    summary:
      "Extract, turn Wi-Fi off, and open VERIFY_AUDIT_PACK.html directly from disk (file://) to confirm green SHA-256 matches on 5 synthetic EUDR plots and 2 PPWR Annex VII samples. Zero proprietary source code.",
  },
  {
    filename: "Dockerfile",
    href: "/trust/Dockerfile",
    sizeNote: "973 B · nginx:1.27-alpine",
    badge: "0 Node.js Runtime",
    summary:
      "Multi-stage container build serving strictly compiled static HTML/CSS/JS/SVG from /usr/share/nginx/html with a built-in container healthcheck.",
  },
  {
    filename: "nginx.conf",
    href: "/trust/nginx.conf",
    sizeNote: "3.7 KB · 8 Security Headers",
    badge: "GET/HEAD/OPTIONS Only",
    summary:
      "Hardened EU VPS / Hetzner Nginx config mirroring strict connect-src 'self', HSTS, X-Frame-Options DENY, and optional BasicAuth / IP allowlist examples.",
  },
  {
    filename: "_headers.txt",
    href: "/trust/_headers.txt",
    sizeNote: "967 B · Cloudflare Pages",
    badge: "Zero-Tag Portal CSP",
    summary:
      "Exact HTTP response-header manifest deployed on client-owned Cloudflare Pages portals (rename to _headers inside public/).",
  },
  {
    filename: "DEPLOY_CF_ACCESS.md",
    href: "/trust/DEPLOY_CF_ACCESS.md",
    sizeNote: "3.1 KB · Step-by-Step Guide",
    badge: "SSO / Email-OTP Edge Gate",
    summary:
      "Checklist covering pre-deploy release gates, Cloudflare Pages deployment, custom domain TLS Full (strict), and Zero Trust Access policies.",
  },
];

const SECURITY_HEADERS_TABLE: ReadonlyArray<{
  header: string;
  value: string;
  purpose: string;
}> = [
  {
    header: "Content-Security-Policy",
    value:
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
    purpose:
      "Blocks third-party network egress (fetch, XHR, WebSocket, beacons), form exfiltration, plug-ins, and framing.",
  },
  {
    header: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains",
    purpose: "Enforces HTTPS for 12 months across portal subdomains.",
  },
  {
    header: "X-Robots-Tag",
    value: "noindex, nofollow",
    purpose: "Prevents search engines from indexing internal compliance portals.",
  },
  {
    header: "X-Frame-Options",
    value: "DENY",
    purpose: "Legacy clickjacking protection alongside frame-ancestors 'none'.",
  },
  {
    header: "X-Content-Type-Options",
    value: "nosniff",
    purpose: "Disables browser MIME-type sniffing.",
  },
  {
    header: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
    purpose: "Limits outbound referrer metadata leakage.",
  },
  {
    header: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    purpose: "Denies unneeded browser hardware APIs.",
  },
  {
    header: "X-Permitted-Cross-Domain-Policies",
    value: "none",
    purpose: "Blocks cross-domain policy loading.",
  },
];

export default function TrustPage() {
  const baseUrl = siteConfig.domain.replace(/\/$/, "");

  const webPageJsonLd = serializeJsonLd({
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: `${baseUrl}${PAGE_PATH}`,
    dateModified: "2026-12-23",
    publisher: {
      "@id": `${baseUrl}/#organization`,
    },
  });

  const articleJsonLd = buildArticleJsonLd({
    headline: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: PAGE_PATH,
    image: `${baseUrl}/images/self-hosted-vs-saas-architecture.png`,
    datePublished: "2026-12-23",
    dateModified: "2026-12-23",
    about: [
      "Zero-Egress Software Architecture",
      "CycloneDX SBOM",
      "GDPR Data Minimization",
      "NIS2 Supply-Chain Security",
      "Content Security Policy",
    ],
    type: "TechArticle",
  });

  return (
    <div className="bg-paper text-ink">
      <div className="cv-reading-progress no-print" aria-hidden="true" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: webPageJsonLd }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: articleJsonLd }}
      />

      <article className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: "Trust & Security", path: PAGE_PATH },
          ]}
        />

        <header className="mt-6 border-b border-rule pb-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
              <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Public DPO &amp; AppSec Hub · Last verified: {VERIFIED_DATE}</span>
            </p>
            <PrintPageButton label="Print DPO Pack (A4)" />
          </div>

          <h1 className="mt-3 font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            Trust, Security &amp; Zero-Egress Verification
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-ink-secondary">
            Verify our architecture directly in under 60 seconds instead of
            relying on marketing promises or NDAs. Run a live 0-byte egress
            self-test, scan our CycloneDX 1.5 SBOM, verify an offline SHA-256
            specimen ZIP with Wi-Fi off, strip PII before sharing samples, and
            print our complete 25-question DPO specification.
          </p>

          {/* Explicit honesty banner (no ISO 27001 / SOC 2 claims) */}
          <div className="mt-5 flex items-start gap-2.5 rounded-sm border border-status-fix-border bg-status-fix-bg/65 px-4 py-3 text-xs leading-relaxed text-ink">
            <ShieldAlert
              className="mt-0.5 h-4 w-4 shrink-0 text-brass"
              aria-hidden="true"
            />
            <p>
              <strong className="font-semibold">Honest Certification Status:</strong>{" "}
              Cronvis is not ISO 27001 or SOC 2 certified because we deliver
              self-hosted, client-side static portals rather than operating a
              multi-tenant cloud SaaS. Engineering architecture documentation
              only, not legal advice or a DPIA verdict.
            </p>
          </div>

          {/* Section jump bar */}
          <nav
            aria-label="Trust page sections"
            className="no-print mt-5 flex flex-wrap gap-2 font-mono text-[11px]"
          >
            {[
              { href: "#self-test", label: "01. 0-Byte Self-Test" },
              { href: "#downloads", label: "02. SBOM & Downloads" },
              { href: "#deliverable-tour", label: "03. 4-Step Portal Tour" },
              { href: "#dpo-spec", label: "04. 25-Q DPO Pack" },
              { href: "#pii-shield", label: "05. PII Anonymizer" },
              { href: "#qa-ledger", label: "06. 7/7 QA Ledger" },
              { href: "#payment-safety", label: "07. Payment Safety" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-sm border border-rule bg-sheet px-2.5 py-1.5 text-ink-secondary transition-colors hover:border-rule-strong hover:text-accent motion-reduce:transition-none"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </header>

        {/* Section 1: Live 0-Byte Egress Self-Test */}
        <section
          id="self-test"
          className="mt-10 scroll-mt-20 space-y-4"
          aria-labelledby="self-test-heading"
        >
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-brass">
              Section 01 · Live Browser Proof
            </p>
            <h2
              id="self-test-heading"
              className="mt-1.5 font-display text-2xl font-medium tracking-tight text-ink"
            >
              60-Second 0-Byte Egress Self-Test
            </h2>
          </div>
          <TrustZeroEgressSelfTest />
        </section>

        {/* Section 2: Direct Public Downloads */}
        <section
          id="downloads"
          className="mt-14 scroll-mt-20 space-y-5 border-t border-rule pt-10"
          aria-labelledby="downloads-heading"
        >
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-brass">
              Section 02 · Direct Static Artifacts (0 B JS)
            </p>
            <h2
              id="downloads-heading"
              className="mt-1.5 font-display text-2xl font-medium tracking-tight text-ink"
            >
              Inspectable SBOM, Offline Specimen ZIP &amp; Hardened Deploy Files
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-secondary">
              Hand these public, non-proprietary files straight to your IT
              Security, AppSec, or DevOps team before booking a call. Zero
              proprietary EUDR/PPWR validation source code is exposed.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {DOWNLOAD_CARDS.map((card) => (
              <div
                key={card.filename}
                className="flex min-w-0 flex-col justify-between rounded-sm border border-rule bg-sheet p-4 sm:p-5"
              >
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-xs border border-status-pass-border bg-status-pass-bg px-2 py-0.5 font-mono text-[10px] font-semibold text-status-pass">
                      {card.badge}
                    </span>
                    <span className="font-mono text-[10px] text-ink-muted">
                      {card.sizeNote}
                    </span>
                  </div>
                  <p className="flex items-center gap-1.5 break-all font-mono text-xs font-semibold text-ink">
                    <FileCode2
                      className="h-3.5 w-3.5 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span>{card.filename}</span>
                  </p>
                  <p className="text-xs leading-relaxed text-ink-secondary">
                    {card.summary}
                  </p>
                </div>
                <div className="mt-4">
                  <a
                    href={card.href}
                    download={card.filename}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-3.5 py-2 font-mono text-[11px] font-semibold text-ink transition-colors hover:bg-recessed motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Download {card.filename}</span>
                  </a>
                </div>
              </div>
            ))}
          </div>

          {/* Ready-to-paste AppSec scanner commands */}
          <div className="space-y-3 rounded-sm border border-rule bg-obsidian p-4 text-obsidian-ink sm:p-5">
            <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-brass-light">
              Scan Our Reference SBOM With Your Own Vulnerability Tooling
            </p>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="min-w-0 space-y-2 rounded-sm border border-obsidian-rule bg-obsidian-raised p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-obsidian-muted">
                    Aqua Trivy
                  </span>
                  <CopyButton
                    text="trivy sbom nordhafen-portal-sbom.cyclonedx.json"
                    label="Copy"
                    copiedLabel="Copied"
                    variant="dark"
                    className="px-2.5 py-1 text-[10.5px]"
                  />
                </div>
                <pre className="overflow-x-auto font-mono text-[11px] text-obsidian-ink">
                  trivy sbom nordhafen-portal-sbom.cyclonedx.json
                </pre>
              </div>
              <div className="min-w-0 space-y-2 rounded-sm border border-obsidian-rule bg-obsidian-raised p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-obsidian-muted">
                    Anchore Grype
                  </span>
                  <CopyButton
                    text="grype sbom:./nordhafen-portal-sbom.cyclonedx.json"
                    label="Copy"
                    copiedLabel="Copied"
                    variant="dark"
                    className="px-2.5 py-1 text-[10.5px]"
                  />
                </div>
                <pre className="overflow-x-auto font-mono text-[11px] text-obsidian-ink">
                  grype sbom:./nordhafen-portal-sbom.cyclonedx.json
                </pre>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Inside a Delivered Portal (4-Step Real Screenshot Tour) */}
        <DeliveredPortalTour
          kicker="Section 03 · Real Reference Deliverable"
          className="mt-14 border-t border-rule pt-10"
        />

        {/* Section 4: Full Printable 25-Question DPO Pack */}
        <section
          id="dpo-spec"
          className="mt-14 scroll-mt-20 space-y-6 border-t border-rule pt-10"
          aria-labelledby="dpo-spec-heading"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-brass">
                Section 04 · Printable DPO Architecture Pack
              </p>
              <h2
                id="dpo-spec-heading"
                className="mt-1.5 font-display text-2xl font-medium tracking-tight text-ink"
              >
                25-Question NIS2 / ISO 27001 / SIG-Lite Vendor Specification
              </h2>
            </div>
            <PrintPageButton label="Print / Save PDF" />
          </div>

          {/* Data-flow diagram */}
          <div className="min-w-0 rounded-sm border border-rule bg-sheet p-4">
            <p className="mb-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-secondary">
              Client-Delivered Static Portal Data-Flow Boundary
            </p>
            <pre className="overflow-x-auto rounded-xs border border-rule-subtle bg-paper p-3.5 font-mono text-[10.5px] leading-relaxed text-ink">
{`+-------------------------------------------------------------------+
| CLIENT STATIC HOST (Cloudflare Pages + Access OR EU VPS / Nginx)  |
|   Serves static HTML / CSS / JS / .woff2 / SVG + HTTP _headers    |
|   Receives supplier files / GPS / BOMs?  NO (0 B)                 |
+-------------------------------------------------------------------+
                                |
                                | HTTPS TLS 1.2/1.3 (HSTS 12 mo)
                                v
+-------------------------------------------------------------------+
| USER BROWSER (Isolated RAM Execution · connect-src 'self')        |
|   [1] Drop GeoJSON / .shp.zip / .kmz / CSV / PPWR JSON            |
|   [2] Optional PII Anonymizer (SUP-001 / PLOT-001 + local CSV)    |
|   [3] 29 EUDR + 10 PPWR deterministic validation rules            |
|   [4] Pure-SVG zero-tile geometry inspector                       |
|   [5] Local ZIP + SHA-256 AUDIT_MANIFEST + VERIFY_AUDIT_PACK.html |
|   Outbound compliance payload egress: 0 B (blocked by CSP)        |
+-------------------------------------------------------------------+`}
            </pre>
          </div>

          {/* Honest 'unsafe-inline' CSP engineering note */}
          <div className="rounded-sm border border-accent/35 border-l-4 border-l-accent bg-accent-soft/40 p-5">
            <h3 className="font-display text-lg font-medium text-ink">
              Honest Engineering Note on Next.js Static Export{" "}
              <code className="rounded-xs bg-sheet px-1.5 py-0.5 font-mono text-xs text-accent">
                script-src &apos;unsafe-inline&apos;
              </code>
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
              Because delivered portals compile with Next.js static export (
              <code className="rounded-xs bg-sheet px-1 py-0.5 font-mono text-[11px]">
                output: &quot;export&quot;
              </code>
              ), there is no per-request server runtime capable of minting
              cryptographic CSP nonces. Static HTML embeds inline hydration
              scripts and styles, which requires{" "}
              <code className="rounded-xs bg-sheet px-1 py-0.5 font-mono text-[11px]">
                &apos;unsafe-inline&apos;
              </code>{" "}
              in <code className="rounded-xs bg-sheet px-1 py-0.5 font-mono text-[11px]">script-src</code> and{" "}
              <code className="rounded-xs bg-sheet px-1 py-0.5 font-mono text-[11px]">style-src</code>.
              Here are the 7 defense-in-depth mitigations that constrain data
              exfiltration inside delivered portals:
            </p>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-ink-secondary">
              <li>
                <strong>Strict <code className="font-mono text-[11px]">connect-src &apos;self&apos;</code></strong>{" "}
                blocks <code className="font-mono text-[11px]">fetch()</code>, XHR, EventSource,{" "}
                <code className="font-mono text-[11px]">sendBeacon()</code>, and WebSockets to third-party origins.
              </li>
              <li>
                <strong><code className="font-mono text-[11px]">form-action &apos;self&apos;</code></strong>{" "}
                prevents HTML form submission to external hosts.
              </li>
              <li>
                <strong><code className="font-mono text-[11px]">img-src &apos;self&apos; data: blob:</code></strong>{" "}
                and <code className="font-mono text-[11px]">font-src &apos;self&apos;</code>{" "}
                block tracking pixels, external map-tile calls, and font beacons.
              </li>
              <li>
                <strong><code className="font-mono text-[11px]">object-src &apos;none&apos;</code>,{" "}
                <code className="font-mono text-[11px]">base-uri &apos;self&apos;</code>, and{" "}
                <code className="font-mono text-[11px]">frame-ancestors &apos;none&apos;</code></strong>{" "}
                remove plug-in execution, base-tag hijacking, and clickjacking.
              </li>
              <li>
                <strong>Zero backend database and zero session/auth cookies</strong>{" "}
                remove persistent server-side credential or customer-data targets.
              </li>
              <li>
                <strong>Safe structured parsing:</strong> CSV/JSON/XML/SHP parsers
                never use <code className="font-mono text-[11px]">eval()</code>; exported CSV cells neutralize spreadsheet formulas.
              </li>
              <li>
                <strong>Optional edge authentication &amp; dynamic nonce path:</strong>{" "}
                Place internal portals behind Cloudflare Zero Trust Access or Nginx
                BasicAuth/VPN; if your policy mandates nonce-only CSP, we can scope
                a dynamic Node.js server build.
              </li>
            </ol>
          </div>

          {/* 8 HTTP Security Headers table */}
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="headers-table-caption"
            className="cv-table-scroll rounded-sm border border-rule bg-sheet"
          >
            <table className="min-w-[680px] w-full border-collapse text-left text-xs">
              <caption
                id="headers-table-caption"
                className="border-b border-rule bg-recessed/70 px-4 py-2.5 text-left font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-secondary"
              >
                8 Enforced HTTP Security Headers (Client-Delivered Portals)
              </caption>
              <thead>
                <tr className="border-b border-rule bg-recessed/40 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-secondary">
                  <th scope="col" className="px-4 py-2.5 font-semibold">Header</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">Value</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule-subtle align-top">
                {SECURITY_HEADERS_TABLE.map((row) => (
                  <tr key={row.header}>
                    <th
                      scope="row"
                      className="px-4 py-2.5 font-mono text-[11px] font-semibold text-accent whitespace-nowrap"
                    >
                      {row.header}
                    </th>
                    <td className="px-4 py-2.5 font-mono text-[10.5px] text-ink break-all">
                      {row.value}
                    </td>
                    <td className="px-4 py-2.5 text-[11px] text-ink-secondary">
                      {row.purpose}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Complete 25-Question DPO table */}
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="dpo-table-caption"
            className="cv-table-scroll rounded-sm border border-rule bg-sheet"
          >
            <table className="min-w-[700px] w-full border-collapse text-left text-xs">
              <caption
                id="dpo-table-caption"
                className="border-b border-rule bg-recessed/70 px-4 py-2.5 text-left font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-secondary"
              >
                25-Question NIS2 / ISO 27001 / SIG-Lite Answers (Verified {VERIFIED_DATE})
              </caption>
              <thead>
                <tr className="border-b border-rule bg-recessed/40 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-secondary">
                  <th scope="col" className="px-3.5 py-2.5 font-semibold">#</th>
                  <th scope="col" className="px-3.5 py-2.5 font-semibold">Control Area</th>
                  <th scope="col" className="px-3.5 py-2.5 font-semibold">Question</th>
                  <th scope="col" className="px-3.5 py-2.5 font-semibold">Factual Answer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule-subtle align-top">
                {DPO_QUESTIONS.map((q) => (
                  <tr key={q.num} className="hover:bg-paper/50">
                    <th
                      scope="row"
                      className="px-3.5 py-2.5 font-mono text-[11px] font-semibold text-ink-muted tabular-nums whitespace-nowrap"
                    >
                      {q.num}
                    </th>
                    <td className="px-3.5 py-2.5 font-mono text-[11px] font-semibold text-accent whitespace-nowrap">
                      {q.area}
                    </td>
                    <td className="px-3.5 py-2.5 text-[11.5px] font-medium text-ink">
                      {q.question}
                    </td>
                    <td className="px-3.5 py-2.5 text-[11.5px] leading-relaxed text-ink-secondary">
                      {q.answer}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 5: Standalone Browser PII Anonymizer */}
        <section
          id="pii-shield"
          className="mt-14 scroll-mt-20 space-y-4 border-t border-rule pt-10"
          aria-labelledby="pii-shield-heading"
        >
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-brass">
              Section 05 · GDPR Data Minimization Before Sharing
            </p>
            <h2
              id="pii-shield-heading"
              className="mt-1.5 font-display text-2xl font-medium tracking-tight text-ink"
            >
              Standalone Browser PII Anonymizer &amp; Local Re-Hydrator
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-secondary">
              Before emailing any supplier GeoJSON sample for a free 3-minute
              teardown or 24h emergency rescue, strip producer names, emails,
              phones, addresses, and tax IDs locally inside your browser tab.
              Keep{" "}
              <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-xs text-ink">
                pii_lookup_LOCAL_ONLY.csv
              </code>{" "}
              strictly on your machine to restore original names after cleanup.
            </p>
          </div>
          <TrustPiiShield />
        </section>

        {/* Section 6: 7/7 Deterministic QA Verification Ledger */}
        <section
          id="qa-ledger"
          className="mt-14 scroll-mt-20 space-y-5 border-t border-rule pt-10"
          aria-labelledby="qa-ledger-heading"
        >
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-brass">
              Section 06 · Reproducible Engineering Rigor
            </p>
            <h2
              id="qa-ledger-heading"
              className="mt-1.5 font-display text-2xl font-medium tracking-tight text-ink"
            >
              Published 7/7 Deterministic QA &amp; Edge-Case Ledger
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-secondary">
              Every reference portal release runs seven automated Node.js engine
              verification suites inside{" "}
              <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-xs text-ink">
                scripts/test-portal-engines.mjs
              </code>
              . Snapshot verified {VERIFIED_DATE}:{" "}
              <strong className="font-semibold text-status-pass">7/7 PASS</strong>.
            </p>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-labelledby="qa-table-caption"
            className="cv-table-scroll rounded-sm border border-rule bg-sheet"
          >
            <table className="min-w-[660px] w-full border-collapse text-left text-xs">
              <caption
                id="qa-table-caption"
                className="border-b border-rule bg-recessed/70 px-4 py-2.5 text-left font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-secondary"
              >
                Reference Portal Automated Test Suites (Verified {VERIFIED_DATE})
              </caption>
              <thead>
                <tr className="border-b border-rule bg-recessed/40 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-secondary">
                  <th scope="col" className="px-4 py-2.5 font-semibold">Suite</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">Status</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">Verified Deterministic Coverage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule-subtle align-top">
                {QA_SUITES.map((s) => (
                  <tr key={s.id}>
                    <th
                      scope="row"
                      className="px-4 py-3 font-mono text-[11px] font-semibold text-ink whitespace-nowrap"
                    >
                      [{s.id}] {s.suite}
                    </th>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 rounded-xs border border-status-pass-border bg-status-pass-bg px-2 py-0.5 font-mono text-[10px] font-semibold text-status-pass">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        <span>PASS</span>
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[11.5px] leading-relaxed text-ink-secondary">
                      {s.verifiedCoverage}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-2.5 rounded-sm border border-rule bg-sheet p-4 sm:p-5">
            <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink">
              3 Commands Your Engineers Run Directly After Repository Handoff
            </p>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <pre className="overflow-x-auto rounded-xs border border-rule-subtle bg-paper px-3.5 py-2.5 font-mono text-[11.5px] text-ink">
                npm run check:config &amp;&amp; npm run test:engines &amp;&amp; npm run smoke:live
              </pre>
              <CopyButton
                text="npm run check:config && npm run test:engines && npm run smoke:live"
                label="Copy Commands"
                copiedLabel="Copied"
              />
            </div>
          </div>
        </section>

        {/* Section 7: SEPA VoP & 5-Step Payment-Safety Timeline */}
        <section
          id="payment-safety"
          className="mt-14 scroll-mt-20 space-y-5 border-t border-rule pt-10"
          aria-labelledby="payment-safety-heading"
        >
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-brass">
              Section 07 · Procurement &amp; AP Verification
            </p>
            <h2
              id="payment-safety-heading"
              className="mt-1.5 font-display text-2xl font-medium tracking-tight text-ink"
            >
              SEPA VoP (EU 2024/886) &amp; 5-Step Payment-Safety Timeline
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-secondary">
              Every invoice documents exact legal Wise account-holder details
              alongside a Wise Account Ownership PDF so EU accounts-payable
              teams pass SEPA Confirmation of Payee checks without guesswork.
            </p>
          </div>

          <ol className="grid grid-cols-1 gap-3 md:grid-cols-5">
            {PAYMENT_STEPS.map((s) => (
              <li
                key={s.step}
                className="flex flex-col rounded-sm border border-rule bg-sheet p-4"
              >
                <span className="font-mono text-[10.5px] font-semibold text-brass">
                  STEP {s.step}
                </span>
                <p className="mt-1.5 text-xs font-semibold text-ink">
                  {s.title}
                </p>
                <p className="mt-1.5 text-[11px] leading-relaxed text-ink-secondary">
                  {s.detail}
                </p>
              </li>
            ))}
          </ol>

          <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-sm border border-rule bg-sheet px-4 py-3 text-xs leading-relaxed text-ink-secondary">
            <strong className="font-semibold text-ink">
              Verify Legal Payee &amp; Founder Identity:
            </strong>
            <span>
              Payee{" "}
              <span className="font-medium text-ink">
                {siteConfig.founderName}
              </span>
            </span>
            {siteConfig.socials.linkedin && (
              <>
                <span aria-hidden="true" className="text-rule-strong">
                  ·
                </span>
                <a
                  href={siteConfig.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer me"
                  className="inline-flex items-center gap-1 font-medium text-accent underline decoration-rule-strong underline-offset-2 hover:text-accent-hover hover:decoration-accent"
                >
                  <span>LinkedIn Profile</span>
                  <span aria-hidden="true" className="font-mono text-[11px]">
                    ↗
                  </span>
                </a>
              </>
            )}
            <span aria-hidden="true" className="text-rule-strong">
              ·
            </span>
            <Link
              href="/about/"
              className="font-medium text-accent underline decoration-rule-strong underline-offset-2 hover:text-accent-hover hover:decoration-accent"
            >
              About &amp; Studio Profile
            </Link>
          </p>

          <div className="flex flex-wrap items-center gap-3 rounded-sm border border-accent/35 bg-accent-soft/45 p-5">
            <div className="min-w-0 flex-1 space-y-1">
              <p className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-accent">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ready to Review Commercial Terms?</span>
              </p>
              <p className="text-xs leading-relaxed text-ink-secondary">
                Read our redacted 1-page fixed-fee SOW with acceptance criteria
                AC-01..AC-05, or request a free 3-minute anonymized file
                teardown before committing.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/sow-preview/"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-sm bg-ink px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-ink-hover motion-reduce:transition-none"
              >
                <span>Inspect Sample SOW</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/#book"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-rule-strong bg-sheet px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-recessed motion-reduce:transition-none"
              >
                <span>Request Free Teardown</span>
              </Link>
            </div>
          </div>
        </section>
      </article>
    </div>
  );
}
