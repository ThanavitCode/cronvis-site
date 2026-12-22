"use client";

import { type CSSProperties, useMemo, useState } from "react";
import { siteConfig } from "@/config/site";

type BuildTierOption = "introductory" | "standard" | "dual";
type HostingOption = "eu-static" | "vercel-pro";
type HorizonMonths = 12 | 24 | 36 | 60;

const fmt = (n: number) => n.toLocaleString("en-IE");

export function TcoCalculator() {
  const [saasMonthly, setSaasMonthly] = useState<number>(349);
  const [buildTier, setBuildTier] = useState<BuildTierOption>("introductory");
  const [hosting, setHosting] = useState<HostingOption>("eu-static");
  const [horizon, setHorizon] = useState<HorizonMonths>(24);
  const [updatesPerYear, setUpdatesPerYear] = useState<number>(1);

  const calc = useMemo(() => {
    const upfront =
      buildTier === "introductory"
        ? siteConfig.pricing.portal
        : buildTier === "standard"
          ? 2600
          : siteConfig.pricing.dualModule;

    const monthlyHost = hosting === "eu-static" ? 0 : 20;
    const hostCost = monthlyHost * horizon;
    const years = horizon / 12;
    const totalUpdates = updatesPerYear * years;
    const updateCost = totalUpdates * siteConfig.pricing.maintenancePerUpdate;
    const ownTotal = upfront + hostCost + updateCost;
    const saasTotal = saasMonthly * horizon;
    const netSavings = saasTotal - ownTotal;

    const annualizedOwnMonthly =
      monthlyHost + (updatesPerYear * siteConfig.pricing.maintenancePerUpdate) / 12;
    const monthlyDelta = saasMonthly - annualizedOwnMonthly;
    const paybackMonths =
      monthlyDelta > 0 ? Math.ceil(upfront / monthlyDelta) : null;

    const maxBar = Math.max(ownTotal, saasTotal, 1);

    return {
      upfront,
      hostCost,
      totalUpdates,
      updateCost,
      ownTotal,
      saasTotal,
      netSavings,
      paybackMonths,
      ownPct: Math.max(6, Math.round((ownTotal / maxBar) * 100)),
      saasPct: Math.max(6, Math.round((saasTotal / maxBar) * 100)),
    };
  }, [buildTier, hosting, horizon, saasMonthly, updatesPerYear]);

  const saasWins = calc.netSavings <= 0;

  return (
    <div className="overflow-hidden rounded-sm border border-rule bg-sheet">
      <div className="flex flex-col gap-1 border-b border-rule bg-paper px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2">
          <span className="rounded-xs border border-rule-strong bg-sheet px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
            TCO
          </span>
          <h3 className="text-sm font-semibold tracking-tight text-ink sm:text-base">
            Ownership Ledger: Owned Portal vs. Rented Compliance SaaS
          </h3>
        </div>
        <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
          Excl. VAT · EUR
        </span>
      </div>

      <div className="grid grid-cols-1 divide-y divide-rule lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Left Column: Assumptions */}
        <div className="min-w-0 space-y-5 p-5 sm:p-6 lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
              <label htmlFor="tco-saas-slider" className="font-medium text-ink">
                Comparable SaaS seat / workspace rent{" "}
                <span className="font-normal text-ink-muted">
                  (illustrative SaaS benchmark)
                </span>
              </label>
              <span className="font-mono font-semibold tabular-nums text-accent">
                €{fmt(saasMonthly)}/mo
              </span>
            </div>
            <input
              id="tco-saas-slider"
              type="range"
              min={99}
              max={1500}
              step={10}
              value={saasMonthly}
              aria-valuetext={`€${fmt(saasMonthly)} per month`}
              onChange={(e) => setSaasMonthly(Number(e.target.value))}
              style={
                {
                  "--slider-pct": `${((saasMonthly - 99) / (1500 - 99)) * 100}%`,
                } as CSSProperties
              }
              className="cv-range-slider mt-2"
            />
            <div className="mt-1 flex justify-between font-mono text-[11px] tabular-nums text-ink-muted">
              <span>€99/mo</span>
              <span>€349/mo</span>
              <span>€1,500/mo</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-rule-subtle pt-4 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                Portal build tier
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: "introductory", label: `€${fmt(siteConfig.pricing.portal)}` },
                  { id: "standard", label: "€2,600" },
                  { id: "dual", label: `€${fmt(siteConfig.pricing.dualModule)}` },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={buildTier === opt.id}
                    onClick={() => setBuildTier(opt.id as BuildTierOption)}
                    className={`cursor-pointer rounded-sm border px-2 py-1.5 font-mono text-xs font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      buildTier === opt.id
                        ? "border-ink bg-ink text-sheet"
                        : "border-rule bg-paper text-ink-secondary hover:bg-recessed"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-[11px] leading-snug text-ink-muted">
                Introductory (€{fmt(siteConfig.pricing.portal)}) · Standard midpoint
                (€2,600) · Dual (€{fmt(siteConfig.pricing.dualModule)})
              </p>
            </div>

            <div>
              <span className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                Evaluation horizon
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {([12, 24, 36, 60] as HorizonMonths[]).map((mo) => (
                  <button
                    key={mo}
                    type="button"
                    aria-pressed={horizon === mo}
                    onClick={() => setHorizon(mo)}
                    className={`cursor-pointer rounded-sm border px-2 py-1.5 font-mono text-xs font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      horizon === mo
                        ? "border-ink bg-ink text-sheet"
                        : "border-rule bg-paper text-ink-secondary hover:bg-recessed"
                    }`}
                  >
                    {mo} mo
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-[11px] leading-snug text-ink-muted">
                60 mo matches the 5-year EUDR Art. 12 &amp; PPWR Art. 15
                statutory retention period.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-rule-subtle pt-4 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                Commercial static hosting
              </span>
              <div className="space-y-1.5">
                <button
                  type="button"
                  aria-pressed={hosting === "eu-static"}
                  onClick={() => setHosting("eu-static")}
                  className={`block w-full cursor-pointer rounded-sm border px-2.5 py-2 text-left text-xs leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    hosting === "eu-static"
                      ? "border-ink bg-ink font-medium text-sheet"
                      : "border-rule bg-paper text-ink-secondary hover:bg-recessed"
                  }`}
                >
                  Your EU static host or Cloudflare Pages (€0–€5/mo)
                </button>
                <button
                  type="button"
                  aria-pressed={hosting === "vercel-pro"}
                  onClick={() => setHosting("vercel-pro")}
                  className={`block w-full cursor-pointer rounded-sm border px-2.5 py-2 text-left text-xs leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    hosting === "vercel-pro"
                      ? "border-ink bg-ink font-medium text-sheet"
                      : "border-rule bg-paper text-ink-secondary hover:bg-recessed"
                  }`}
                >
                  Vercel Pro or managed EU server (€20/mo)
                </button>
              </div>
              <p className="mt-1.5 text-[11px] leading-snug text-ink-muted">
                Static option is modeled at €0/mo (or ≈€5/mo on EU nginx). Vercel
                Hobby is non-commercial; Pro is USD 20/seat/mo (≈€19, modeled at
                €20).
              </p>
            </div>

            <div>
              <span className="mb-1.5 block font-mono text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                Optional schema updates / yr (€
                {fmt(siteConfig.pricing.maintenancePerUpdate)})
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {[0, 1, 2].map((u) => (
                  <button
                    key={u}
                    type="button"
                    aria-pressed={updatesPerYear === u}
                    onClick={() => setUpdatesPerYear(u)}
                    className={`cursor-pointer rounded-sm border px-2 py-1.5 font-mono text-xs font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      updatesPerYear === u
                        ? "border-ink bg-ink text-sheet"
                        : "border-rule bg-paper text-ink-secondary hover:bg-recessed"
                    }`}
                  >
                    {u}×/yr
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-[11px] leading-snug text-ink-muted">
                Optional flat-fee updates from our studio, or maintain the repo
                with any web developer.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Hairline Ownership Ledger */}
        <div
          aria-live="polite"
          className="flex min-w-0 flex-col justify-between gap-5 bg-paper/55 p-5 sm:p-6 lg:col-span-6"
        >
          <div className="space-y-4">
            <div className="space-y-3">
              <div>
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="font-semibold text-ink">
                    Owned single-tenant portal ({horizon} mo)
                  </span>
                  <span className="font-mono text-sm font-semibold tabular-nums text-accent">
                    €{fmt(calc.ownTotal)}
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-xs bg-recessed">
                  <div
                    className="h-full bg-accent transition-all"
                    style={{ width: `${calc.ownPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="font-medium text-ink-secondary">
                    Rented SaaS (illustrative benchmark: {horizon} mo × €
                    {fmt(saasMonthly)})
                  </span>
                  <span className="font-mono text-sm font-semibold tabular-nums text-ink">
                    €{fmt(calc.saasTotal)}
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-xs bg-recessed">
                  <div
                    className="h-full bg-rule-strong transition-all"
                    style={{ width: `${calc.saasPct}%` }}
                  />
                </div>
              </div>
            </div>

            <dl className="divide-y divide-rule-subtle border-y border-rule text-xs tabular-nums">
              <div className="flex items-baseline justify-between gap-3 py-2">
                <dt className="text-ink-secondary">One-time build fee</dt>
                <dd className="font-mono font-medium text-ink">
                  €{fmt(calc.upfront)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 py-2">
                <dt className="text-ink-secondary">
                  Hosting ({horizon} mo modeled)
                </dt>
                <dd className="font-mono font-medium text-ink">
                  €{fmt(calc.hostCost)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 py-2">
                <dt className="text-ink-secondary">
                  Optional updates ({calc.totalUpdates}{" "}
                  {calc.totalUpdates === 1 ? "update" : "updates"})
                </dt>
                <dd className="font-mono font-medium text-ink">
                  €{fmt(calc.updateCost)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 py-2 font-mono text-[11px] text-ink-muted">
                <dt>Ledger line</dt>
                <dd className="text-right">
                  €{fmt(calc.upfront)} build + €{fmt(calc.hostCost)} hosting + €
                  {fmt(calc.updateCost)} updates
                </dd>
              </div>
            </dl>

            <div className="grid grid-cols-2 divide-x divide-rule rounded-sm border border-rule bg-sheet">
              <div className="p-3.5">
                <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-ink-muted">
                  Payback month
                </div>
                <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-ink">
                  {calc.paybackMonths !== null && calc.paybackMonths <= horizon
                    ? `Month ${calc.paybackMonths}`
                    : `>${horizon} mo`}
                </div>
              </div>
              <div
                className={`p-3.5 ${
                  saasWins ? "bg-status-fix-bg" : "bg-status-pass-bg"
                }`}
              >
                <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-ink-secondary">
                  {saasWins ? "SaaS cost advantage" : "Net savings (Own)"}
                </div>
                <div
                  className={`mt-1 font-mono text-lg font-semibold tabular-nums ${
                    saasWins ? "text-status-fix" : "text-status-pass"
                  }`}
                >
                  {saasWins
                    ? `-€${fmt(Math.abs(calc.netSavings))}`
                    : `+€${fmt(calc.netSavings)}`}
                </div>
              </div>
            </div>
          </div>

          {/* Integrated "When to rent SaaS instead" aside */}
          <aside
            className={`rounded-sm border border-l-2 p-3.5 text-xs leading-relaxed ${
              saasWins
                ? "border-status-fix-border border-l-status-fix bg-status-fix-bg text-ink"
                : "border-rule border-l-accent bg-sheet text-ink-secondary"
            }`}
          >
            <div>
              <p className="font-semibold text-ink">
                When to rent SaaS instead
              </p>
              <p className="mt-1">
                {saasWins ? (
                  <>
                    Over {horizon} months at €{fmt(saasMonthly)}/mo
                    (illustrative SaaS benchmark), renting costs less than
                    buying. We recommend SaaS unless white-label ownership or
                    zero-upload residency drives the decision.
                  </>
                ) : (
                  <>
                    Choose rented SaaS if you need automated supplier-chasing
                    campaigns, hosted multi-entity accounts without owning a
                    server, satellite deforestation scoring, or expect a
                    short-term budget under ~€200/mo over 12 months.
                  </>
                )}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
