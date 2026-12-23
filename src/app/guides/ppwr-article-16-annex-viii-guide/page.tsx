import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink, Package, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { siteConfig } from "@/config/site";
import { buildArticleJsonLd, buildPageMetadata } from "@/lib/seo";

const PAGE_PATH = "/guides/ppwr-article-16-annex-viii-guide/";
const PAGE_TITLE = "PPWR Art. 16 Supplier Pack & Annex VIII Guide";
const PAGE_DESCRIPTION =
  "Map PPWR Art. 15 vs. Art. 16 duties, Annex VIII EU DoC fields, Aug 2026 PFAS caps, Feb 2027 Art. 12(9) rules, and empty packaging EUDR overlap.";
const OG_IMAGE = "/images/ppwr-art16-annex-viii.png";
const DATE_PUBLISHED = "2026-12-19";
const DATE_MODIFIED = "2026-12-19";

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: PAGE_PATH,
  ogImage: OG_IMAGE,
  ogImageAlt:
    "Structured workflow diagram mapping PPWR Article 16 supplier intake, PFAS and heavy-metal checks, and unsigned Annex VIII EU Declaration of Conformity drafts",
  ogType: "article",
  publishedTime: DATE_PUBLISHED,
  modifiedTime: DATE_MODIFIED,
});

const ROLE_COMPARISON = [
  {
    dimension: "Typical commercial scenario",
    art15: "Own-brand manufacturer placing packaged goods under its own name or trademark (Art. 3(1)(13) & Art. 15).",
    art16: "Private-label converter, contract packager, or upstream packaging supplier delivering empty or custom packaging (Art. 16).",
  },
  {
    dimension: "Annex VIII EU Declaration of Conformity",
    art15: "Legally signs and issues the 8-point EU Declaration of Conformity (DoC) before market placement.",
    art16: "Does not sign the downstream brand owner's final DoC; delivers structured technical inputs, test reports, and component specs.",
  },
  {
    dimension: "Annex VII technical documentation",
    art15: "Compiles, verifies, and holds the complete Annex VII technical file ready for national Market Surveillance Authorities.",
    art16: "Supplies material composition, heavy-metal / PFAS declarations, and traceability data enabling the brand owner to finish Annex VII.",
  },
  {
    dimension: "Retention & inspection clock",
    art15: "5 years (single-use) or 10 years (reusable) from last placement; produce within 10 calendar days on authority request.",
    art16: "Contractually retain supplier test reports and specification packs so the Art. 15 manufacturer can answer within 10 calendar days.",
  },
  {
    dimension: "CE marking / central EU registry",
    art15: "No CE mark (Recital 109), no Notified Body, and no central EU filing registry (Art. 39(5)). Retained internally.",
    art16: "Same: no CE mark or central DoC upload; portal outputs stay labeled as unsigned draft input packs until manufacturer sign-off.",
  },
] as const;

const ANNEX_VIII_FIELDS = [
  "1. Unique packaging identification number (type, batch, or SKU code enabling traceability).",
  "2. Name and full postal address of the manufacturer (and Authorised Representative, where appointed).",
  "3. Statement that the Declaration of Conformity is issued under the sole responsibility of the manufacturer.",
  "4. Clear identification of the packaging (photo, SKU description, or material specification allowing linkage to Annex VII).",
  "5. Explicit statement of conformity with Regulation (EU) 2025/40 (including applicable Articles 5 to 12 obligations).",
  "6. References to relevant harmonized standards, common technical specifications, or test methods used.",
  "7. Where applicable, identification of the body or laboratory supporting conformity verification (note: no Notified Body is required).",
  "8. Signature block: place, date of issue, name, function, and signature of the authorized person (left blank in unsigned drafts).",
] as const;

export default function PpwrArticle16GuidePage() {
  const articleJsonLd = buildArticleJsonLd({
    headline: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: PAGE_PATH,
    image: `${siteConfig.domain}${OG_IMAGE}`,
    datePublished: DATE_PUBLISHED,
    dateModified: DATE_MODIFIED,
    about: [
      "Regulation (EU) 2025/40",
      "PPWR Article 16",
      "PPWR Annex VIII",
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
            { name: "PPWR Art. 16 & Annex VIII", path: PAGE_PATH },
          ]}
        />

        <header className="mt-6 border-b border-rule pb-8">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
            <Package className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Technical Guide · PPWR Intake · Updated 19 Dec 2026</span>
          </p>
          <h1 className="mt-3 font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            PPWR Article 16 Supplier Pack &amp; Annex VIII Guide
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-secondary">
            Since 12 August 2026, Regulation (EU) 2025/40 (PPWR) has required
            structured Annex VII technical documentation and Annex VIII EU
            Declarations of Conformity for packaging placed on the EU market.
            The single biggest operational bottleneck we see across European
            brands, importers, packaging advisors, and EPR Authorised
            Representatives is role confusion between own-brand manufacturers
            (Article 15) and upstream private-label/OEM suppliers (Article 16).
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] text-ink-muted">
            <span>Reading time: ~7 min</span>
            <span>Primary law: Reg. (EU) 2025/40</span>
            <span>Tooling guide, not legal advice</span>
          </div>
        </header>

        <figure className="mt-8 overflow-hidden rounded-sm border border-rule bg-sheet">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={OG_IMAGE}
            alt="Structured workflow diagram mapping PPWR Article 16 supplier intake, PFAS and heavy-metal checks, and unsigned Annex VIII EU Declaration of Conformity drafts"
            width={1200}
            height={630}
            fetchPriority="high"
            decoding="async"
            className="h-auto w-full object-cover"
          />
          <figcaption className="border-t border-rule-subtle bg-paper/70 px-4 py-2.5 font-mono text-[11px] text-ink-muted">
            Browser-side PPWR intake flow: separate Art. 15 vs. Art. 16 roles,
            capture Art. 5 chemical and Art. 12(9) artwork disclosures, and
            export an unsigned Annex VIII draft input pack without uploading
            BOMs to third-party servers.
          </figcaption>
        </figure>

        <aside className="mt-8 rounded-sm border border-status-fix-border border-l-2 border-l-brass bg-status-fix-bg/50 px-4 py-3 text-xs leading-relaxed text-ink-secondary">
          <strong className="font-semibold text-ink">
            Non-legal software notice:
          </strong>{" "}
          This reference explains data schemas for packaging compliance intake
          portals. It is not legal advice. Every generated Annex VIII document
          should carry an explicit{" "}
          <span className="font-mono font-semibold text-ink">
            DRAFT INPUT PACK: NOT A COMPLIANCE VERDICT
          </span>{" "}
          watermark until verified and signed by the legally responsible
          manufacturer.
        </aside>

        <section id="art15-vs-art16" className="mt-10 scroll-mt-20">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
            &sect; 01 &middot; Economic Operator Roles
          </p>
          <h2 className="mt-2 font-display text-2xl font-medium tracking-tight text-ink">
            Own-Brand (Article 15) vs. Private-Label / OEM Supplier (Article 16)
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            Many SME suppliers send a generic PDF labeled &quot;PPWR
            Certificate&quot; instead of Article 16 input data, while private
            label buyers mistakenly ask converters to sign the final Annex VIII
            DoC under the converter&apos;s name. Modeling the exact boundary in
            your supplier intake form prevents unusable paperwork on day one.
          </p>

          <div
            tabIndex={0}
            role="region"
            aria-label="PPWR Article 15 own-brand versus Article 16 upstream supplier comparison"
            className="cv-table-scroll mt-5 rounded-sm border border-rule bg-sheet"
          >
            <table className="min-w-[640px] w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-rule bg-recessed/70 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-secondary">
                  <th scope="col" className="px-4 py-3 font-semibold">Requirement</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Own-Brand Manufacturer (Art. 15)</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Upstream / OEM Supplier (Art. 16)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule-subtle align-top">
                {ROLE_COMPARISON.map((row) => (
                  <tr key={row.dimension} className="hover:bg-paper/60">
                    <th scope="row" className="px-4 py-3.5 text-left font-semibold text-ink">
                      {row.dimension}
                    </th>
                    <td className="px-4 py-3.5 leading-relaxed text-ink-secondary">
                      {row.art15}
                    </td>
                    <td className="px-4 py-3.5 leading-relaxed text-ink-secondary">
                      {row.art16}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="annex-viii" className="cv-deferred-section mt-12 scroll-mt-20 space-y-4">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
            &sect; 02 &middot; Declaration Structure &amp; Retention
          </p>
          <h2 className="font-display text-2xl font-medium tracking-tight text-ink">
            Annex VIII mandatory unsigned draft fields &amp; retention clocks
          </h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Article 39 and Annex VIII define an 8-point EU Declaration of
            Conformity. In a zero-upload intake portal, fields 1 through 7 are
            assembled from structured SKU input while field 8 remains intentionally
            unsigned so an engineering tool never impersonates a manufacturer&apos;s
            statutory attestation:
          </p>
          <ol className="space-y-2 rounded-sm border border-rule bg-sheet p-5 text-xs leading-relaxed text-ink-secondary">
            {ANNEX_VIII_FIELDS.map((field) => (
              <li key={field} className="border-b border-rule-subtle pb-2 last:border-b-0 last:pb-0">
                {field}
              </li>
            ))}
          </ol>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Once signed by the Article 15 manufacturer, both Annex VII technical
            documentation and the Annex VIII declaration must be kept for{" "}
            <strong className="font-semibold text-ink">5 years</strong> for
            single-use packaging or{" "}
            <strong className="font-semibold text-ink">10 years</strong> for
            reusable packaging after the last unit is placed on the market, and
            supplied to national Market Surveillance Authorities within{" "}
            <strong className="font-semibold text-ink">10 calendar days</strong>{" "}
            of a reasoned request.
          </p>
        </section>

        <section id="chemical-and-artwork" className="cv-deferred-section mt-12 scroll-mt-20 space-y-4">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
            &sect; 03 &middot; August 2026 &amp; February 2027 Gates
          </p>
          <h2 className="font-display text-2xl font-medium tracking-tight text-ink">
            Food-contact PFAS caps (Art. 5(5)) and EPR symbol rules (Art. 12(9))
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-sm border border-rule bg-sheet p-5">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
                Art. 5(5) Food-Contact PFAS · Live 12 Aug 2026
              </h3>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink-secondary">
                <li>
                  <strong className="font-semibold text-ink">&lt;25 ppb:</strong>{" "}
                  any individual targeted PFAS (excluding polymeric PFAS).
                </li>
                <li>
                  <strong className="font-semibold text-ink">&lt;250 ppb:</strong>{" "}
                  sum of targeted PFAS including prior precursor degradation.
                </li>
                <li>
                  <strong className="font-semibold text-ink">&lt;50 ppm (50 mg/kg):</strong>{" "}
                  total PFAS including polymeric PFAS.
                </li>
                <li className="border-t border-rule-subtle pt-2 text-[11px] text-ink-muted">
                  Commission notice{" "}
                  <a
                    href="https://eur-lex.europa.eu/eli/C/2026/3084/oj/eng"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-accent hover:underline"
                  >
                    OJ C/2026/3084
                  </a>{" "}
                  clarifies Total Fluorine &lt;50 mg/kg as a Step-1 screening
                  approach before targeted quantification. Heavy metals under
                  Art. 5(4) remain capped at &le;100 mg/kg combined.
                </li>
              </ul>
            </div>

            <div className="rounded-sm border border-rule bg-sheet p-5">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
                Art. 12(9) Printed EPR Symbols · 12 Feb 2027
              </h3>
              <p className="mt-3 text-xs leading-relaxed text-ink-secondary">
                Alongside Member State penalty regimes taking effect on 12
                February 2027 (Article 68), Article 12(9) bars standalone
                printed voluntary EPR-scheme symbols (such as the Green Dot or
                national PRO marks) on new packaging placed on the EU market.
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-ink-secondary">
                Any voluntary EPR scheme membership disclosure must instead be
                carried via a QR code or other open digital data carrier, and
                trademark licensing rules with the relevant national PRO still
                apply independently. Adding a dedicated artwork sign-off check
                to your supplier intake form catches legacy dielines before
                reprint runs.
              </p>
            </div>
          </div>
        </section>

        <section id="eudr-overlap" className="cv-deferred-section mt-12 scroll-mt-20 space-y-4">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
            &sect; 04 &middot; Cross-Regulation Alert
          </p>
          <h2 className="font-display text-2xl font-medium tracking-tight text-ink">
            Empty EU-bound CN 4415 wood &amp; Chapter 48 paper EUDR overlap
          </h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Filled packaging used solely to support or protect another product
            placed on the EU market, as well as 100% recycled waste-fiber
            packaging (TARIC Y133), are exempt from the EU Deforestation
            Regulation (Regulation (EU) 2023/1115). However,{" "}
            <strong className="font-semibold text-ink">
              empty virgin wooden crates and pallets (CN 4415)
            </strong>{" "}
            and{" "}
            <strong className="font-semibold text-ink">
              empty virgin paper or paperboard packaging (HS Chapter 48)
            </strong>{" "}
            placed on or exported from the EU market as standalone goods are in
            EUDR scope.
          </p>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Adding a single boolean trigger inside your PPWR supplier intake
            (&quot;Is this packaging shipped empty and made from virgin wood or
            paper fiber?&quot;) immediately flags SKUs that require upstream
            WGS 84 geolocation checks before customs entry. For the full GeoJSON
            error workflow, see our{" "}
            <Link
              href="/guides/eudr-traces-nt-geojson-errors/"
              className="font-medium text-accent underline decoration-rule-strong underline-offset-4 hover:decoration-accent"
            >
              TRACES NT GeoJSON pre-flight guide
            </Link>
            .
          </p>

          <div className="rounded-sm border border-rule bg-sheet p-5">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-brass">
              Additional Intake Fields Our Team Wires Into PPWR Portals
            </h3>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink-secondary">
              <li>
                <strong className="font-semibold text-ink">
                  Art. 5(4) heavy-metal derogation flags:
                </strong>{" "}
                distinguish standard packaging (&le;100 mg/kg combined Pb, Cd,
                Hg, Cr(VI)) from targeted glass packaging derogations under{" "}
                <a
                  href="https://eur-lex.europa.eu/eli/dec/2001/171/oj/eng"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-accent hover:underline"
                >
                  Decision 2001/171/EC
                </a>{" "}
                and closed-loop plastic crates/pallets under{" "}
                <a
                  href="https://eur-lex.europa.eu/eli/dec/2009/292/oj/eng"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-accent hover:underline"
                >
                  Decision 2009/292/EC
                </a>
                .
              </li>
              <li>
                <strong className="font-semibold text-ink">
                  Non-food &amp; cosmetics REACH Entry 79 note:
                </strong>{" "}
                remind non-food converters that PFHxA restrictions under
                Regulation (EU) 2024/2462 run alongside PPWR, so food-contact
                exemption flags do not clear cosmetic or paperboard lines
                automatically.
              </li>
              <li>
                <strong className="font-semibold text-ink">
                  National EPR &amp; Authorised Representative handover:
                </strong>{" "}
                capture whether the buyer sells directly to end-users in other
                Member States (triggering Articles 44 and 45 registration and
                written AR mandates) or ships purely B2B where the EU importer
                typically holds destination-country EPR duties.
              </li>
              <li>
                <strong className="font-semibold text-ink">
                  Formula-safe CSV &amp; multilingual supplier labels:
                </strong>{" "}
                export UTF-8 BOM spreadsheets escaped against spreadsheet
                formula injection, and present client-reviewed EN/DE/FR/NL
                prompts so overseas suppliers complete every mandatory field on
                the first pass.
              </li>
            </ul>
          </div>

          <div className="rounded-sm border border-rule bg-sheet p-5">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
              Primary EUR-Lex Legal Sources
            </h3>
            <ul className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
              <li>
                <a
                  href="https://eur-lex.europa.eu/eli/reg/2025/40/oj"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline"
                >
                  <span>Regulation (EU) 2025/40 (PPWR)</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href="https://eur-lex.europa.eu/eli/C/2026/3084/oj/eng"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline"
                >
                  <span>Commission Notice OJ C/2026/3084</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href="https://eur-lex.europa.eu/eli/reg/2024/2462/oj/eng"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline"
                >
                  <span>Reg. (EU) 2024/2462 (REACH PFHxA)</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href="https://eur-lex.europa.eu/eli/reg/2023/1115/oj"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline"
                >
                  <span>Regulation (EU) 2023/1115 (EUDR)</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </section>

        <section className="cv-deferred-section mt-12 rounded-sm border border-rule bg-sheet p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Interactive PPWR Workbench</span>
              </p>
              <h2 className="font-display text-xl font-medium text-ink">
                Assemble an unsigned Annex VIII draft pack locally.
              </h2>
              <p className="text-xs leading-relaxed text-ink-secondary">
                Preview Art. 15/16 role separation, chemical thresholds, and
                print-ready A4 output with zero supplier data uploaded. Standard
                owned portal builds run €1,490 Single (5 business days), €3,200
                Dual EUDR + PPWR (7–10 business days), or €9,500 Custom
                Multi-Workspace (excl. VAT). Tight deadline?{" "}
                <Link
                  href="/scope/?tier=portal&rush=express"
                  className="font-semibold text-accent underline decoration-rule-strong underline-offset-2 hover:decoration-accent"
                >
                  Priority 48–72h Fast-Track
                </Link>{" "}
                is €2,490 Single / €4,400 Dual, or book a{" "}
                <Link
                  href="/#book"
                  className="font-semibold text-accent underline decoration-rule-strong underline-offset-2 hover:decoration-accent"
                >
                  24h PPWR Emergency Pack Rescue
                </Link>{" "}
                at €1,490 (&le;10 SKUs, 100% credited toward a full branded
                portal within 30 calendar days).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/demos/ppwr-pack/"
                className="inline-flex items-center gap-1.5 rounded-sm bg-ink px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-ink-hover"
              >
                <span>Open PPWR Art. 16 Demo</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/scope/?mods=ppwr"
                className="inline-flex items-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-recessed"
              >
                <span>Scope a PPWR Portal</span>
              </Link>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-rule-subtle pt-4 font-mono text-[11px] text-ink-secondary">
            <Link href="/guides/" className="hover:text-accent hover:underline">
              &larr; All Guides &amp; Deadlines
            </Link>
            <Link
              href="/guides/eudr-traces-nt-geojson-errors/"
              className="hover:text-accent hover:underline"
            >
              TRACES NT GeoJSON Errors &rarr;
            </Link>
            <Link
              href="/guides/self-hosted-vs-saas-eudr-ppwr/"
              className="hover:text-accent hover:underline"
            >
              Self-Hosted vs. SaaS TCO &rarr;
            </Link>
          </div>
        </section>
      </article>
    </div>
  );
}
