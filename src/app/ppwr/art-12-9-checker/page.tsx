import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, QrCode, ShieldCheck } from "lucide-react";
import { Art129Checker } from "@/components/Art129Checker";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { siteConfig } from "@/config/site";
import {
  ART12_9_VERIFIED_DATE,
  EU_MARKET_RULES,
  type EuMarketCode,
} from "@/lib/ppwr/art12-9-engine";
import {
  buildArticleJsonLd,
  buildPageMetadata,
  serializeJsonLd,
} from "@/lib/seo";

const PAGE_PATH = "/ppwr/art-12-9-checker/";
const PAGE_TITLE = "PPWR Art. 12(9) Checker & GS1 QR Generator";
const PAGE_DESCRIPTION =
  "Free EU PPWR Art. 12(9) checker (0 cookies by default): Green Dot vs FR Triman, IT CONAI & ES sorting marks, plus offline SVG GS1 QR generator.";
const DATE_PUBLISHED = "2026-12-23";
const DATE_MODIFIED = "2026-12-23";

const PRIORITY_SSR_MARKETS: readonly EuMarketCode[] = [
  "DE",
  "FR",
  "IT",
  "ES",
  "NL",
];
const SECONDARY_SSR_MARKETS: readonly EuMarketCode[] = [
  "BE",
  "SE",
  "FI",
  "PL",
];

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: PAGE_PATH,
  ogImage: "/images/ppwr-art16-annex-viii.png",
  ogImageAlt:
    "PPWR Art. 12(9) packaging artwork conflict checker comparing Green Dot removal vs mandatory FR Triman, IT CONAI, and ES RD 1055/2022 sorting marks with offline SVG GS1 QR generator",
  ogType: "article",
  publishedTime: DATE_PUBLISHED,
  modifiedTime: DATE_MODIFIED,
});

export default function Art129CheckerPage() {
  const baseUrl = siteConfig.domain.replace(/\/$/, "");

  const webAppJsonLd = serializeJsonLd({
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: `${baseUrl}${PAGE_PATH}`,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any (Web Browser)",
    browserRequirements:
      "JavaScript enabled for interactive matrix and SVG QR generation; 0 B uploaded, 0 cookies by default",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "EUR",
    },
    provider: {
      "@id": `${baseUrl}/#organization`,
    },
  });

  const articleJsonLd = buildArticleJsonLd({
    headline: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: PAGE_PATH,
    image: `${baseUrl}/images/ppwr-art16-annex-viii.png`,
    datePublished: DATE_PUBLISHED,
    dateModified: DATE_MODIFIED,
    about: [
      "PPWR Article 12(9)",
      "PPWR Article 12(5)",
      "PPWR Article 68",
      "Regulation (EU) 2025/40",
      "GS1 Digital Link QR Code",
      "French Triman",
      "Italian CONAI D.Lgs. 116/2020",
      "Spanish RD 1055/2022",
    ],
    type: "TechArticle",
  });

  return (
    <div className="bg-paper text-ink">
      <div className="cv-reading-progress no-print" aria-hidden="true" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: webAppJsonLd }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: articleJsonLd }}
      />

      <article className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: "PPWR", path: "/demos/ppwr-pack/" },
            { name: "Art. 12(9) Checker", path: PAGE_PATH },
          ]}
        />

        <header className="mt-6 border-b border-rule pb-7">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
            <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Interactive Tool · Reg. (EU) 2025/40 · 12 Feb 2027 Cliff</span>
          </p>
          <h1 className="mt-3 font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            PPWR Art. 12(9) Artwork Conflict Checker &amp; GS1 QR Generator
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-ink-secondary">
            Check which printed packaging symbols must come off your plates by
            12 February 2027 under Regulation (EU) 2025/40 Article 12(9), which
            mandatory national sorting marks must stay printed on-pack (FR
            Triman, IT CONAI, ES RD 1055/2022), and generate a real vector SVG
            GS1 Digital Link QR code locally with zero uploads and 0 cookies by
            default.
          </p>

          {/* W6 EUR-Lex Last-Verified Trust Bar */}
          <div className="mt-5 flex items-start gap-2.5 rounded-sm border border-status-pass-border bg-status-pass-bg/60 px-4 py-3 text-xs leading-relaxed text-ink">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-status-pass"
              aria-hidden="true"
            />
            <p>
              Statutory references verified against EUR-Lex:{" "}
              {ART12_9_VERIFIED_DATE} &middot; Reg. (EU) 2025/40 Art. 12(9),
              Art. 12(5), Art. 68 &middot; Software engineering utility only,
              not legal advice.
            </p>
          </div>
        </header>

        {/* Interactive Checker & Pure-SVG QR Workbench */}
        <section className="mt-8" aria-labelledby="interactive-checker-heading">
          <h2 id="interactive-checker-heading" className="sr-only">
            Interactive PPWR Art. 12(9) Checker and Offline GS1 Digital Link QR
            Generator
          </h2>
          <Art129Checker />
        </section>

        {/* SSR Engineering Guide (500+ words, fully indexable without JS) */}
        <section
          id="engineering-guide"
          className="mt-14 space-y-6 border-t border-rule pt-10"
          aria-labelledby="guide-heading"
        >
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
              Static Pre-Press Reference · Verified {ART12_9_VERIFIED_DATE}
            </p>
            <h2
              id="guide-heading"
              className="mt-2 font-display text-2xl font-medium tracking-tight text-ink sm:text-3xl"
            >
              Understanding the 12 February 2027 PPWR Artwork Freeze
            </h2>
          </div>

          <div className="space-y-4 text-sm leading-relaxed text-ink-secondary">
            <p>
              We built this engineering utility because packaging buyers and
              brand owners face a sharp calendar collision ahead of 12 February
              2027. Most core requirements of the Packaging and Packaging Waste
              Regulation (Regulation (EU) 2025/40, known as PPWR), including
              Annex VII technical documentation, Annex VIII EU Declarations of
              Conformity, heavy-metals limits, food-contact PFAS restrictions
              under Article 5(5), and Article 45(3) distance-seller Authorised
              Representatives, already entered application on 12 August 2026. On
              12 February 2027, two operational provisions land on the same day:
              Article 12(9) restricts how Extended Producer Responsibility (EPR)
              scheme participation may be displayed on packaging, and Article 68
              requires EU Member States to have national penalty regimes in
              force for PPWR infringements.
            </p>
            <p>
              Under Article 12(9), packaging included in an EPR scheme may
              still be identified as such, but starting 12 February 2027 that
              identification may only be provided through a digital marking
              technology such as a QR code or another standardized, open digital
              data carrier. In plain pre-press terms, a standalone printed
              voluntary PRO fee mark, most commonly the Green Dot (Der Gruene
              Punkt, Point Vert, Punto Verde, or Zielony Punkt), can no longer
              sit freely on the printed carton plate of new SKUs placed on the
              EU market from 12 February 2027 onward. Displaying the Green Dot
              remains optional overall, and any team that still chooses to show
              it digitally via a QR code must hold a valid PRO trademark license
              for the Green Dot or DigiDot symbol. We never bundle trademarked
              symbols in this utility or inside client portals.
            </p>
            <p>
              The most costly artwork mistake we see in multi-market EU print
              runs is over-deleting. Teams told to remove legacy country logos
              for PPWR often instruct their packaging converter to wipe every
              local compliance block from the dieline in one pass. That creates
              immediate non-compliance across France, Italy, and Spain. Article
              12(9) addresses voluntary EPR membership symbols, not mandatory
              national consumer sorting or material-identification rules.
              Mandatory EU-wide harmonized sorting labels under Article 12(1) do
              not apply until 12 August 2028 or 24 months after the European
              Commission adopts the corresponding implementing acts, whichever
              is later. Until those harmonized labels take effect, national
              sorting statutes stay active and must remain printed on-pack where
              applicable.
            </p>
          </div>
        </section>

        {/* Scrollable DE/FR/IT/ES/NL + BE/SE/FI/PL SSR Comparison Table */}
        <section
          id="member-state-matrix"
          className="mt-12 space-y-4 scroll-mt-20"
          aria-labelledby="matrix-heading"
        >
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
              Member-State Comparison · 9 EU Markets
            </p>
            <h2
              id="matrix-heading"
              className="mt-2 font-display text-2xl font-medium tracking-tight text-ink"
            >
              DE, FR, IT, ES, NL Artwork Rules vs. PPWR Art. 12(9)
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Use the scrollable ledger below to brief packaging designers and
              local EPR Authorised Representatives before approving print plates.
              BE, SE, FI, and PL follow the same Art. 12(9) digital-only EPR
              rule and are included immediately underneath the five priority
              markets.
            </p>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-labelledby="ssr-ms-table-caption"
            className="cv-table-scroll rounded-sm border border-rule bg-sheet"
          >
            <table className="min-w-[760px] w-full border-collapse text-left text-xs">
              <caption
                id="ssr-ms-table-caption"
                className="border-b border-rule bg-recessed/70 px-4 py-2.5 text-left font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-secondary"
              >
                EU Member-State Packaging Marking &amp; Art. 12(9) Transition
                Matrix (Verified {ART12_9_VERIFIED_DATE})
              </caption>
              <thead>
                <tr className="border-b border-rule bg-recessed/40 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-secondary">
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Market
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    National Law &amp; Registry
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Printed Sorting / Material Mark
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Action on Green Dot (12 Feb 2027)
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Art. 39(2) DoC Language
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule-subtle align-top">
                {PRIORITY_SSR_MARKETS.map((code) => {
                  const rule = EU_MARKET_RULES[code];
                  return (
                    <tr key={code} className="hover:bg-paper/60">
                      <th
                        scope="row"
                        className="px-4 py-3 font-mono text-xs font-semibold text-accent whitespace-nowrap"
                      >
                        {rule.code} &middot; {rule.name}
                      </th>
                      <td className="px-4 py-3 text-ink-secondary">
                        <span className="block font-medium text-ink">
                          {rule.eprRegistry}
                        </span>
                        <span className="mt-0.5 block text-[11px] text-ink-muted">
                          {rule.statutoryCitation}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-ink-secondary">
                        <span
                          className={`mb-1 inline-block rounded-xs border px-1.5 py-0.5 font-mono text-[9.5px] font-semibold ${
                            rule.sortingRuleStatus === "mandatory-national"
                              ? "border-status-pass-border bg-status-pass-bg text-status-pass"
                              : "border-rule bg-paper text-ink-secondary"
                          }`}
                        >
                          {rule.sortingRuleStatus === "mandatory-national"
                            ? "KEEP ON-PACK"
                            : "NO MANDATE"}
                        </span>
                        <span className="block text-[11px] leading-snug">
                          {rule.mandatorySortingMark}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[11px] leading-snug text-ink-secondary">
                        Drop standalone print or move inside Art. 12(5) QR
                        carrier.{" "}
                        {code === "FR"
                          ? "Check French anti-confusion rules immediately."
                          : "Applies to new stock placed on or after 12 Feb 2027."}
                      </td>
                      <td className="px-4 py-3 text-[11px] leading-snug text-ink-muted">
                        {rule.docLanguageNote}
                      </td>
                    </tr>
                  );
                })}
                {SECONDARY_SSR_MARKETS.map((code) => {
                  const rule = EU_MARKET_RULES[code];
                  return (
                    <tr key={code} className="bg-paper/35 hover:bg-paper/70">
                      <th
                        scope="row"
                        className="px-4 py-3 font-mono text-xs font-semibold text-ink whitespace-nowrap"
                      >
                        {rule.code} &middot; {rule.name}
                      </th>
                      <td className="px-4 py-3 text-ink-secondary">
                        <span className="block font-medium text-ink">
                          {rule.eprRegistry}
                        </span>
                        <span className="mt-0.5 block text-[11px] text-ink-muted">
                          {rule.eprFramework}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[11px] leading-snug text-ink-secondary">
                        {rule.mandatorySortingMark}
                      </td>
                      <td className="px-4 py-3 text-[11px] leading-snug text-ink-secondary">
                        Drop standalone print or move inside Art. 12(5) QR
                        carrier by 12 Feb 2027.
                      </td>
                      <td className="px-4 py-3 text-[11px] leading-snug text-ink-muted">
                        {rule.docLanguageNote}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Art. 12(5) Technical Carrier Guidance */}
        <section
          id="art-12-5-carrier-notes"
          className="mt-12 space-y-4 border-t border-rule pt-10"
          aria-labelledby="carrier-notes-heading"
        >
          <h2
            id="carrier-notes-heading"
            className="font-display text-2xl font-medium tracking-tight text-ink"
          >
            Engineering Notes for Art. 12(5) GS1 Digital Link QR Codes
          </h2>
          <div className="space-y-4 text-sm leading-relaxed text-ink-secondary">
            <p>
              Article 12(5) establishes two practical rules for packaging
              engineering teams. First, labels and digital data carriers must be
              permanently affixed, clearly visible, and easily readable on the
              finished unit. Second, where another piece of EU legislation
              requires a digital product passport or product-level data carrier,
              manufacturers should avoid printing duplicate competing QR codes
              and instead consolidate product and packaging disclosures behind a
              single open, standardized data carrier.
            </p>
            <p>
              Using a GS1 Digital Link URI such as{" "}
              <code className="rounded-xs bg-recessed px-1.5 py-0.5 font-mono text-xs text-ink">
                https://id.gs1.org/01/04012345678901
              </code>{" "}
              satisfies that consolidation goal cleanly. At 36 UTF-8 bytes, a
              standard GTIN-14 link encodes cleanly inside an ISO/IEC 18004
              Version 3 ECC-M matrix (29&times;29 modules plus a mandatory
              4-module quiet zone on all four sides, yielding a 37&times;37
              viewBox). Medium error correction (ECC-M) recovers up to 15% of
              damaged codewords, which helps protect legibility on corrugated
              cartons, flexible pouches, and gloss labels. Exporting a pure
              single-path vector SVG ensures zero anti-aliasing blur when placed
              into Adobe Illustrator, InDesign, or automated flexo/offset
              pre-press workflows.
            </p>
            <p>
              For privacy and security teams, our QR generator runs entirely in
              client-side TypeScript with zero outbound network calls, zero
              third-party image APIs, and 0 cookies by default. Nothing you type
              (SKU codes, GTINs, or draft URLs) leaves your browser tab. When
              deploying a custom resolver domain behind your QR code, verify
              that the target page enforces HTTPS, stays readable without
              requiring a proprietary app download, and separates marketing
              trackers from statutory compliance disclosures. Also check
              voluntary packaging claims printed beside the QR code against PPWR
              Article 14, which prohibits generic unsubstantiated wording and
              requires Annex VII proof scoped strictly to the unit, part, or
              entire packaging.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-sm border border-rule bg-sheet p-5">
            <div className="min-w-0 flex-1 space-y-1">
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-brass">
                Related Engineering Resources
              </p>
              <p className="text-xs leading-relaxed text-ink-secondary">
                Inspect our full PPWR Art. 16 / Annex VIII supplier-pack demo,
                technical guide, and redacted 1-page commercial SOW before
                scoping a portal build.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/demos/ppwr-pack/"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-sm bg-ink px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-ink-hover motion-reduce:transition-none"
              >
                <span>Open PPWR Demo</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/guides/ppwr-article-16-annex-viii-guide/"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-recessed motion-reduce:transition-none"
              >
                <span>Read Art. 16 &amp; Annex VIII Guide</span>
              </Link>
              <Link
                href="/sow-preview/"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-recessed motion-reduce:transition-none"
              >
                <span>Inspect Sample SOW</span>
              </Link>
            </div>
          </div>
        </section>
      </article>
    </div>
  );
}
