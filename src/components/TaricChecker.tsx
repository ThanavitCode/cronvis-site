"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw, ShieldAlert } from "lucide-react";

type Direction = "import" | "export";
type ScopeStatus = "in_scope" | "ex_out_of_scope" | "not_annex_i";
type ExemptionStatus =
  | "none"
  | "pre_2023"
  | "recycled_waste"
  | "packaging"
  | "medicinal_correspondence"
  | "non_commercial";
type RoleStatus =
  | "primary_standard"
  | "micro_small_art4a"
  | "micro_small_transitional"
  | "downstream_sme"
  | "downstream_non_sme";

interface CheckerResult {
  codes: Array<{ code: string; label: string; refRequired: boolean }>;
  headline: string;
  explanation: string;
  caveat: string;
  showPreflightCta: boolean;
}

function computeResult(
  direction: Direction,
  scope: ScopeStatus,
  exemption: ExemptionStatus,
  role: RoleStatus,
): CheckerResult {
  if (scope === "not_annex_i") {
    return {
      codes: [],
      headline: "No EUDR TARIC document code typically required",
      explanation:
        "If the 8-digit CN / 10-digit TARIC code is not listed in EUDR Annex I, the EUDR customs condition normally does not trigger for that line item.",
      caveat:
        "Confirm the exact classification and check for any upcoming Annex I additions (such as soluble coffee and select palm-oil derivatives effective 30 December 2027 under Delegated Regulation (EU) 2026/2102).",
      showPreflightCta: false,
    };
  }

  if (scope === "ex_out_of_scope") {
    return {
      codes: [
        {
          code: "y129",
          label: "Y129: Goods outside EUDR scope ('ex' CN heading)",
          refRequired: false,
        },
      ],
      headline: "Likely applicable code: Y129",
      explanation:
        "When an Annex I 'ex' heading covers both regulated and non-regulated items, Y129 declares that your specific product falls outside Regulation (EU) 2023/1115 (for example, bamboo, rattan, synthetic rubber, or excluded Chapter 49 printed matter).",
      caveat:
        "Keep a bill of materials or material specification on file proving zero covered EUDR commodity content. Confirm exact Member State footnote rules with your national customs authority.",
      showPreflightCta: false,
    };
  }

  if (exemption === "pre_2023") {
    return {
      codes: [
        {
          code: "y132",
          label: "Y132: Produced before 29 June 2023 (Art. 1(2))",
          refRequired: false,
        },
      ],
      headline: "Likely applicable code: Y132",
      explanation:
        "Article 1(2) exempts covered products verifiably produced before 29 June 2023 (distinct from the 31 December 2020 deforestation land cutoff).",
      caveat:
        "Customs increasingly verifies Y132 claims. Retain original mill/production-date records and prior EUTR compliance files where timber was previously covered.",
      showPreflightCta: false,
    };
  }

  if (exemption === "recycled_waste") {
    return {
      codes: [
        {
          code: "y133",
          label: "Y133: Waste, second-hand & 100% recycled material",
          refRequired: false,
        },
      ],
      headline: "Likely applicable code: Y133",
      explanation:
        "Goods made 100% from material that has completed its lifecycle and would otherwise have been discarded as waste (plus qualifying second-hand items) are exempt under the second explanatory paragraph of Annex I.",
      caveat:
        "Any virgin EUDR fiber or timber fraction disqualifies Y133 and requires full due diligence (C716) for the virgin portion.",
      showPreflightCta: false,
    };
  }

  if (exemption === "packaging") {
    return {
      codes: [
        {
          code: "y190",
          label: "Y190: Packaging solely supporting or protecting goods",
          refRequired: false,
        },
      ],
      headline: "Likely applicable code: Y190",
      explanation:
        "Used exclusively for eligible Annex I wood and paper headings (such as 4401, 4405, 4415, 4416, and Chapter 48) acting strictly as carrier or protective packaging for another distinct product.",
      caveat:
        "Empty virgin wooden pallets or virgin paperboard cartons imported as standalone goods are NOT exempt. Note also that PPWR (Reg. (EU) 2025/40) still applies independently.",
      showPreflightCta: false,
    };
  }

  if (exemption === "medicinal_correspondence") {
    return {
      codes: [
        {
          code: "y191",
          label: "Y191: Medicinal-product inputs & correspondence",
          refRequired: false,
        },
      ],
      headline: "Likely applicable code: Y191 (confirm vs. Y129)",
      explanation:
        "Covers qualifying inputs used in the manufacturing of medicinal products as well as accompanying items of correspondence or accessory materials where Annex I footnotes provide for Y191.",
      caveat:
        "Check whether your national TARIC table maps excluded printed matter to Y129 instead of Y191, and retain pharmaceutical end-use records.",
      showPreflightCta: false,
    };
  }

  if (exemption === "non_commercial") {
    return {
      codes: [
        {
          code: "y142",
          label: "Y142: Non-commercial / private C2C consignment",
          refRequired: false,
        },
      ],
      headline: "Likely applicable code: Y142",
      explanation:
        "Applies strictly to private, non-commercial consignments between natural persons outside the operator/trader definitions in Article 2.",
      caveat:
        "B2C e-commerce parcels, trade samples, and company R&D shipments are commercial activity and do NOT qualify for Y142.",
      showPreflightCta: false,
    };
  }

  if (role === "micro_small_transitional") {
    return {
      codes: [
        {
          code: "y141",
          label: "Y141: Transitional micro/small deferral (through 29 Jun 2027)",
          refRequired: false,
        },
        {
          code: "c716",
          label: "C716: Required if commodity was previously under EUTR",
          refRequired: true,
        },
      ],
      headline: "Likely applicable code: Y141 (non-EUTR only)",
      explanation:
        "Natural persons and micro/small undertakings established by 31 December 2024 may claim Y141 through 29 June 2027 for non-EUTR commodities.",
      caveat:
        "If the shipment contains wood/timber products previously covered by the EUTR annex, the deferral does not apply and a standard DDS (C716) is required from 30 December 2026.",
      showPreflightCta: true,
    };
  }

  if (role === "micro_small_art4a") {
    return {
      codes: [
        {
          code: "c717",
          label: "C717: Micro/small primary operator simplified declaration (Art. 4a)",
          refRequired: true,
        },
      ],
      headline: "Likely applicable code: C717",
      explanation:
        "Eligible micro or small primary operators in Low-Risk countries may use C717 together with their active Article 4a simplified declaration identifier from the EUDR Information System.",
      caveat:
        "Verify exact C717 wording with your national customs authority because earlier EU guidance mapped C717 to Article 4(8) upstream references prior to Regulation (EU) 2025/2650.",
      showPreflightCta: true,
    };
  }

  if (direction === "export" && role === "downstream_sme") {
    return {
      codes: [
        {
          code: "y188",
          label: "Y188: Export by SME downstream operator",
          refRequired: false,
        },
      ],
      headline: "Likely applicable code: Y188 (Export only)",
      explanation:
        "SME downstream operators exporting relevant goods already covered by upstream compliance declare Y188 on export declarations without generating a new primary DDS reference.",
      caveat:
        "Retain upstream supplier references and batch linkage records for 5 years. Confirm group-level SME headcount/turnover eligibility.",
      showPreflightCta: false,
    };
  }

  if (direction === "export" && role === "downstream_non_sme") {
    return {
      codes: [
        {
          code: "y196",
          label: "Y196: Export by non-SME downstream operator",
          refRequired: false,
        },
      ],
      headline: "Likely applicable code: Y196 (Export only)",
      explanation:
        "Non-SME downstream operators registered in the EUDR Information System declare Y196 on export declarations for relevant goods already covered upstream.",
      caveat:
        "Verify your non-SME entity's active registration inside TRACES NT before export clearance, and keep 5-year traceability records.",
      showPreflightCta: false,
    };
  }

  if (direction === "import" && (role === "downstream_sme" || role === "downstream_non_sme")) {
    return {
      codes: [
        {
          code: "c716",
          label: "C716: Required if placing on EU market for the first time",
          refRequired: true,
        },
      ],
      headline: "Verify whether this is truly a first EU import",
      explanation:
        "Downstream exemptions (Y188 / Y196) apply strictly to exports, not imports for release into free circulation. If goods are entering the EU customs territory for the first time under your EORI, you act as the primary operator and normally require C716 (unless eligible for C717 or Y141).",
      caveat:
        "Confirm customs procedure code (for example, inward processing, re-import, or release for free circulation) with your licensed customs broker before lodging.",
      showPreflightCta: true,
    };
  }

  return {
    codes: [
      {
        code: "c716",
        label: "C716: Standard Due Diligence Statement (DDS) reference",
        refRequired: true,
      },
    ],
    headline: "Likely applicable code: C716",
    explanation:
      "Standard commercial imports and primary exports of Annex I goods require a submitted TRACES NT Due Diligence Statement reference number declared alongside C716.",
    caveat:
      "Validate plot-level WGS 84 geolocation (<=18 MiB uncompressed batches, 6+ genuine decimal digits, closed >4 ha Polygons) before filing in TRACES NT.",
    showPreflightCta: true,
  };
}

export function TaricChecker() {
  const [direction, setDirection] = useState<Direction>("import");
  const [scope, setScope] = useState<ScopeStatus>("in_scope");
  const [exemption, setExemption] = useState<ExemptionStatus>("none");
  const [role, setRole] = useState<RoleStatus>("primary_standard");

  const result = computeResult(direction, scope, exemption, role);
  const needsExemptionStep = scope === "in_scope";
  const needsRoleStep = scope === "in_scope" && exemption === "none";

  function handleReset() {
    setDirection("import");
    setScope("in_scope");
    setExemption("none");
    setRole("primary_standard");
  }

  const radioCardClass = (selected: boolean) =>
    `flex cursor-pointer items-start gap-2.5 rounded-sm border p-3 text-left transition-colors focus-within:outline-none focus-within:ring-2 focus-within:ring-accent ${
      selected
        ? "border-accent bg-accent-soft/60 text-ink"
        : "border-rule bg-paper text-ink-secondary hover:border-rule-strong hover:text-ink"
    }`;

  return (
    <div className="space-y-6 rounded-sm border border-rule bg-sheet p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule-subtle pb-4">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
            Zero-Cookie Local Decision Tree
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Runs strictly in React state (0 B sent, 0 cookies, 0 browser storage).
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-3 py-1.5 font-mono text-[11px] font-medium text-ink transition-colors hover:bg-recessed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div className="space-y-6">
        <fieldset className="space-y-2.5">
          <legend className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-ink">
            1. Customs Movement Direction
          </legend>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {(
              [
                {
                  value: "import",
                  label: "Import into the EU",
                  desc: "Release for free circulation under your EORI.",
                },
                {
                  value: "export",
                  label: "Export from the EU",
                  desc: "Permanent export outside the EU customs territory.",
                },
              ] as const
            ).map((opt) => (
              <label key={opt.value} className={radioCardClass(direction === opt.value)}>
                <input
                  type="radio"
                  name="taric-direction"
                  value={opt.value}
                  checked={direction === opt.value}
                  onChange={() => setDirection(opt.value)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-accent"
                />
                <span className="space-y-0.5">
                  <span className="block text-xs font-semibold text-ink">{opt.label}</span>
                  <span className="block text-[11px] leading-snug text-ink-muted">
                    {opt.desc}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-2.5 border-t border-rule-subtle pt-5">
          <legend className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-ink">
            2. CN / HS Code vs. EUDR Annex I Scope
          </legend>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {(
              [
                {
                  value: "in_scope",
                  label: "Covered Annex I product",
                  desc: "Contains cattle, cocoa, coffee, palm, rubber, soy, or wood in scope.",
                },
                {
                  value: "ex_out_of_scope",
                  label: "'ex' heading, NOT covered",
                  desc: "Shares an 'ex' CN code, but item is non-EUDR (e.g., bamboo, synthetic, Ch. 49).",
                },
                {
                  value: "not_annex_i",
                  label: "Not in Annex I",
                  desc: "Tariff line does not appear in Regulation (EU) 2023/1115 Annex I.",
                },
              ] as const
            ).map((opt) => (
              <label key={opt.value} className={radioCardClass(scope === opt.value)}>
                <input
                  type="radio"
                  name="taric-scope"
                  value={opt.value}
                  checked={scope === opt.value}
                  onChange={() => setScope(opt.value)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-accent"
                />
                <span className="space-y-0.5">
                  <span className="block text-xs font-semibold text-ink">{opt.label}</span>
                  <span className="block text-[11px] leading-snug text-ink-muted">
                    {opt.desc}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {needsExemptionStep && (
          <fieldset className="space-y-2.5 border-t border-rule-subtle pt-5">
            <legend className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-ink">
              3. Specific Commodity or Consignment Exemption?
            </legend>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {(
                [
                  {
                    value: "none",
                    label: "No exemption (standard commercial goods)",
                    desc: "Continue to operator role and enterprise-size check.",
                  },
                  {
                    value: "pre_2023",
                    label: "Produced before 29 June 2023",
                    desc: "Documented pre-entry-into-force legacy stock (Art. 1(2)).",
                  },
                  {
                    value: "recycled_waste",
                    label: "100% recycled, waste, or second-hand",
                    desc: "Completed lifecycle material with zero virgin fraction.",
                  },
                  {
                    value: "packaging",
                    label: "Filled protective/transport packaging",
                    desc: "Eligible wood/paper headings solely carrying another product.",
                  },
                  {
                    value: "medicinal_correspondence",
                    label: "Medicinal input or correspondence",
                    desc: "Qualifying Annex I pharmaceutical or accessory exclusions.",
                  },
                  {
                    value: "non_commercial",
                    label: "Private non-commercial C2C parcel",
                    desc: "Personal gift or removal between individuals (never B2C).",
                  },
                ] as const
              ).map((opt) => (
                <label key={opt.value} className={radioCardClass(exemption === opt.value)}>
                  <input
                    type="radio"
                    name="taric-exemption"
                    value={opt.value}
                    checked={exemption === opt.value}
                    onChange={() => setExemption(opt.value)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-accent"
                  />
                  <span className="space-y-0.5">
                    <span className="block text-xs font-semibold text-ink">{opt.label}</span>
                    <span className="block text-[11px] leading-snug text-ink-muted">
                      {opt.desc}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {needsRoleStep && (
          <fieldset className="space-y-2.5 border-t border-rule-subtle pt-5">
            <legend className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-ink">
              4. Operator Role &amp; Enterprise Size
            </legend>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {(
                [
                  {
                    value: "primary_standard",
                    label: "Primary operator (standard / non-SME)",
                    desc: "Placing goods on the EU market for the first time, or exporting with a new DDS.",
                  },
                  {
                    value: "micro_small_art4a",
                    label: "Micro/small primary operator (Art. 4a)",
                    desc: "Eligible Low-Risk producer using a one-time simplified declaration.",
                  },
                  {
                    value: "micro_small_transitional",
                    label: "Micro/small undertaking (pre-30 Jun 2027)",
                    desc: "Established by 31 Dec 2024, non-EUTR commodities only.",
                  },
                  {
                    value: "downstream_sme",
                    label: "SME downstream operator",
                    desc: "Re-exporting goods already covered by upstream compliance.",
                  },
                  {
                    value: "downstream_non_sme",
                    label: "Non-SME downstream operator (registered)",
                    desc: "Large/medium entity registered in TRACES NT exporting covered goods.",
                  },
                ] as const
              ).map((opt) => (
                <label key={opt.value} className={radioCardClass(role === opt.value)}>
                  <input
                    type="radio"
                    name="taric-role"
                    value={opt.value}
                    checked={role === opt.value}
                    onChange={() => setRole(opt.value)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-accent"
                  />
                  <span className="space-y-0.5">
                    <span className="block text-xs font-semibold text-ink">{opt.label}</span>
                    <span className="block text-[11px] leading-snug text-ink-muted">
                      {opt.desc}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
      </div>

      {/* Live Result Panel */}
      <div
        aria-live="polite"
        className="rounded-sm border border-accent/40 border-l-4 border-l-accent bg-accent-soft/40 p-5"
      >
        <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-accent">
          Suggested Customs Mapping
        </p>
        <h3 className="mt-1 font-display text-xl font-medium text-ink">
          {result.headline}
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-ink-secondary sm:text-sm">
          {result.explanation}
        </p>

        {result.codes.length > 0 && (
          <ul className="mt-4 space-y-2">
            {result.codes.map((item) => (
              <li
                key={item.code}
                className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-rule bg-sheet px-3.5 py-2.5"
              >
                <div className="space-y-0.5">
                  <Link
                    href={`/eudr/taric/${item.code}/`}
                    className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-accent hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xs"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </Link>
                  <p className="font-mono text-[10.5px] text-ink-muted">
                    {item.refRequired
                      ? "DDS / identifier reference number REQUIRED"
                      : "No DDS reference number required"}
                  </p>
                </div>
                <Link
                  href={`/eudr/taric/${item.code}/`}
                  className="rounded-sm border border-rule-strong bg-paper px-2.5 py-1 font-mono text-[10.5px] font-semibold text-ink hover:bg-recessed"
                >
                  Open {item.code.toUpperCase()} Guide
                </Link>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-3 text-xs leading-relaxed text-ink-secondary">
          <strong className="font-semibold text-ink">Verification note:</strong>{" "}
          {result.caveat}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-rule/70 pt-4">
          <Link
            href="/demos/eudr-preflight/"
            className="inline-flex items-center gap-1.5 rounded-sm bg-ink px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-ink-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span>
              {result.showPreflightCta
                ? "Validate GeoJSON in EUDR Pre-Flight Demo"
                : "Open EUDR Pre-Flight Demo"}
            </span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link
            href="/scope/?mods=eudr"
            className="inline-flex items-center gap-1.5 rounded-sm border border-rule-strong bg-sheet px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-recessed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span>Scope a Branded EUDR Portal</span>
          </Link>
        </div>
      </div>

      <aside className="flex items-start gap-2.5 rounded-sm border border-status-fix-border bg-status-fix-bg/50 px-3.5 py-2.5 text-[11px] leading-relaxed text-ink-secondary">
        <ShieldAlert
          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brass"
          aria-hidden="true"
        />
        <span>
          <strong className="font-semibold text-ink">Not legal or customs advice:</strong>{" "}
          This interactive helper provides technical reference orientation only.
          Confirm final TARIC code eligibility, CN footnotes, and Data Element
          12 03 / Box 44 entries directly with your national customs authority
          or licensed customs broker.
        </span>
      </aside>
    </div>
  );
}
