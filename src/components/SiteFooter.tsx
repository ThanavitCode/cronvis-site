import Link from "next/link";
import {
  hasPlaceholderBookingUrl,
  hasPlaceholderEmail,
  siteConfig,
} from "@/config/site";
import { BrandMark } from "@/components/BrandMark";
import { CookieSettingsButton } from "@/components/CookieNotice";

export function SiteFooter() {
  const bookingIsPlaceholder = hasPlaceholderBookingUrl();
  const emailIsPlaceholder = hasPlaceholderEmail();
  const socialEntries = Object.entries(siteConfig.socials).filter(
    ([, value]) => Boolean(value && value.trim().length > 0),
  );

  return (
    <footer className="no-print border-t border-obsidian-rule bg-obsidian text-obsidian-ink">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="space-y-3 md:col-span-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-sm text-obsidian-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
            >
              <BrandMark className="h-7 w-7 shrink-0" />
              <span className="font-display text-lg font-medium tracking-tight text-obsidian-ink">
                {siteConfig.brandName}
              </span>
            </Link>
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-brass-light">
              Reg. (EU) 2023/1115 · Reg. (EU) 2025/40
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-obsidian-muted">
              We build custom, self-hosted EUDR &amp; PPWR portals for direct EU
              importers, brand owners, compliance consultancies, customs brokers,
              and EPR Authorised Representatives, deployed on your domain with
              full ownership.
            </p>
            <p className="font-mono text-xs text-obsidian-muted">
              {siteConfig.timezoneLabel}
            </p>
            <p className="font-mono text-[11px] leading-relaxed text-obsidian-muted">
              {siteConfig.vatNote}
            </p>
          </div>

          <div className="space-y-3 text-sm md:col-span-3">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-obsidian-muted">
              Guides &amp; Studio
            </p>
            <ul className="space-y-1.5 text-obsidian-ink/90">
              <li>
                <Link
                  href="/guides/"
                  className="transition-colors hover:text-obsidian-link motion-reduce:transition-none"
                >
                  EUDR &amp; PPWR Guides Hub
                </Link>
              </li>
              <li>
                <Link
                  href="/eudr/taric-checker/"
                  className="transition-colors hover:text-obsidian-link motion-reduce:transition-none"
                >
                  EUDR TARIC Checker
                </Link>
              </li>
              <li>
                <Link
                  href="/ppwr/art-12-9-checker/"
                  className="transition-colors hover:text-obsidian-link motion-reduce:transition-none"
                >
                  PPWR Art. 12(9) Checker
                </Link>
              </li>
              <li>
                <Link
                  href="/guides/eudr-traces-nt-geojson-errors/"
                  className="transition-colors hover:text-obsidian-link motion-reduce:transition-none"
                >
                  TRACES NT GeoJSON Errors
                </Link>
              </li>
              <li>
                <Link
                  href="/guides/ppwr-article-16-annex-viii-guide/"
                  className="transition-colors hover:text-obsidian-link motion-reduce:transition-none"
                >
                  PPWR Art. 16 &amp; Annex VIII
                </Link>
              </li>
              <li>
                <Link
                  href="/guides/self-hosted-vs-saas-eudr-ppwr/"
                  className="transition-colors hover:text-obsidian-link motion-reduce:transition-none"
                >
                  Self-Hosted vs. SaaS TCO
                </Link>
              </li>
              <li>
                <Link
                  href="/about/"
                  className="transition-colors hover:text-obsidian-link motion-reduce:transition-none"
                >
                  About Cronvis
                </Link>
              </li>
              <li>
                <Link
                  href="/brief/"
                  className="transition-colors hover:text-obsidian-link motion-reduce:transition-none"
                >
                  Partner 1-Pager
                </Link>
              </li>
              <li>
                <Link
                  href="/scope/"
                  className="transition-colors hover:text-obsidian-link motion-reduce:transition-none"
                >
                  Scope Estimator
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 text-sm md:col-span-2">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-obsidian-muted">
              Tools &amp; Legal
            </p>
            <ul className="space-y-1.5 text-obsidian-ink/90">
              <li>
                <Link
                  href="/trust/"
                  className="transition-colors hover:text-obsidian-link motion-reduce:transition-none"
                >
                  Trust &amp; DPO Pack
                </Link>
              </li>
              <li>
                <Link
                  href="/sow-preview/"
                  className="transition-colors hover:text-obsidian-link motion-reduce:transition-none"
                >
                  SOW Preview
                </Link>
              </li>
              <li>
                <Link
                  href="/demos/eudr-preflight/"
                  className="transition-colors hover:text-obsidian-link motion-reduce:transition-none"
                >
                  EUDR Pre-Flight
                </Link>
              </li>
              <li>
                <Link
                  href="/demos/ppwr-pack/"
                  className="transition-colors hover:text-obsidian-link motion-reduce:transition-none"
                >
                  PPWR Art. 16 Pack
                </Link>
              </li>
              <li>
                <Link
                  href="/legal/"
                  className="transition-colors hover:text-obsidian-link motion-reduce:transition-none"
                >
                  Terms &amp; Scope
                </Link>
              </li>
              <li>
                <Link
                  href="/legal/#privacy"
                  className="transition-colors hover:text-obsidian-link motion-reduce:transition-none"
                >
                  Privacy &amp; GDPR
                </Link>
              </li>
              <li>
                <Link
                  href="/legal/#imprint"
                  className="transition-colors hover:text-obsidian-link motion-reduce:transition-none"
                >
                  Imprint / Impressum
                </Link>
              </li>
              <li>
                <CookieSettingsButton />
              </li>
            </ul>
          </div>

          <div className="space-y-3 text-sm md:col-span-3">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-obsidian-muted">
              Contact
            </p>
            <ul className="space-y-2 text-obsidian-ink/90">
              <li>
                {emailIsPlaceholder ? (
                  <span className="text-obsidian-muted">
                    Direct email inquiry (activates at launch)
                  </span>
                ) : (
                  <a
                    href={`mailto:${siteConfig.email}`}
                    className="break-all transition-colors hover:text-obsidian-link motion-reduce:transition-none"
                  >
                    {siteConfig.email}
                  </a>
                )}
              </li>
              <li>
                {bookingIsPlaceholder ? (
                  emailIsPlaceholder ? (
                    <span className="text-obsidian-muted">
                      15-min review scheduling (activates at launch)
                    </span>
                  ) : (
                    <a
                      href={`mailto:${siteConfig.email}?subject=${encodeURIComponent(
                        "15-Min Portal Scope Review Request",
                      )}`}
                      className="transition-colors hover:text-obsidian-link motion-reduce:transition-none"
                    >
                      Email to schedule 15-min review
                    </a>
                  )
                ) : siteConfig.bookingUrl.startsWith("/") ? (
                  <Link
                    href={siteConfig.bookingUrl}
                    className="transition-colors hover:text-obsidian-link motion-reduce:transition-none"
                  >
                    Schedule 15-min review
                  </Link>
                ) : (
                  <a
                    href={siteConfig.bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-obsidian-link motion-reduce:transition-none"
                  >
                    Book 15-min review
                  </a>
                )}
              </li>
              {socialEntries.map(([network, url]) => (
                <li key={network}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer me"
                    className={
                      network === "linkedin"
                        ? "transition-colors hover:text-obsidian-link motion-reduce:transition-none"
                        : "capitalize transition-colors hover:text-obsidian-link motion-reduce:transition-none"
                    }
                  >
                    {network === "linkedin" ? "Founder on LinkedIn" : network}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-obsidian-rule pt-6 text-xs text-obsidian-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            We provide software engineering services only: we are not a law
            firm, compliance auditor, EUDR operator, or Authorised
            Representative.
          </p>
          <p className="shrink-0 font-mono text-obsidian-muted">
            © 2026–2027 {siteConfig.brandName}
          </p>
        </div>
      </div>
    </footer>
  );
}
