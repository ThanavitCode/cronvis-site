import Link from "next/link";
import { ArrowRight } from "lucide-react";

const ROUTES = [
  {
    index: "01",
    label: "Home",
    description: "Overview, compliance timeline, ownership comparison, and pricing",
    href: "/",
  },
  {
    index: "02",
    label: "EUDR Pre-Flight",
    description: "Browser-only GeoJSON, KML, and CSV validator and child-DDS splitter",
    href: "/demos/eudr-preflight/",
  },
  {
    index: "03",
    label: "PPWR Pack",
    description: "Art. 16 supplier pack and unsigned Annex VIII draft exporter",
    href: "/demos/ppwr-pack/",
  },
  {
    index: "04",
    label: "EUDR & PPWR Guides",
    description: "2026–2030 enforcement deadlines (.ics), checklists, and 22 regulatory FAQs",
    href: "/guides/",
  },
  {
    index: "05",
    label: "1-Page Partner Brief",
    description: "Printable commercial summary of fixed pricing, privacy, and safeguards",
    href: "/brief/",
  },
  {
    index: "06",
    label: "Scope a Build",
    description: "Itemized 60-second EUR portal scope estimator and brief",
    href: "/scope/",
  },
] as const;

export default function NotFound() {
  return (
    <section className="flex min-h-[65vh] items-center bg-paper">
      <div className="mx-auto w-full max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <svg
            viewBox="0 0 18 18"
            className="h-4 w-4 shrink-0 text-brass"
            fill="none"
            aria-hidden="true"
          >
            <line x1="9" y1="0" x2="9" y2="18" stroke="currentColor" strokeWidth="1" />
            <line x1="0" y1="9" x2="18" y2="9" stroke="currentColor" strokeWidth="1" />
            <circle cx="9" cy="9" r="3" fill="#F5F3EC" stroke="currentColor" strokeWidth="1" />
          </svg>
          <span className="font-mono text-xs font-medium uppercase tracking-[0.12em] text-brass">
            404 · Route not found
          </span>
        </div>

        <h1 className="mt-5 font-display text-4xl font-normal tracking-[-0.025em] text-ink sm:text-5xl">
          This portal route does not exist.
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
          We could not locate the requested address. Continue from the structured
          index below to inspect our live browser workbenches or scope a custom
          build.
        </p>

        <nav
          aria-label="Suggested routes"
          className="mt-10 border-y border-rule divide-y divide-rule"
        >
          {ROUTES.map((route) => (
            <Link
              key={route.href}
              href={route.href}
              className="group flex items-center justify-between gap-4 px-2 py-4 transition-colors hover:bg-sheet motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset sm:px-3"
            >
              <div className="flex min-w-0 items-baseline gap-4">
                <span className="shrink-0 font-mono text-xs text-ink-muted">
                  {route.index}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink group-hover:text-accent">
                    {route.label}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {route.description}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className="hidden font-mono text-xs text-ink-muted sm:inline">
                  {route.href}
                </span>
                <ArrowRight
                  className="h-4 w-4 text-ink-secondary transition-transform group-hover:translate-x-0.5 group-hover:text-ink motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                  aria-hidden="true"
                />
              </div>
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
}
