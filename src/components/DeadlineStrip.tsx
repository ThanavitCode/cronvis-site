import { DeadlineIcsButton } from "@/components/DeadlineIcsButton";

interface ComplianceMilestone {
  index: string;
  date: string;
  regulation: "PPWR" | "EUDR";
  citation: string;
  status?: {
    label: string;
    tone: "live" | "wave";
  };
  title: string;
  detail: string;
}

const MILESTONES: readonly ComplianceMilestone[] = [
  {
    index: "01",
    date: "12 Aug 2026",
    regulation: "PPWR",
    citation: "Art. 5(5) · Art. 67",
    status: { label: "Live", tone: "live" },
    title: "General application",
    detail:
      "Food-contact PFAS caps apply (<25 ppb single, <250 ppb sum, <50 ppm total incl. polymers) alongside Annex VIII declarations.",
  },
  {
    index: "02",
    date: "30 Dec 2026",
    regulation: "EUDR",
    citation: "Reg. 2025/2650",
    status: { label: "Wave 1", tone: "wave" },
    title: "Main EUDR intake",
    detail:
      "Medium/large operators, downstream actors, traders, and micro/small timber operators previously under EUTR.",
  },
  {
    index: "03",
    date: "12 Feb 2027",
    regulation: "PPWR",
    citation: "Art. 12(9) · Art. 68",
    title: "Penalties & artwork",
    detail:
      "National penalty regimes apply; standalone printed voluntary EPR symbols end on new packs (open digital carrier only if used).",
  },
  {
    index: "04",
    date: "30 Jun 2027",
    regulation: "EUDR",
    citation: "Art. 38(3)",
    title: "Micro/small non-EUTR",
    detail:
      "Natural persons and micro/small operators established on or before 31 Dec 2024 covering non-EUTR commodities.",
  },
  {
    index: "05",
    date: "30 Dec 2027",
    regulation: "EUDR",
    citation: "Reg. 2026/2102",
    title: "Annex I additions",
    detail:
      "Soluble coffee (CN 2101 11 00), frozen cattle tongues (ex 0206 21 00), and 16 additional oil-palm derivative codes.",
  },
  {
    index: "06",
    date: "01 Jan 2030",
    regulation: "PPWR",
    citation: "Art. 6 · 7 · 24",
    title: "Circularity & void caps",
    detail:
      "Recyclability grades (A/B/C), minimum plastic PCR targets, and the 50% empty-space ceiling for grouped and e-commerce packs.",
  },
] as const;

export function DeadlineStrip() {
  return (
    <div className="space-y-6 border-y border-rule py-7 sm:py-8">
      <div className="flex flex-col gap-3 border-b border-rule-subtle pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-1">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-brass">
            Statutory Horizon · 2026–2030
          </p>
          <h3 className="font-display text-xl font-medium tracking-tight text-ink sm:text-2xl">
            Six staggered EUDR and PPWR application dates.
          </h3>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Supplier intake spans more than three years of phased entry dates,
            so ownership outlasts a single filing wave.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-xs border-2 border-brass bg-sheet"
              aria-hidden="true"
            />
            <span>PPWR · Reg. (EU) 2025/40</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-xs border-2 border-accent bg-sheet"
              aria-hidden="true"
            />
            <span>EUDR · Reg. (EU) 2023/1115</span>
          </span>
          <DeadlineIcsButton />
        </div>
      </div>

      {/* Dual-track horizontal axis on lg+; vertical left-rail timeline on <lg */}
      <div className="relative lg:pl-12">
        {/* Desktop left rail labels & parallel tracks */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block"
        >
          <span className="absolute top-[11px] left-0 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-brass">
            PPWR
          </span>
          <div className="absolute top-[17px] right-0 left-12 h-px bg-brass/45" />

          <span className="absolute top-[33px] left-0 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-accent">
            EUDR
          </span>
          <div className="absolute top-[39px] right-0 left-12 h-px bg-accent/45" />
        </div>

        <ol className="relative space-y-5 before:absolute before:top-2 before:bottom-2 before:left-[5px] before:w-px before:bg-rule lg:grid lg:grid-cols-6 lg:gap-x-4 lg:space-y-0 lg:before:hidden">
          {MILESTONES.map((item) => {
            const isEudr = item.regulation === "EUDR";
            const nodeBorder = isEudr ? "border-accent" : "border-brass";
            const stemColor = isEudr ? "bg-accent/55" : "bg-brass/55";
            const topRule = isEudr ? "lg:border-t-accent" : "lg:border-t-brass";
            const isActive = Boolean(item.status);

            return (
              <li
                key={item.index}
                className="relative min-w-0 pl-7 lg:pl-0"
              >
                {/* Mobile left-rail node */}
                <span
                  aria-hidden="true"
                  className={`absolute top-1.5 left-0 flex h-3 w-3 items-center justify-center rounded-xs border-2 bg-sheet lg:hidden ${nodeBorder}`}
                >
                  {isActive && (
                    <span
                      className={`h-1 w-1 ${
                        item.status?.tone === "live"
                          ? "bg-status-pass"
                          : "bg-accent"
                      }`}
                    />
                  )}
                </span>

                {/* Desktop axis node & vertical drop-stem */}
                <div
                  aria-hidden="true"
                  className="relative hidden h-14 lg:block"
                >
                  <span
                    className={`absolute left-0 z-10 flex h-3 w-3 items-center justify-center rounded-xs border-2 bg-sheet ${nodeBorder} ${
                      isEudr ? "top-[33px]" : "top-[11px]"
                    }`}
                  >
                    {isActive && (
                      <span
                        className={`h-1 w-1 ${
                          item.status?.tone === "live"
                            ? "bg-status-pass"
                            : "bg-accent"
                        }`}
                      />
                    )}
                  </span>
                  <span
                    className={`absolute bottom-0 left-[5px] w-px ${stemColor} ${
                      isEudr ? "top-[45px]" : "top-[23px]"
                    }`}
                  />
                </div>

                {/* Milestone ledger column */}
                <div
                  className={`border-b border-rule-subtle pb-4 lg:border-t-2 lg:border-b-0 lg:bg-sheet/70 lg:px-3 lg:pt-3 lg:pb-3.5 ${topRule}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="font-mono text-[10px] font-medium tabular-nums text-ink-muted">
                      {item.index} · {item.regulation}
                    </span>
                    {item.status && (
                      <span
                        className={`rounded-sm border px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider ${
                          item.status.tone === "live"
                            ? "border-status-pass-border bg-status-pass-bg text-status-pass"
                            : "border-accent/25 bg-accent-soft text-accent"
                        }`}
                      >
                        {item.status.label}
                      </span>
                    )}
                  </div>

                  <p className="mt-1.5 font-mono text-xs font-semibold tabular-nums text-ink">
                    {item.date}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] text-ink-muted">
                    {item.citation}
                  </p>
                  <p className="mt-2 text-sm font-semibold leading-snug text-ink">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                    {item.detail}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <p className="font-mono text-[11px] leading-relaxed text-ink-muted">
        Static statutory reference dates (Reg. (EU) 2025/40; Reg. (EU)
        2023/1115 as amended by 2025/2650 &amp; 2026/2102). Confirm
        entity-specific applicability with qualified EU legal counsel.
      </p>
    </div>
  );
}
