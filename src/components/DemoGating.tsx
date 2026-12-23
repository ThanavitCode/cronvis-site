"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";

export interface DemoWatermarkOverlayProps {
  label?: string;
  sublabel?: string;
}

const WATERMARK_ROWS = [
  { id: "row-1", offsetClass: "-translate-x-4" },
  { id: "row-2", offsetClass: "translate-x-8" },
  { id: "row-3", offsetClass: "-translate-x-6" },
] as const;

export function DemoWatermarkOverlay({
  label = "DEMO",
  sublabel = "CRONVIS PREVIEW",
}: DemoWatermarkOverlayProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 z-20 overflow-hidden"
    >
      <div className="flex h-full w-full flex-col items-center justify-around gap-8 py-6">
        {WATERMARK_ROWS.map((row) => (
          <div
            key={row.id}
            className={`flex w-[135%] items-center justify-around gap-8 ${row.offsetClass}`}
          >
            {[0, 1, 2].map((colIdx) => (
              <div
                key={`${row.id}-${colIdx}`}
                className="inline-flex shrink-0 -rotate-24 flex-col items-center justify-center whitespace-nowrap rounded-xs border border-ink/[0.08] px-4 py-1.5 text-ink/[0.065]"
              >
                <span className="font-mono text-2xl font-bold uppercase tracking-[0.28em] sm:text-3xl">
                  {label}
                </span>
                {sublabel && (
                  <span className="mt-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.22em]">
                    {sublabel}
                  </span>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export interface DemoLockedRegionProps {
  title: string;
  description: string;
  ctaHref?: string;
  ctaLabel?: string;
  compact?: boolean;
  children: ReactNode;
}

export function DemoLockedRegion({
  title,
  description,
  ctaHref,
  ctaLabel,
  compact = false,
  children,
}: DemoLockedRegionProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-sm ${
        compact ? "min-h-[168px]" : "min-h-[216px]"
      }`}
    >
      <fieldset
        disabled
        aria-disabled="true"
        inert
        data-nosnippet=""
        className="m-0 min-w-0 w-full border-0 p-0 pointer-events-none select-none opacity-40 blur-[2.5px] grayscale-[15%]"
      >
        {children}
      </fieldset>

      <div
        className={`absolute inset-0 z-10 flex items-center justify-center bg-paper/45 backdrop-blur-[1.5px] ${
          compact ? "p-2.5 sm:p-3" : "p-3 sm:p-4"
        }`}
      >
        <div
          className={`w-full rounded-sm border border-rule-strong/60 bg-sheet/95 text-center shadow-xs ${
            compact
              ? "max-w-[300px] px-3.5 py-2.5"
              : "max-w-sm px-4 py-3.5 sm:px-5 sm:py-4"
          }`}
        >
          <div className="inline-flex items-center justify-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-brass">
            <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>DEMO PREVIEW · LOCKED</span>
          </div>

          <p
            className={`font-semibold text-ink ${
              compact
                ? "mt-1 text-xs leading-snug"
                : "mt-1.5 text-sm leading-snug"
            }`}
          >
            {title}
          </p>

          <p
            className={`text-ink-secondary ${
              compact
                ? "mt-1 text-[11px] leading-relaxed"
                : "mt-1 text-xs leading-relaxed"
            }`}
          >
            {description}
          </p>

          {ctaHref && ctaLabel && (
            <div className={compact ? "mt-2.5" : "mt-3"}>
              <Link
                href={ctaHref}
                className={`inline-flex items-center justify-center gap-1.5 rounded-sm bg-ink font-semibold text-sheet transition-colors hover:bg-ink-hover motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-sheet ${
                  compact ? "px-3 py-1.5 text-[11px]" : "px-3.5 py-2 text-xs"
                }`}
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
