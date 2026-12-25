import { ArrowUpRight } from "lucide-react";

export interface DeliveredPortalTourProps {
  kicker?: string;
  heading?: string;
  className?: string;
}

const TOUR_PLATES = [
  {
    step: "01",
    title: "Branded Command Hub & Dual-Module ZIP",
    src: "/images/deliverable-step-1-hub.webp",
    alt: "White-labeled Nordhafen Trade Advisory command hub displaying aligned EUDR and PPWR KPI cards, 0 B Local indicator, EN/DE/FR/NL switcher, cross-regulation EUDR overlap alert, and Combined ZIP bundler with AUDIT_MANIFEST.sha256.json and VERIFY_AUDIT_PACK.html chips",
    caption:
      "Dual EUDR + PPWR browser session KPIs, 0 B · Local badge, EN/DE/FR/NL switcher, cross-regulation EUDR overlap alert, and Combined ZIP bundler sealing AUDIT_MANIFEST.sha256.json + VERIFY_AUDIT_PACK.html.",
  },
  {
    step: "02",
    title: "EUDR Pre-Flight & Browser PII Shield",
    src: "/images/deliverable-step-2-eudr.webp",
    alt: "EUDR Pre-Flight workbench showing 9-plot deterministic triage (4 Passing, 1 Fixable, 4 Blocked), Art. 13 mixed-risk and 6-decimal notices, and active Browser PII Shield with 9 supplier aliases (SUP-001 through SUP-009) and 9 plot aliases stripped locally in browser RAM",
    caption:
      "Live 9-plot deterministic triage (4 Passing / 1 Fixable / 4 Blocked), Art. 13 mixed-risk & >6-decimal notices, and 1-click Browser PII Shield stripping supplier/plot IDs into SUP-001 / PLOT-001 strictly in RAM with local-only re-hydration CSV.",
  },
  {
    step: "03",
    title: "PPWR Art. 12(9) 9-Market GS1 QR & Annex VIII",
    src: "/images/deliverable-step-3-ppwr.webp",
    alt: "PPWR Pack workbench displaying Art. 12(9) 9-market conflict matrix separating Green Dot removal from mandatory FR Triman, IT CONAI, and ES RD 1055/2022 sorting marks alongside a live scannable vector ISO/IEC 18004 GS1 Digital Link QR code and Annex VIII EN standards checklist",
    caption:
      "Real-time 12 Feb 2027 voluntary EPR symbol conflict separation (DE Green Dot ban vs. mandatory FR Triman, IT CONAI, ES RD 1055/2022), live pure-SVG ISO/IEC 18004 GS1 Digital Link QR code (0 B uploaded), and Annex VIII EN standards checklist.",
  },
  {
    step: "04",
    title: "Offline Wi-Fi-Off SHA-256 Verifier (Green Pass)",
    src: "/images/deliverable-step-4-verify.webp",
    alt: "Standalone offline VERIFY_AUDIT_PACK.html displaying VERIFIED: 4/4 files match SHA-256 and canonical root manifest digest with green MATCH badges for child_dds_01.geojson, child_dds_02.geojson, child_dds_03.geojson, and groupReference_manifest.json",
    caption:
      "Standalone VERIFY_AUDIT_PACK.html recomputing Web Crypto SHA-256 digests locally with zero network access (VERIFIED: 4/4 files match SHA-256 and canonical root manifest digest, vendor-neutral sovereign-audit-manifest-v1).",
  },
] as const;

export function DeliveredPortalTour({
  kicker = "Inside a Delivered Portal · 4 Real Views",
  heading = "Inspect the actual client-owned software before you scope a build",
  className = "",
}: DeliveredPortalTourProps = {}) {
  return (
    <section
      id="deliverable-tour"
      aria-labelledby="deliverable-tour-heading"
      className={`scroll-mt-24 space-y-5 ${className}`.trim()}
    >
      <div className="cv-scroll-reveal space-y-2">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-brass">
          {kicker}
        </p>
        <h2
          id="deliverable-tour-heading"
          className="font-display text-2xl font-medium tracking-tight text-ink sm:text-[28px]"
        >
          {heading}
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-ink-secondary">
          Captured directly from our white-labeled synthetic reference portal
          (Nordhafen Trade Advisory on RFC 2606{" "}
          <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-xs text-ink">
            .invalid
          </code>{" "}
          test domain). Every client build replaces 100% of branding, domain,
          and palette with your own with zero vendor badges (AC-01).
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {TOUR_PLATES.map((plate) => (
          <figure
            key={plate.step}
            className="cv-card-lift cv-scroll-reveal flex min-w-0 flex-col overflow-hidden rounded-sm border border-rule bg-sheet"
          >
            <div className="flex items-center justify-between gap-2 border-b border-rule-subtle bg-paper/75 px-4 py-2.5">
              <div className="flex min-w-0 items-center gap-2">
                <span className="shrink-0 font-mono text-[11px] font-semibold tabular-nums text-brass">
                  {plate.step}
                </span>
                <span className="truncate font-sans text-xs font-semibold text-ink sm:text-[13px]">
                  {plate.title}
                </span>
              </div>
              <a
                href={plate.src}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 font-mono text-[10.5px] font-medium text-accent hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xs"
              >
                <span>Open full resolution</span>
                <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            </div>

            <div className="bg-recessed/40 p-2 sm:p-2.5">
              <div className="overflow-hidden rounded-xs border border-rule">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={plate.src}
                  alt={plate.alt}
                  width={1200}
                  height={750}
                  loading="lazy"
                  decoding="async"
                  className="block h-auto w-full object-cover"
                />
              </div>
            </div>

            <figcaption className="flex-1 border-t border-rule-subtle bg-sheet px-4 py-3 text-xs leading-relaxed text-ink-secondary">
              {plate.caption}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
