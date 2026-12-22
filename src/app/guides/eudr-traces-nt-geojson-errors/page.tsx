import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink, MapPin, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { siteConfig } from "@/config/site";
import { buildArticleJsonLd, buildPageMetadata } from "@/lib/seo";

const PAGE_PATH = "/guides/eudr-traces-nt-geojson-errors/";
const PAGE_TITLE = "EUDR TRACES NT GeoJSON Errors & 18 MiB Guide";
const PAGE_DESCRIPTION =
  "Fix EUDR TRACES NT GeoJSON errors: string Area fields, 6-decimal truncation, >4 ha polygons, self-intersections, and <=18 MiB child-DDS splitting.";
const OG_IMAGE = "/images/eudr-traces-nt-preflight.png";
const DATE_PUBLISHED = "2026-12-19";
const DATE_MODIFIED = "2026-12-19";

export const metadata: Metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: PAGE_PATH,
  ogImage: OG_IMAGE,
  ogImageAlt:
    "Workflow diagram showing EUDR TRACES NT GeoJSON validation, 6-decimal truncation checks, polygon repair, and 18 MiB child-DDS splitting",
  ogType: "article",
  publishedTime: DATE_PUBLISHED,
  modifiedTime: DATE_MODIFIED,
});

const ERROR_MATRIX = [
  {
    code: "AREA_STRING_TYPE",
    symptom: 'Property "Area" supplied as a string ("4.25" or "4,25 ha") or missing unit normalization.',
    why: "The TRACES NT GeoJSON schema expects numeric hectare values (or rejects locale-formatted strings with commas and unit suffixes) when cross-checking against the >4 ha geometry rule.",
    fix: 'Parse locale decimals explicitly, strip unit text, emit numeric hectares in a staging report, and keep "Area" strictly consistent with the geodesic turf/area calculation on WGS 84.',
    severity: "Auto-fix",
    tone: "fix" as const,
  },
  {
    code: "COORD_TRUNC_COLLAPSE",
    symptom: "Two distinct vertices collapse into identical values after 6-decimal truncation, creating a zero-length edge or degenerate ring.",
    why: "String truncation to 6 fractional digits (~0.11 m precision at the equator) avoids IEEE-754 rounding drift, but densely sampled GPS tracks often contain sub-decimeter jitter points that collapse into duplicates.",
    fix: "Deduplicate consecutive vertices post-truncation, verify at least 4 coordinates (3 unique + closing vertex) remain, and flag any ring whose geodesic area drops to zero for manual survey.",
    severity: "Auto-fix",
    tone: "fix" as const,
  },
  {
    code: "LOW_PRECISION_4DEC",
    symptom: "Coordinates arrive with only 4 decimal places (about 11 m grid) from legacy spreadsheets or phone pins.",
    why: "Zero-padding 4-decimal coordinates to 6 decimals (for example 12.3456 to 12.345600) fabricates precision you do not have. Under Article 25 and Directive (EU) 2024/1203, misrepresenting spatial data integrity creates serious evidentiary and potential intentional-breach risk.",
    fix: "Never auto-pad missing digits to claim 6-decimal accuracy. Block the plot, retain the raw source string in the audit log, and request genuine 6-decimal WGS 84 survey data from the upstream supplier.",
    severity: "Hard block",
    tone: "block" as const,
  },
  {
    code: "GT_4HA_POINT_GEOM",
    symptom: "Plot area exceeds 4 hectares, yet the feature geometry is a Point (or MultiPoint) instead of a Polygon.",
    why: "Regulation (EU) 2023/1115 requires a closed perimeter Polygon for non-cattle plots larger than 4 ha. Only plots up to 4 ha and cattle establishments (exempt from the perimeter requirement) may use Point coordinates.",
    fix: "Check the commodity/HS code first. Apply the cattle establishment exemption only when explicitly flagged as cattle. For all other >4 ha plots, reject Point submissions and collect the full boundary polygon.",
    severity: "Hard block",
    tone: "block" as const,
  },
  {
    code: "SELF_INTERSECTION_HOLE",
    symptom: "Bowtie/figure-eight self-intersections, unclosed rings, reversed winding order, or invalid interior holes.",
    why: "TRACES NT rejects topologically invalid rings and polygons with crossing edges. Interior holes (enclaves) that touch the outer ring at multiple points or lie outside the parent boundary also fail spatial ingestion.",
    fix: "Detect kinks before upload, close open rings where the first and last 6-decimal vertices match, normalize outer/inner ring winding, and route true bowtie intersections to GIS review rather than silent convex-hull distortion.",
    severity: "Review / block",
    tone: "block" as const,
  },
  {
    code: "PAYLOAD_GT_18MIB",
    symptom: "Single GeoJSON submission exceeds the practical TRACES NT file-size limit (~18 MiB uncompressed safe ceiling).",
    why: "Large multi-cooperative exports easily cross 20 to 60 MiB once formatted with properties and high-vertex polygons, triggering server timeouts or hard upload rejections inside the Information System.",
    fix: "Split the validated FeatureCollection into <=18 MiB chunks grouped by country risk tier and commodity, linking child Due Diligence Statements via a shared groupReference under Implementing Regulation (EU) 2026/1565.",
    severity: "Auto-split",
    tone: "pass" as const,
  },
] as const;

export default function EudrTracesGeoJsonGuidePage() {
  const articleJsonLd = buildArticleJsonLd({
    headline: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: PAGE_PATH,
    image: `${siteConfig.domain}${OG_IMAGE}`,
    datePublished: DATE_PUBLISHED,
    dateModified: DATE_MODIFIED,
    about: [
      "Regulation (EU) 2023/1115",
      "TRACES NT GeoJSON",
      "EUDR Geolocation",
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
            { name: "TRACES NT GeoJSON Errors", path: PAGE_PATH },
          ]}
        />

        <header className="mt-6 border-b border-rule pb-8">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Technical Guide · EUDR Pre-Flight · Updated 19 Dec 2026</span>
          </p>
          <h1 className="mt-3 font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            EUDR TRACES NT GeoJSON Errors &amp; 18 MiB Splitting Guide
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-secondary">
            Most failed Due Diligence Statement (DDS) uploads in the European
            Commission&apos;s TRACES NT Information System trace back to six
            predictable GeoJSON defects: malformed <code className="font-mono text-[0.9em] text-ink">Area</code> properties,
            6-decimal truncation collapse, unpadded 4-decimal pins, oversized
            Point plots, broken polygon rings, and files that exceed the
            practical 18 MiB upload ceiling. This engineering reference maps
            each failure mode to its deterministic pre-flight fix.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] text-ink-muted">
            <span>Reading time: ~7 min</span>
            <span>Primary law: Reg. (EU) 2023/1115 &amp; 2026/1565</span>
            <span>Tooling guide, not legal advice</span>
          </div>
        </header>

        <figure className="mt-8 overflow-hidden rounded-sm border border-rule bg-sheet">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={OG_IMAGE}
            alt="Workflow diagram showing EUDR TRACES NT GeoJSON validation, 6-decimal truncation checks, polygon repair, and 18 MiB child-DDS splitting"
            width={1200}
            height={630}
            fetchPriority="high"
            decoding="async"
            className="h-auto w-full object-cover"
          />
          <figcaption className="border-t border-rule-subtle bg-paper/70 px-4 py-2.5 font-mono text-[11px] text-ink-muted">
            Browser-side pre-flight pipeline: ingest raw supplier files, check
            WGS 84 geometry and risk tiers locally, then export clean &lt;=18 MiB
            TRACES NT GeoJSON batches. Zero plot data leaves the operator&apos;s
            device.
          </figcaption>
        </figure>

        <aside className="mt-8 rounded-sm border border-status-fix-border border-l-2 border-l-brass bg-status-fix-bg/50 px-4 py-3 text-xs leading-relaxed text-ink-secondary">
          <strong className="font-semibold text-ink">
            Engineering scope notice:
          </strong>{" "}
          This guide documents software validation mechanics for client-side
          data preparation. It is not legal advice, and automated pre-flight
          output is a{" "}
          <span className="font-mono font-semibold text-ink">
            DRAFT INPUT PACK: NOT A COMPLIANCE VERDICT
          </span>
          . Final DDS legal sign-off remains with the operator and qualified
          counsel.
        </aside>

        <section id="error-matrix" className="mt-10 scroll-mt-20">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
            &sect; 01 &middot; Error-to-Fix Reference
          </p>
          <h2 className="mt-2 font-display text-2xl font-medium tracking-tight text-ink">
            Six TRACES NT GeoJSON defects and how to handle them
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            When our team builds custom EUDR intake portals for EU compliance
            consultancies and customs brokers, we separate defects into three
            buckets: deterministic structural normalizations (safe to auto-fix
            with an audit trail), payload splits (safe when preserving every
            vertex), and evidentiary defects that must trigger a hard block back
            to the supplier.
          </p>

          <div
            tabIndex={0}
            role="region"
            aria-label="EUDR TRACES NT GeoJSON error-to-fix matrix"
            className="cv-table-scroll mt-5 rounded-sm border border-rule bg-sheet"
          >
            <table className="min-w-[680px] w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-rule bg-recessed/70 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-secondary">
                  <th scope="col" className="px-4 py-3 font-semibold">Defect Code</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Observed Symptom</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Why TRACES NT / Law Flags It</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Recommended Engineering Fix</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule-subtle align-top">
                {ERROR_MATRIX.map((row) => (
                  <tr key={row.code} className="hover:bg-paper/60">
                    <th scope="row" className="px-4 py-3.5 text-left font-mono text-[11px] font-semibold text-ink">
                      {row.code}
                    </th>
                    <td className="px-4 py-3.5 leading-relaxed text-ink-secondary">
                      {row.symptom}
                    </td>
                    <td className="px-4 py-3.5 leading-relaxed text-ink-secondary">
                      {row.why}
                    </td>
                    <td className="px-4 py-3.5 leading-relaxed text-ink-secondary">
                      {row.fix}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={
                          row.tone === "block"
                            ? "inline-flex rounded-sm border border-status-block-border bg-status-block-bg px-2 py-0.5 font-mono text-[10px] font-semibold text-status-block"
                            : row.tone === "fix"
                              ? "inline-flex rounded-sm border border-status-fix-border bg-status-fix-bg px-2 py-0.5 font-mono text-[10px] font-semibold text-status-fix"
                              : "inline-flex rounded-sm border border-status-pass-border bg-status-pass-bg px-2 py-0.5 font-mono text-[10px] font-semibold text-status-pass"
                        }
                      >
                        {row.severity}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="precision-and-liability" className="cv-deferred-section mt-12 scroll-mt-20 space-y-4">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
            &sect; 02 &middot; Precision Integrity
          </p>
          <h2 className="font-display text-2xl font-medium tracking-tight text-ink">
            6-decimal string truncation vs. refusing to zero-pad 4-decimal pins
          </h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            These two operations look similar to non-GIS developers, yet they
            carry opposite legal risk profiles. Truncating an 8-decimal GPS
            receiver log to 6 fractional digits discards sub-decimeter noise
            using pure string slicing (avoiding IEEE-754 floating-point
            rounding like <code className="font-mono text-[0.9em] text-ink">Math.trunc(val * 1e6)</code>{" "}
            off-by-one drift). That operation never invents location accuracy;
            it simply conforms excessive precision to the WGS 84 format expected
            downstream.
          </p>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Appending trailing zeros to a 4-decimal coordinate does the reverse:
            it takes an approximate ~11-meter cell and formats it to look like
            an ~11-centimeter measurement. Under Regulation (EU) 2023/1115
            Article 25 penalties and the Environmental Crime Directive,{" "}
            <a
              href="https://eur-lex.europa.eu/eli/dir/2024/1203/oj/eng"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-accent underline decoration-rule-strong underline-offset-4 hover:decoration-accent"
            >
              Directive (EU) 2024/1203
            </a>
            , fabricating or masking defective geolocation data creates serious
            compliance exposure. A defensible pre-flight portal must keep the
            original raw token, emit a hard block on under-specified coordinates,
            and output a clean supplier correction request listing exact row IDs.
          </p>
        </section>

        <section id="geometry-rules" className="cv-deferred-section mt-12 scroll-mt-20 space-y-4">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
            &sect; 03 &middot; Perimeter Rules &amp; Topology
          </p>
          <h2 className="font-display text-2xl font-medium tracking-tight text-ink">
            Handling &gt;4 ha plots, cattle exemptions, and interior holes
          </h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            For non-cattle commodities, every plot whose area exceeds 4 hectares
            requires a closed Polygon perimeter rather than a single Point.
            Always calculate area geodesically on WGS 84 rather than relying on
            a supplier&apos;s typed hectare figure, because mismatched units
            (acres, rai, or manzanas entered into a hectares column) routinely
            hide plots above the threshold. Cattle establishments are the
            explicit regulatory exception and may be represented by a Point
            regardless of farm acreage, so your validator should keep a clean
            commodity/HS override flag.
          </p>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Topologically, three defects account for most manual rework:
            unclosed rings where the final vertex differs slightly from the
            first, bowtie self-intersections created when surveyors record
            corners out of sequence, and MultiPolygon interior holes (such as a
            protected riparian zone or building footprint) whose coordinates
            touch or cross the exterior ring. Avoid running blind convex hulls
            to &quot;repair&quot; self-intersecting parcels, because a convex
            hull silently inflates the declared footprint into neighboring
            forest cover and undermines satellite screening around the 31
            December 2020 cutoff.
          </p>
        </section>

        <section id="splitting-and-risk" className="cv-deferred-section mt-12 scroll-mt-20 space-y-4">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-brass">
            &sect; 04 &middot; Batching &amp; Risk Benchmarking
          </p>
          <h2 className="font-display text-2xl font-medium tracking-tight text-ink">
            &lt;=18 MiB child-DDS splitting and Reg. (EU) 2025/1093 mixed batches
          </h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Rather than waiting for an HTTP timeout in TRACES NT, enforce an
            uncompressed byte budget of 18 MiB per GeoJSON chunk inside the
            browser before export. When a single harvest shipment contains
            thousands of dense cooperative polygons, group child files cleanly
            under a shared <code className="font-mono text-[0.9em] text-ink">groupReference</code>{" "}
            aligned with{" "}
            <a
              href="https://eur-lex.europa.eu/eli/reg_impl/2026/1565/oj/eng"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-accent underline decoration-rule-strong underline-offset-4 hover:decoration-accent"
            >
              Implementing Regulation (EU) 2026/1565
            </a>{" "}
            so customs brokers and auditors can trace every split file back to
            one shipment dossier.
          </p>
          <p className="text-sm leading-relaxed text-ink-secondary">
            At the same time, inspect ISO 3166-1 alpha-2 country codes against
            the European Commission&apos;s country benchmarking tiers under{" "}
            <a
              href="https://eur-lex.europa.eu/eli/reg_impl/2025/1093/oj/eng"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-accent underline decoration-rule-strong underline-offset-4 hover:decoration-accent"
            >
              Implementing Regulation (EU) 2025/1093
            </a>
            . Mixing Low-Risk plots with Standard-Risk or High-Risk plots inside
            a single batch forfeits the simplified due-diligence lane (Article
            13) for the entire statement and subjects the whole declaration to
            the stricter risk tier&apos;s inspection floor. Separating batches
            by risk tier during pre-flight splitting keeps Low-Risk supply lines
            clean while isolating higher-risk parcels for dedicated Article 10
            and Article 11 mitigation evidence.
          </p>

          <div className="rounded-sm border border-rule bg-sheet p-5">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
              Primary EUR-Lex Legal Sources
            </h3>
            <ul className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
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
              <li>
                <a
                  href="https://eur-lex.europa.eu/eli/reg_impl/2025/1093/oj/eng"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline"
                >
                  <span>Implementing Reg. (EU) 2025/1093 (Benchmarking)</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href="https://eur-lex.europa.eu/eli/reg_impl/2026/1565/oj/eng"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline"
                >
                  <span>Implementing Reg. (EU) 2026/1565 (TRACES NT)</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href="https://eur-lex.europa.eu/eli/dir/2024/1203/oj/eng"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline"
                >
                  <span>Directive (EU) 2024/1203 (Environmental Crime)</span>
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
                <span>Zero-Upload Browser Workbench</span>
              </p>
              <h2 className="font-display text-xl font-medium text-ink">
                Test these exact validation checks in your browser.
              </h2>
              <p className="text-xs leading-relaxed text-ink-secondary">
                Inspect sample broken files or drop a real GeoJSON file locally
                with 0 B uploaded to our servers.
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

          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-rule-subtle pt-4 font-mono text-[11px] text-ink-secondary">
            <Link href="/guides/" className="hover:text-accent hover:underline">
              &larr; All Guides &amp; Deadlines
            </Link>
            <Link
              href="/guides/ppwr-article-16-annex-viii-guide/"
              className="hover:text-accent hover:underline"
            >
              PPWR Art. 16 &amp; Annex VIII Guide &rarr;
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
