"use client";

import { Printer } from "lucide-react";

export function PrintPageButton({
  label = "Print / Save A4 PDF",
}: {
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-recessed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-sheet motion-reduce:transition-none"
    >
      <Printer className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
