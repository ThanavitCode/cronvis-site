import Link from "next/link";
import {
  ArrowRight,
  ExternalLink,
  MessageSquareQuote,
  ShieldCheck,
  Video,
} from "lucide-react";
import { siteConfig } from "@/config/site";

export interface ProofAndWalkthroughProps {
  layout?: "grid" | "wide";
  variant?: "dark" | "light";
}

const VERIFY_STEPS = [
  {
    index: "01",
    text: "Test both live demos directly in your browser with no signup or file upload.",
  },
  {
    index: "02",
    text: "Confirm directly that supplier files never leave your computer, or request our private IT/DPO security briefing during scoping (under NDA).",
  },
  {
    index: "03",
    text: "Review our printable Privacy & GDPR sheet and Terms, including staging-gate approval and Wise transfer terms.",
  },
  {
    index: "04",
    text: "Start with a free 15-minute sample-file review (live review or 3-minute branded walkthrough video) before signing a single-invoice SOW.",
  },
] as const;

export function ProofAndWalkthrough({
  layout = "grid",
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
    ? "rounded-sm border border-obsidian-rule bg-obsidian-raised p-6"
    : "rounded-sm border border-rule bg-sheet p-6";
  const secondaryBtnClass = isDark
    ? "inline-flex items-center gap-1.5 rounded-sm border border-obsidian-rule bg-transparent px-3.5 py-2 text-xs font-semibold text-obsidian-ink transition-colors hover:border-obsidian-muted hover:bg-obsidian focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link"
    : "inline-flex items-center gap-1.5 rounded-sm border border-rule bg-paper px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-recessed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";
  const linkClass = isDark
    ? "font-mono text-xs text-obsidian-link hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link rounded-xs"
    : "font-mono text-xs text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xs";

  return (
    <section id="proof" className={sectionClass}>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="mb-7 space-y-2">
          <p
            className={`font-mono text-[11px] font-medium uppercase tracking-widest ${
              isDark ? "text-brass-light" : "text-brass"
            }`}
          >
            Proof &amp; walkthrough
          </p>
          <h2
            className={`font-display text-2xl font-medium tracking-tight sm:text-3xl ${
              isDark ? "text-obsidian-ink" : "text-ink"
            }`}
          >
            {hasTestimonials
              ? "Client feedback from self-hosted deployments."
              : "Inspectable engineering: verify every claim before you commit."}
          </h2>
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
          <div
            className={
              layout === "wide"
                ? "space-y-5"
                : "grid grid-cols-1 gap-5 lg:grid-cols-12"
            }
          >
            <div
              className={`flex min-w-0 flex-col justify-between ${cardClass} ${
                layout === "wide" ? "" : "lg:col-span-7"
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck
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
                    Verify Before You Commit
                  </h3>
                </div>

                <ol
                  className={`mt-4 divide-y border-y text-xs leading-relaxed ${
                    isDark
                      ? "divide-obsidian-rule border-obsidian-rule text-obsidian-ink/90"
                      : "divide-rule-subtle border-rule text-ink-secondary"
                  }`}
                >
                  {VERIFY_STEPS.map((step) => (
                    <li key={step.index} className="flex items-start gap-3 py-2.5">
                      <span
                        className={`shrink-0 font-mono text-[11px] font-semibold tabular-nums ${
                          isDark ? "text-brass-light" : "text-brass"
                        }`}
                      >
                        {step.index}
                      </span>
                      <span>{step.text}</span>
                    </li>
                  ))}
                </ol>

                <p
                  className={`mt-3 text-xs leading-relaxed ${
                    isDark ? "text-obsidian-muted" : "text-ink-muted"
                  }`}
                >
                  Named client references are published only with written approval
                  after production handoff.
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-4">
                <Link href="/#demos" className={secondaryBtnClass}>
                  <span>Inspect both live demos</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link href="/legal/?tab=privacy" className={linkClass}>
                  Privacy &amp; GDPR
                </Link>
                <Link href="/legal/?tab=terms" className={linkClass}>
                  Terms &amp; Scope
                </Link>
              </div>
            </div>

            <div className={layout === "wide" ? "min-w-0" : "min-w-0 lg:col-span-5"}>
              <WalkthroughCard
                hasVideo={hasVideo}
                videoUrl={trimmedVideoUrl}
                layout={layout === "wide" ? "wide" : "stacked"}
                variant={variant}
              />
            </div>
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
              : "Request a free 15-minute sample-file review or 3-minute walkthrough video"}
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
              file. We run a free 15-minute review or record a concise 3-minute
              branded walkthrough covering:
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
            <span>Request 3-min walkthrough</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>
    </div>
  );
}
