"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { BrandMark } from "@/components/BrandMark";

const NAV_LINKS = [
  { label: "EUDR Demo", href: "/demos/eudr-preflight/" },
  { label: "PPWR Demo", href: "/demos/ppwr-pack/" },
  { label: "Guides", href: "/guides/" },
  { label: "Why Self-Hosted", href: "/#compare" },
  { label: "Pricing", href: "/#pricing" },
];

function normalizeRoute(path: string): string {
  return path.replace(/\/+$/, "") || "/";
}

export function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const currentNorm = normalizeRoute(pathname);
  const [openPath, setOpenPath] = useState<string | null>(null);
  const mobileOpen = openPath === pathname;

  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenPath(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="no-print cv-sticky-header sticky top-0 z-40">
      <div className="cv-sticky-header-inner border-b border-rule bg-paper/95 backdrop-blur transition-shadow duration-200 motion-reduce:transition-none">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex min-w-0 items-center gap-2.5 rounded-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
        >
          <BrandMark className="h-7 w-7 shrink-0" />
          <span className="font-display text-lg font-medium tracking-tight text-ink">
            {siteConfig.brandName}
          </span>
          <span
            className="hidden h-4 w-px bg-rule sm:block"
            aria-hidden="true"
          />
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted sm:inline">
            Compliance Tooling
          </span>
        </Link>

        <nav
          className="hidden h-full items-stretch gap-5 xl:gap-6 lg:flex"
          aria-label="Primary"
        >
          {NAV_LINKS.map((item) => {
            const isHash = item.href.includes("#");
            const active =
              !isHash && normalizeRoute(item.href) === currentNorm;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center border-b-2 text-sm transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset ${
                  active
                    ? "border-ink font-medium text-ink"
                    : "border-transparent font-normal text-ink-secondary hover:border-rule-strong hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center lg:flex">
          <Link
            href="/scope/"
            aria-current={currentNorm === "/scope" ? "page" : undefined}
            className="inline-flex items-center justify-center rounded-sm bg-ink px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-ink-hover motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
          >
            Scope a Build
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-rule-strong bg-sheet text-ink transition-colors hover:bg-recessed lg:hidden cursor-pointer motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-panel"
          aria-label={
            mobileOpen ? "Close navigation menu" : "Open navigation menu"
          }
          onClick={() =>
            setOpenPath((prev) => (prev === pathname ? null : pathname))
          }
        >
          {mobileOpen ? (
            <X className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Menu className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-nav-panel"
          className="border-t border-rule bg-sheet px-4 py-4 lg:hidden"
        >
          <nav
            className="flex flex-col divide-y divide-rule-subtle"
            aria-label="Mobile navigation"
          >
            {NAV_LINKS.map((item) => {
              const isHash = item.href.includes("#");
              const active =
                !isHash && normalizeRoute(item.href) === currentNorm;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpenPath(null)}
                  className={`border-l-2 py-2.5 pl-3 pr-2 text-sm transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset ${
                    active
                      ? "border-ink bg-recessed/70 font-medium text-ink"
                      : "border-transparent font-normal text-ink-secondary hover:bg-paper hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-3">
              <Link
                href="/scope/"
                aria-current={currentNorm === "/scope" ? "page" : undefined}
                onClick={() => setOpenPath(null)}
                className="inline-flex w-full items-center justify-center rounded-sm bg-ink px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ink-hover motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-sheet"
              >
                Scope a Build
              </Link>
            </div>
          </nav>
        </div>
      )}
      </div>
    </header>
  );
}
