import Link from "next/link";
import {
  ArrowRight,
  Download,
  ExternalLink,
  FileCode2,
  FileText,
  MessageSquareQuote,
  ShieldCheck,
  Video,
} from "lucide-react";
import { siteConfig } from "@/config/site";

export interface ProofAndWalkthroughProps {
  layout?: "grid" | "wide";
  variant?: "dark" | "light";
}

const VERIFY_CARDS = [
  {
    index: "01",
    icon: "shield",
    title: "Live 0-Byte Egress Self-Test & 25-Q DPO Spec",
    body: "Run a browser resource-timing check on synthetic EUDR data and read the complete NIS2 / ISO 27001 / SIG-Lite DPO specification without signing an NDA.",
    href: "/trust/",
    cta: "Open Trust & DPO Hub",
    download: false,
  },
  {
    index: "02",
    icon: "download",
    title: "Offline SHA-256 Specimen ZIP (VERIFY_AUDIT_PACK.html)",
    body: "Download the synthetic EUDR/PPWR audit bundle, cut Wi-Fi, and open VERIFY_AUDIT_PACK.html locally to see green Web Crypto SHA-256 verification offline.",
    href: "/trust/cronvis-synthetic-audit-specimen.zip",
    cta: "Download Specimen ZIP",
    download: true,
  },
  {
    index: "03",
    icon: "code",
    title: "CycloneDX SBOM & Hardened Nginx/Docker Configs",
    body: "Inspect 474 locked components (8 direct runtime deps, 0 telemetry/AI/map SDKs) plus Dockerfile, nginx.conf, and Cloudflare Pages _headers directly.",
    href: "/trust/#downloads",
    cta: "Inspect SBOM & Configs",
    download: false,
  },
  {
    index: "04",
    icon: "doc",
    title: "Fixed-Fee SOW, AC-01–AC-05 & SEPA VoP Guide",
    body: "Preview the full commercial SOW, pre-IP-transfer 5-day cure / 100% refund gate, and EU 2024/886 SEPA VoP exact-match holder verification steps.",
    href: "/sow-preview/",
    cta: "Preview Redacted SOW",
    download: false,
  },
] as const;

function ProofCardIcon({
  name,
  className,
}: {
  name: (typeof VERIFY_CARDS)[number]["icon"];
  className: string;
}) {
  if (name === "download") {
    return <Download className={className} aria-hidden="true" />;
  }
  if (name === "code") {
    return <FileCode2 className={className} aria-hidden="true" />;
  }
  if (name === "doc") {
    return <FileText className={className} aria-hidden="true" />;
  }
  return <ShieldCheck className={className} aria-hidden="true" />;
}

export function ProofAndWalkthrough({
  variant = "dark",
}: ProofAndWalkthroughProps = {}) {
  const { testimonials, walkthroughVideoUrl } = siteConfig;
  const trimmedVideoUrl = walkthroughVideoUrl.trim();
  const hasVideo = /^https?:\/\//i.test(trimmedVideoUrl);
  const hasTestimonials = testimonials.length > 0;
  const isDark = variant === "dark";

  const sectionClass = isDark
    ? "scroll-mt-20 bg-obsidian text-obsidian-ink"
    : "scroll-mt-20 bg-paper text-ink";
  const cardClass = isDark
    ? "rounded-sm border border-obsidian-rule bg-obsidian-raised p-5 sm:p-6"
    : "rounded-sm border border-rule bg-sheet p-5 sm:p-6";
  const linkClass = isDark
    ? "inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-obsidian-link hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link rounded-xs"
    : "inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xs";

  return (
    <section id="proof" className={sectionClass}>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="mb-7 space-y-2">
          <p
            className={`font-mono text-[11px] font-medium uppercase tracking-widest ${
              isDark ? "text-brass-light" : "text-brass"
            }`}
          >
            Proof &amp; verification · No NDA required
          </p>
          <h2
            className={`font-display text-2xl font-medium tracking-tight sm:text-3xl ${
              isDark ? "text-obsidian-ink" : "text-ink"
            }`}
          >
            {hasTestimonials
              ? "Client feedback from self-hosted deployments."
              : "Verify every claim yourself in 60 seconds."}
          </h2>
          {!hasTestimonials && (
            <p
              className={`max-w-2xl text-sm leading-relaxed ${
                isDark ? "text-obsidian-muted" : "text-ink-secondary"
              }`}
            >
              Inspect live proof artifacts directly before we ever speak. Named
              client references are published only with written approval after
              production handoff.
            </p>
          )}
        </div>

        {hasTestimonials ? (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((item, idx) => (
                <figure
                  key={`${item.author}-${item.firm}-${idx}`}
                  className={`flex min-w-0 flex-col justify-between ${cardClass}`}
                >
                  <div>
                    <MessageSquareQuote
                      className={`h-5 w-5 ${
                        isDark ? "text-obsidian-link" : "text-accent"
                      }`}
                      aria-hidden="true"
                    />
                    <blockquote
                      className={`mt-3 text-sm leading-relaxed ${
                        isDark ? "text-obsidian-ink/90" : "text-ink-secondary"
                      }`}
                    >
                      &ldquo;{item.quote}&rdquo;
                    </blockquote>
                  </div>
                  <figcaption
                    className={`mt-5 border-t pt-3 ${
                      isDark ? "border-obsidian-rule" : "border-rule-subtle"
                    }`}
                  >
                    <p
                      className={`text-sm font-semibold ${
                        isDark ? "text-obsidian-ink" : "text-ink"
                      }`}
                    >
                      {item.author}
                    </p>
                    <p
                      className={`text-xs ${
                        isDark ? "text-obsidian-muted" : "text-ink-muted"
                      }`}
                    >
                      {item.role} · {item.firm}
                    </p>
                    <span
                      className={`mt-2 inline-block rounded-sm border px-2 py-0.5 font-mono text-[10px] font-medium ${
                        isDark
                          ? "border-obsidian-rule bg-obsidian text-obsidian-muted"
                          : "border-rule bg-paper text-ink-muted"
                      }`}
                    >
                      {item.market}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>

            <WalkthroughCard
              hasVideo={hasVideo}
              videoUrl={trimmedVideoUrl}
              layout="wide"
              variant={variant}
            />
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {VERIFY_CARDS.map((card) => (
                <article
                  key={card.index}
                  className={`flex min-w-0 flex-col justify-between gap-4 ${cardClass}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-[11px] font-semibold tabular-nums ${
                          isDark ? "text-brass-light" : "text-brass"
                        }`}
                      >
                        {card.index}
                      </span>
                      <ProofCardIcon
                        name={card.icon}
                        className={`h-4 w-4 shrink-0 ${
                          isDark ? "text-obsidian-link" : "text-accent"
                        }`}
                      />
                    </div>
                    <h3
                      className={`mt-3 font-sans text-sm font-semibold leading-snug sm:text-base ${
                        isDark ? "text-obsidian-ink" : "text-ink"
                      }`}
                    >
                      {card.title}
                    </h3>
                    <p
                      className={`mt-2 text-xs leading-relaxed sm:text-[13px] ${
                        isDark ? "text-obsidian-muted" : "text-ink-secondary"
                      }`}
                    >
                      {card.body}
                    </p>
                  </div>
                  <div
                    className={`border-t pt-3 ${
                      isDark ? "border-obsidian-rule" : "border-rule-subtle"
                    }`}
                  >
                    {card.download ? (
                      <a href={card.href} download className={linkClass}>
                        <span>{card.cta}</span>
                        <Download
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                      </a>
                    ) : (
                      <Link href={card.href} className={linkClass}>
                        <span>{card.cta}</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>

            <p className="pt-1">
              <Link
                href="/trust/#deliverable-tour"
                className={`cv-cta-group ${linkClass}`}
              >
                <span>See 4 unredacted screenshots inside a delivered portal</span>
                <ArrowRight
                  className="cv-cta-arrow h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
              </Link>
            </p>

            {hasVideo && (
              <WalkthroughCard
                hasVideo={hasVideo}
                videoUrl={trimmedVideoUrl}
                layout="wide"
                variant={variant}
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function WalkthroughCard({
  hasVideo,
  videoUrl,
  layout,
  variant,
}: {
  hasVideo: boolean;
  videoUrl: string;
  layout: "wide" | "stacked";
  variant: "dark" | "light";
}) {
  const isDark = variant === "dark";
  const surfaceClass = isDark
    ? "rounded-sm border border-obsidian-rule bg-obsidian-raised p-6"
    : "rounded-sm border border-rule bg-sheet p-6";
  const containerClass =
    layout === "wide"
      ? `flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center ${surfaceClass}`
      : `flex h-full flex-col justify-between ${surfaceClass}`;
  const primaryBtnClass = isDark
    ? "inline-flex items-center justify-center gap-2 rounded-sm bg-obsidian-link px-4 py-2.5 text-xs font-semibold text-obsidian transition-colors hover:bg-obsidian-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-ink"
    : "inline-flex items-center justify-center gap-2 rounded-sm bg-ink px-4 py-2.5 text-xs font-semibold text-sheet transition-colors hover:bg-ink-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

  return (
    <div className={containerClass}>
      <div className="min-w-0 space-y-3">
        <div className="flex items-center gap-2">
          <Video
            className={`h-4 w-4 shrink-0 ${
              isDark ? "text-obsidian-link" : "text-accent"
            }`}
            aria-hidden="true"
          />
          <h3
            className={`text-sm font-semibold ${
              isDark ? "text-obsidian-ink" : "text-ink"
            }`}
          >
            {hasVideo
              ? "3-Minute Branded Walkthrough"
              : "Request a free 15-minute sample-file review or Annotated Teardown Pack"}
          </h3>
        </div>

        {hasVideo ? (
          <p
            className={`text-xs leading-relaxed ${
              isDark ? "text-obsidian-muted" : "text-ink-secondary"
            }`}
          >
            We walk through the live White-Label Bar, zero-upload EUDR
            pre-flight check and child-DDS splitter, and PPWR Art. 16 A4 dossier
            plus tailored scope &amp; timeline summary end to end.
          </p>
        ) : (
          <div className="space-y-2.5">
            <p
              className={`text-xs leading-relaxed ${
                isDark ? "text-obsidian-muted" : "text-ink-secondary"
              }`}
            >
              Send us your firm name, target module, or one anonymized supplier
              file. We run a free 15-minute review or send an Annotated Teardown
              Pack (written findings + branded preview screenshots) covering:
            </p>
            <ul
              className={`space-y-1.5 border-l pl-3 text-xs leading-snug ${
                isDark
                  ? "border-obsidian-rule text-obsidian-ink/90"
                  : "border-rule text-ink-secondary"
              }`}
            >
              <li>Live White-Label Bar in your firm&apos;s palette</li>
              <li>Zero-upload EUDR pre-flight check + child-DDS splitter</li>
              <li>PPWR Art. 16 A4 dossier + tailored scope &amp; timeline summary</li>
            </ul>
          </div>
        )}
      </div>

      <div className={layout === "wide" ? "shrink-0" : "mt-5"}>
        {hasVideo ? (
          <a
            href={videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={primaryBtnClass}
          >
            <span>Watch 3-min walkthrough</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ) : (
          <Link href="/#book" className={primaryBtnClass}>
            <span>Request Annotated Teardown Pack</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>
    </div>
  );
}
