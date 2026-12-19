"use client";

import { Lock } from "lucide-react";
import type { PackagingMaterial, PpwrFormState } from "@/lib/ppwr/types";

export interface PpwrAnnexPreviewProps {
  form: PpwrFormState;
  totalMassGrams: number;
  isArt15Manufacturer: boolean;
  retentionYears: number;
  languageRule: string;
  brandName?: string;
  domainLabel?: string;
}

const EU_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const MATERIAL_LABELS: Record<PackagingMaterial, string> = {
  "mono-pe-pp": "Mono PE / PP",
  pet: "PET",
  "multilayer-plastic": "Multilayer plastic",
  glass: "Glass",
  "metal-alu": "Metal / Aluminium",
  "virgin-paper-48": "Virgin/mixed paper (Ch. 48)",
  "wood-4415": "Wood packaging (CN 4415)",
  "recycled-paper-100": "100% recycled paper/fiber",
};

const CONTACT_LABELS: Record<PpwrFormState["contactCategory"], string> = {
  "food-contact": "Food-contact",
  cosmetics: "Cosmetics (non-ingestible)",
  general: "General / non-contact",
};

const DEROGATION_LABELS: Record<PpwrFormState["heavyMetalsDerogation"], string> = {
  none: "none (≤100 mg/kg cap)",
  "glass-2001-171": "Dec 2001/171/EC (recycled glass)",
  "crates-2009-292": "Dec 2009/292/EC (closed-loop crates/pallets)",
};

function formatEuDate(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "-";
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return trimmed;
  const year = match[1];
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const month = EU_MONTHS[monthIdx];
  if (!month || !Number.isFinite(day) || day < 1 || day > 31) return trimmed;
  return `${day} ${month} ${year}`;
}

function formatMass(grams: number): string {
  const safe = Number.isFinite(grams) ? Math.max(0, grams) : 0;
  return safe.toLocaleString("en-IE", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}

export function PpwrAnnexPreview({
  form,
  totalMassGrams,
  isArt15Manufacturer,
  retentionYears,
  languageRule,
  brandName,
  domainLabel,
}: PpwrAnnexPreviewProps) {
  const issuerLabel = brandName?.trim() || "Issued Draft";
  const issuerDomain = domainLabel?.trim() || "";
  const formattedTotalMass = formatMass(totalMassGrams);
  const retentionLabel = `${retentionYears} yr (${form.reusable ? "reusable" : "single-use"})`;

  const pt8Details: string[] = [
    `PCR: ${form.pcrPercent.trim() || "0"}%${form.pcrCertRef.trim() ? ` (${form.pcrCertRef.trim()})` : ""}`,
  ];
  if (form.art14Claim.trim()) {
    pt8Details.push(
      `Art. 14 claim: ${form.art14Claim.trim()} (scope: ${form.art14Scope === "none" ? "not set" : form.art14Scope})`,
    );
  }
  if (form.heavyMetalsDerogation !== "none") {
    pt8Details.push(
      `HM derogation: ${DEROGATION_LABELS[form.heavyMetalsDerogation]}`,
    );
  }
  if (form.eprRegId.trim()) {
    pt8Details.push(`EPR Reg ID: ${form.eprRegId.trim()}`);
  }
  if (form.d2cDistanceSeller) {
    pt8Details.push(
      `D2C Art. 45(3) AR: ${form.art45ArContact.trim() || "Required: not set"}`,
    );
  }

  return (
    <article
      aria-label={
        isArt15Manufacturer
          ? "Annex VIII EU Declaration of Conformity unsigned draft"
          : "Article 16 technical documentation pack"
      }
      className="relative rounded-none border border-rule-strong/40 bg-white text-ink shadow-[0_1px_2px_rgba(23,22,20,0.06),0_8px_22px_rgba(23,22,20,0.05)] print:border-0 print:shadow-none"
    >
      {/* Clipped diagonal translucent watermark (visible on screen & print) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-around gap-10 overflow-hidden py-8 select-none"
      >
        {[0, 1, 2].map((row) => (
          <div
            key={row}
            className="flex -rotate-24 flex-col items-center justify-center whitespace-nowrap text-ink/[0.06] print:text-ink/[0.11]"
          >
            <span className="font-mono text-lg font-bold uppercase tracking-[0.22em] sm:text-xl print:text-2xl">
              DEMO PREVIEW · NOT FOR FILING
            </span>
            <span className="mt-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] sm:text-xs print:text-sm">
              DRAFT INPUT PACK: NOT A COMPLIANCE VERDICT
            </span>
          </div>
        ))}
      </div>

      {/* Top Classification Bar (single unified bar on draft tab & print) */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-ink bg-obsidian px-4 py-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.11em] text-obsidian-ink print:border print:border-ink print:bg-white print:px-3 print:text-ink">
        <span>DEMO PREVIEW · NOT FOR FILING</span>
        <span className="font-normal tracking-[0.07em] text-obsidian-muted print:text-ink-muted">
          DRAFT INPUT PACK: NOT A COMPLIANCE VERDICT
        </span>
      </div>

      {/* DIN A4 Sheet Content */}
      <div className="relative z-10 p-4 sm:p-5 print:px-0 print:py-3">
        {/* Formal Document Control Grid */}
        <header className="dossier-block grid grid-cols-1 divide-y divide-rule border-t-2 border-b border-ink sm:grid-cols-12 sm:divide-x sm:divide-y-0 print:grid-cols-12 print:divide-x print:divide-y-0">
          <div className="py-3 sm:col-span-7 sm:pr-4 print:col-span-7 print:pr-4">
            <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-brass print:text-ink-secondary">
              {issuerLabel}
              {issuerDomain ? ` · ${issuerDomain}` : ""}
            </p>
            <h3 className="mt-1 font-display text-base font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-[17px]">
              {isArt15Manufacturer
                ? "EU DECLARATION OF CONFORMITY: UNSIGNED DRAFT"
                : "ART. 16 TECHNICAL DOCUMENTATION PACK"}
            </h3>
            <p className="mt-1 font-mono text-[9.5px] leading-relaxed text-ink-muted">
              {isArt15Manufacturer
                ? "Regulation (EU) 2025/40, Annex VIII · 8 Mandatory Points · No CE Marking (Recital 109)"
                : "Regulation (EU) 2025/40, Art. 16(1)–(2) · Supplier Evidence Pack (Not an EU DoC)"}
            </p>
          </div>

          <dl className="divide-y divide-rule-subtle py-1.5 font-mono text-[9.5px] sm:col-span-5 sm:pl-3.5 print:col-span-5 print:pl-3.5">
            <div className="flex items-baseline justify-between gap-2 py-1">
              <dt className="shrink-0 uppercase tracking-[0.06em] text-ink-muted">
                Doc No.
              </dt>
              <dd className="min-w-0 break-words text-right font-medium text-ink">
                {isArt15Manufacturer
                  ? form.docNumber.trim() || "-"
                  : "N/A (Buyer DoC)"}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-2 py-1">
              <dt className="shrink-0 uppercase tracking-[0.06em] text-ink-muted">
                Annex VII Ref
              </dt>
              <dd className="min-w-0 break-words text-right font-medium text-ink">
                {form.annexViiRef.trim() || "-"}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-2 py-1">
              <dt className="shrink-0 uppercase tracking-[0.06em] text-ink-muted">
                Destination MS
              </dt>
              <dd className="text-right font-medium text-ink">
                {form.destinationMs}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-2 py-1">
              <dt className="shrink-0 uppercase tracking-[0.06em] text-ink-muted">
                Retention
              </dt>
              <dd className="text-right font-medium tabular-nums text-ink">
                {retentionLabel}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-2 py-1">
              <dt className="shrink-0 uppercase tracking-[0.06em] text-ink-muted">
                Status
              </dt>
              <dd className="text-right font-bold uppercase tracking-[0.06em] text-ink">
                UNSIGNED DRAFT
              </dd>
            </div>
          </dl>
        </header>

        {isArt15Manufacturer ? (
          <>
            {/* Track A: 2-Column Hairline Statutory List (01.–08.) */}
            <ol className="divide-y divide-rule border-b border-rule text-[11px] leading-relaxed text-ink-secondary">
              <li className="dossier-block grid grid-cols-[1.85rem_minmax(0,1fr)] gap-x-2.5 py-2.5 break-inside-avoid">
                <span className="font-mono text-[10px] font-semibold tabular-nums text-brass print:text-ink">
                  01.
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.07em] text-ink">
                    Packaging ID / DoC Number
                  </p>
                  <p className="mt-0.5 text-ink">
                    <span className="font-mono font-medium">
                      {form.docNumber.trim() || "-"} / {form.skuId.trim() || "-"}
                    </span>{" "}
                    <span className="text-ink-secondary">
                      ({form.packagingFamily.trim() || "-"})
                    </span>
                  </p>
                </div>
              </li>

              <li className="dossier-block grid grid-cols-[1.85rem_minmax(0,1fr)] gap-x-2.5 py-2.5 break-inside-avoid">
                <span className="font-mono text-[10px] font-semibold tabular-nums text-brass print:text-ink">
                  02.
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.07em] text-ink">
                    Manufacturer (&amp; Art. 17 Authorised Representative)
                  </p>
                  <p className="mt-0.5 text-ink">
                    {form.manufacturerName.trim() || "-"},{" "}
                    {form.manufacturerAddress.trim() || "-"} (
                    {form.manufacturerEmail.trim() || "-"}).
                  </p>
                  <p className="mt-0.5 text-[10.5px] text-ink-muted">
                    Art. 17 AR: {form.art17ArNote.trim() || "Not appointed"}.
                  </p>
                </div>
              </li>

              <li className="dossier-block grid grid-cols-[1.85rem_minmax(0,1fr)] gap-x-2.5 py-2.5 break-inside-avoid">
                <span className="font-mono text-[10px] font-semibold tabular-nums text-brass print:text-ink">
                  03.
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.07em] text-ink">
                    Statutory Responsibility Statement
                  </p>
                  <p className="mt-0.5 italic text-ink">
                    &ldquo;This declaration of conformity is issued under the sole
                    responsibility of the manufacturer.&rdquo;
                  </p>
                </div>
              </li>

              <li className="dossier-block grid grid-cols-[1.85rem_minmax(0,1fr)] gap-x-2.5 py-2.5 break-inside-avoid">
                <span className="font-mono text-[10px] font-semibold tabular-nums text-brass print:text-ink">
                  04.
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.07em] text-ink">
                    Object of the Declaration &amp; Traceability
                  </p>
                  <p className="mt-0.5 text-ink">
                    {form.packagingLevel} packaging ·{" "}
                    {CONTACT_LABELS[form.contactCategory]} ·{" "}
                    <span className="font-mono tabular-nums">
                      {form.dimensionsMm.trim() || "-"} mm
                    </span>{" "}
                    ·{" "}
                    <span className="font-mono tabular-nums">
                      {formattedTotalMass} g
                    </span>
                    .
                  </p>
                  <p className="mt-0.5 text-[10.5px] text-ink-secondary">
                    Batch / lot: {form.batchTraceFormat.trim() || "-"} · Annex VII
                    Tech File Ref:{" "}
                    <span className="font-mono text-ink">
                      {form.annexViiRef.trim() || "-"}
                    </span>
                    .
                  </p>
                  <p className="mt-0.5 text-[10.5px] text-ink-secondary">
                    Layers:{" "}
                    {form.components.length > 0
                      ? form.components
                          .map(
                            (c) =>
                              `${c.name || "Unnamed"} [${c.material}, ${formatMass(c.massGrams)} g, ${c.inkOrAdhesive || "n/a"}]`,
                          )
                          .join("; ")
                      : "-"}
                    .
                  </p>
                </div>
              </li>
            </ol>

            {/* Track A: Opaque Frosted Demo Gate for Points 05.–08. & Signatory Box */}
            <div className="relative overflow-hidden border-b border-rule">
              <div
                aria-hidden="true"
                className="pointer-events-none select-none opacity-35 blur-[2.5px]"
              >
                <ol
                  start={5}
                  className="divide-y divide-rule text-[11px] leading-relaxed text-ink-secondary"
                >
                  <li className="dossier-block grid grid-cols-[1.85rem_minmax(0,1fr)] gap-x-2.5 py-2.5 break-inside-avoid">
                    <span className="font-mono text-[10px] font-semibold tabular-nums text-brass print:text-ink">
                      05.
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.07em] text-ink">
                        Union Harmonisation Legislation
                      </p>
                      <p className="mt-0.5 text-ink">
                        <span className="font-mono text-[9.5px] uppercase tracking-[0.04em] text-ink-muted">
                          [Unsigned draft statement]
                        </span>{" "}
                        <em>
                          &ldquo;The object of the declaration described above is in
                          conformity with the relevant Union harmonisation
                          legislation:&rdquo;
                        </em>{" "}
                        {form.selectedLegislation.join("; ") ||
                          "Regulation (EU) 2025/40 (PPWR)"}
                        .
                      </p>
                    </div>
                  </li>

                  <li className="dossier-block grid grid-cols-[1.85rem_minmax(0,1fr)] gap-x-2.5 py-2.5 break-inside-avoid">
                    <span className="font-mono text-[10px] font-semibold tabular-nums text-brass print:text-ink">
                      06.
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.07em] text-ink">
                        Standards &amp; Technical Specifications
                      </p>
                      <p className="mt-0.5 text-ink">
                        {form.selectedStandards.join("; ") || "None selected"}.
                      </p>
                      <p className="mt-0.5 text-[10.5px] text-ink-secondary">
                        Heavy metals ref:{" "}
                        <span className="font-mono text-ink">
                          {form.heavyMetalsReportRef.trim() || "-"}
                        </span>{" "}
                        ({form.heavyMetalsSumMgKg.trim() || "-"} mg/kg) · PFAS/F ref:{" "}
                        <span className="font-mono text-ink">
                          {form.pfasReportRef.trim() || "-"}
                        </span>
                        {form.totalFluorineMgKg.trim()
                          ? ` (TF ${form.totalFluorineMgKg.trim()} mg/kg)`
                          : ""}
                        .
                      </p>
                    </div>
                  </li>

                  <li className="dossier-block grid grid-cols-[1.85rem_minmax(0,1fr)] gap-x-2.5 py-2.5 break-inside-avoid">
                    <span className="font-mono text-[10px] font-semibold tabular-nums text-brass print:text-ink">
                      07.
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.07em] text-ink">
                        Notified Body Involvement
                      </p>
                      <p className="mt-0.5 text-ink">
                        N/A: Internal Production Control under Annex VII (Module A).
                      </p>
                    </div>
                  </li>

                  <li className="dossier-block grid grid-cols-[1.85rem_minmax(0,1fr)] gap-x-2.5 py-2.5 break-inside-avoid">
                    <span className="font-mono text-[10px] font-semibold tabular-nums text-brass print:text-ink">
                      08.
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.07em] text-ink">
                        Additional Information
                      </p>
                      <p className="mt-0.5 text-ink">
                        Retained {retentionYears} years; available within 10 calendar
                        days on authority request. {languageRule} Note: No CE marking
                        is affixed pursuant to Reg. (EU) 2025/40.
                      </p>
                      <p className="mt-1 font-mono text-[10px] leading-relaxed text-ink-secondary">
                        {pt8Details.join(" · ")}
                      </p>
                    </div>
                  </li>
                </ol>

                {/* Track A: Formal 2x2 Drafting Signature Box */}
                <section
                  aria-label="Draft signatory block"
                  className="dossier-block my-3.5 break-inside-avoid border border-ink bg-paper/45 print:bg-white"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule bg-recessed/65 px-3 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.09em] text-ink print:bg-white">
                    <span>Signatory Block · Annex VIII Pt. 8</span>
                    <span className="text-ink-muted">Unsigned Draft (Do Not File)</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2">
                    <div className="border-b border-rule p-2.5 sm:border-r print:border-r">
                      <p className="font-mono text-[9px] uppercase tracking-[0.07em] text-ink-muted">
                        Signed for &amp; on behalf of
                      </p>
                      <p className="mt-1 text-[11px] font-medium text-ink">
                        {form.manufacturerName.trim() || "-"}
                      </p>
                    </div>
                    <div className="border-b border-rule p-2.5">
                      <p className="font-mono text-[9px] uppercase tracking-[0.07em] text-ink-muted">
                        Place &amp; date of issue
                      </p>
                      <p className="mt-1 text-[11px] font-medium text-ink">
                        {form.issuePlace.trim() || "-"},{" "}
                        <span className="font-mono tabular-nums">
                          {formatEuDate(form.issueDate)}
                        </span>
                      </p>
                    </div>
                    <div className="border-b border-rule p-2.5 sm:border-b-0 sm:border-r print:border-b-0 print:border-r">
                      <p className="font-mono text-[9px] uppercase tracking-[0.07em] text-ink-muted">
                        Name &amp; function
                      </p>
                      <p className="mt-1 text-[11px] font-medium text-ink">
                        {form.signerName.trim() || "-"}
                        {form.signerTitle.trim() ? `, ${form.signerTitle.trim()}` : ""}
                      </p>
                    </div>
                    <div className="p-2.5">
                      <p className="font-mono text-[9px] uppercase tracking-[0.07em] text-ink-muted">
                        Signature
                      </p>
                      <div className="mt-4 border-b border-dashed border-rule-strong" />
                      <p className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.06em] text-ink-muted">
                        [Unsigned draft: manufacturer signs]
                      </p>
                    </div>
                  </div>
                </section>
              </div>

              <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/55 p-3 backdrop-blur-[1.5px] print:bg-white/80">
                <div className="max-w-xs rounded-sm border border-rule-strong/70 bg-sheet/95 px-4 py-3 text-center shadow-xs">
                  <div className="inline-flex items-center justify-center gap-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.09em] text-brass">
                    <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>DEMO PREVIEW · LOCKED</span>
                  </div>
                  <p className="mt-1 text-[11px] font-medium leading-snug text-ink">
                    Demo preview: Sections 05–08 &amp; unwatermarked A4 export
                    unlock on your deployed portal
                  </p>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Track B: Role Notice */}
            <div className="dossier-block mt-3 border-l-2 border-accent bg-accent-soft/65 px-3 py-2 text-[10.5px] leading-relaxed text-ink print:border-ink print:bg-white">
              <p className="font-mono text-[9.5px] font-bold uppercase tracking-[0.08em] text-accent print:text-ink">
                Art. 16 Supplier Track: Not an EU DoC (EU Buyer Signs)
              </p>
              <p className="mt-0.5 text-ink-secondary print:text-ink">
                Under Regulation (EU) 2025/40 Art. 3(1)(13) &amp; Art. 21, the EU
                brand owner or specifier is the legal packaging manufacturer. The
                supplier delivers technical documentation under Art. 16(1)–(2) so
                the EU manufacturer can draw up and sign Annex VIII.
              </p>
            </div>

            {/* Track B: Identification & Parties */}
            <dl className="mt-3 divide-y divide-rule border-t border-b border-rule text-[11px] leading-relaxed">
              <div className="dossier-block py-2 break-inside-avoid">
                <dt className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                  Packaging / SKU ID &amp; Level
                </dt>
                <dd className="mt-0.5 font-medium text-ink">
                  <span className="font-mono">{form.skuId.trim() || "-"}</span> ·{" "}
                  {form.packagingFamily.trim() || "-"} ({form.packagingLevel} ·{" "}
                  {CONTACT_LABELS[form.contactCategory]})
                </dd>
              </div>
              <div className="dossier-block py-2 break-inside-avoid">
                <dt className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                  Annex VII Tech File Ref
                </dt>
                <dd className="mt-0.5 font-mono text-[10.5px] text-ink">
                  {form.annexViiRef.trim() || "-"}
                </dd>
              </div>
              <div className="dossier-block py-2 break-inside-avoid">
                <dt className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                  Batch Trace Format
                </dt>
                <dd className="mt-0.5 text-ink">
                  {form.batchTraceFormat.trim() || "-"}
                </dd>
              </div>
              <div className="dossier-block py-2 break-inside-avoid">
                <dt className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                  Art. 16 Packaging Supplier
                </dt>
                <dd className="mt-0.5 text-ink">
                  {form.supplierName.trim() || "-"} ·{" "}
                  {form.supplierAddress.trim() || "-"} (
                  {form.supplierEmail.trim() || "-"})
                </dd>
              </div>
              <div className="dossier-block py-2 break-inside-avoid">
                <dt className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                  Legal Manufacturer (EU Buyer / Brand Owner)
                </dt>
                <dd className="mt-0.5 text-ink">
                  {form.manufacturerName.trim() || "-"} ·{" "}
                  {form.manufacturerAddress.trim() || "-"}
                  {form.manufacturerEmail.trim()
                    ? ` (${form.manufacturerEmail.trim()})`
                    : ""}
                </dd>
              </div>
            </dl>

            {/* Track B: Aligned 4-Column Layer BOM Table */}
            <section className="mt-3.5" aria-label="Bill of materials">
              <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.08em] text-ink">
                  Layer Bill of Materials (BOM)
                </h4>
                <span className="font-mono text-[9.5px] tabular-nums text-ink-muted">
                  Dimensions: {form.dimensionsMm.trim() || "-"} mm
                </span>
              </div>
              <div className="overflow-x-auto border border-rule print:overflow-visible">
                <table className="w-full min-w-[390px] border-collapse text-left text-[10.5px] leading-snug print:min-w-0">
                  <thead>
                    <tr className="border-b border-ink bg-recessed/70 font-mono text-[9px] uppercase tracking-[0.06em] text-ink print:bg-white">
                      <th scope="col" className="px-2.5 py-1.5 font-semibold">
                        Component
                      </th>
                      <th scope="col" className="px-2.5 py-1.5 font-semibold">
                        Material
                      </th>
                      <th
                        scope="col"
                        className="px-2.5 py-1.5 text-right font-semibold whitespace-nowrap"
                      >
                        Mass (g)
                      </th>
                      <th scope="col" className="px-2.5 py-1.5 font-semibold">
                        Ink / Adhesive
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule-subtle">
                    {form.components.length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-2.5 py-2.5 text-center font-mono text-[10px] text-ink-muted"
                        >
                          No BOM layers recorded.
                        </td>
                      </tr>
                    ) : (
                      form.components.map((c) => (
                        <tr key={c.id} className="align-top break-inside-avoid">
                          <td className="px-2.5 py-1.5 font-medium text-ink">
                            {c.name || "-"}
                          </td>
                          <td className="px-2.5 py-1.5 text-ink-secondary">
                            {MATERIAL_LABELS[c.material]}
                          </td>
                          <td className="px-2.5 py-1.5 text-right font-mono tabular-nums whitespace-nowrap text-ink">
                            {formatMass(c.massGrams)}
                          </td>
                          <td className="px-2.5 py-1.5 text-ink-secondary">
                            {c.inkOrAdhesive || "-"}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-ink bg-paper/75 font-mono text-[10px] font-semibold text-ink print:bg-white">
                      <td colSpan={2} className="px-2.5 py-1.5">
                        Total ({form.components.length}{" "}
                        {form.components.length === 1 ? "layer" : "layers"})
                      </td>
                      <td className="px-2.5 py-1.5 text-right tabular-nums whitespace-nowrap">
                        {formattedTotalMass}
                      </td>
                      <td className="px-2.5 py-1.5 text-[9.5px] font-normal text-ink-muted">
                        Empty pack mass
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </section>

            {/* Track B: Opaque Frosted Demo Gate for Lower Substance / Legislation / Signature Sections */}
            <div className="relative mt-3 overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none select-none opacity-35 blur-[2.5px]"
              >
                <dl className="divide-y divide-rule border-t border-b border-rule text-[11px] leading-relaxed">
                  <div className="dossier-block py-2 break-inside-avoid">
                    <dt className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                      Substance &amp; Circularity Inputs
                    </dt>
                    <dd className="mt-0.5 text-ink-secondary">
                      Heavy metals:{" "}
                      <span className="font-mono text-ink">
                        {form.heavyMetalsReportRef.trim() || "-"}
                      </span>{" "}
                      ({form.heavyMetalsSumMgKg.trim() || "-"} mg/kg, derogation:{" "}
                      {DEROGATION_LABELS[form.heavyMetalsDerogation]}) · PFAS/F:{" "}
                      <span className="font-mono text-ink">
                        {form.pfasReportRef.trim() || "-"}
                      </span>{" "}
                      · PCR: {form.pcrPercent.trim() || "0"}%
                      {form.pcrCertRef.trim() ? ` (${form.pcrCertRef.trim()})` : ""}
                    </dd>
                  </div>
                  {form.totalFluorineMgKg.trim() && (
                    <div className="dossier-block py-2 break-inside-avoid">
                      <dt className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                        Total Fluorine (mg/kg)
                      </dt>
                      <dd className="mt-0.5 font-mono text-[10.5px] tabular-nums text-ink">
                        {form.totalFluorineMgKg.trim()} mg/kg
                      </dd>
                    </div>
                  )}
                  <div className="dossier-block py-2 break-inside-avoid">
                    <dt className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                      Applicable EU Legislation
                    </dt>
                    <dd className="mt-0.5 text-ink-secondary">
                      {form.selectedLegislation.join("; ") || "-"}
                    </dd>
                  </div>
                  <div className="dossier-block py-2 break-inside-avoid">
                    <dt className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                      Standards / Technical Specs
                    </dt>
                    <dd className="mt-0.5 text-ink-secondary">
                      {form.selectedStandards.join("; ") || "-"}
                    </dd>
                  </div>
                  {form.art14Claim.trim() && (
                    <div className="dossier-block py-2 break-inside-avoid">
                      <dt className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                        Art. 14 Environmental Claim
                      </dt>
                      <dd className="mt-0.5 text-ink-secondary">
                        {form.art14Claim.trim()} (scope:{" "}
                        {form.art14Scope === "none" ? "not set" : form.art14Scope})
                      </dd>
                    </div>
                  )}
                  <div className="dossier-block py-2 break-inside-avoid">
                    <dt className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                      Art. 12(9) Artwork Check
                    </dt>
                    <dd
                      className={
                        form.hasPrintedGreenDot
                          ? "mt-0.5 font-medium text-status-fix print:text-ink"
                          : "mt-0.5 text-ink-secondary"
                      }
                    >
                      {form.hasPrintedGreenDot
                        ? "Standalone printed voluntary EPR symbol flagged (e.g. Green Dot): remove from artwork or move to an open digital carrier (e.g. QR) by 12 Feb 2027 (PRO trademark license required where applicable)."
                        : "No standalone printed voluntary EPR symbol (e.g. Green Dot) reported for Art. 12(9) review (deadline 12 Feb 2027)."}
                    </dd>
                  </div>
                  {form.eprRegId.trim() && (
                    <div className="dossier-block py-2 break-inside-avoid">
                      <dt className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                        National EPR Reg ID
                      </dt>
                      <dd className="mt-0.5 font-mono text-[10.5px] text-ink">
                        {form.eprRegId.trim()}
                      </dd>
                    </div>
                  )}
                  {form.d2cDistanceSeller && (
                    <div className="dossier-block py-2 break-inside-avoid">
                      <dt className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                        D2C Art. 45(3) AR
                      </dt>
                      <dd className="mt-0.5 text-ink">
                        {form.art45ArContact.trim() || "Required: not set"}
                      </dd>
                    </div>
                  )}
                  <div className="dossier-block py-2 break-inside-avoid">
                    <dt className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                      Unsigned Buyer Input Appendix
                    </dt>
                    <dd className="mt-0.5 text-ink-muted">
                      Language note: {languageRule}
                    </dd>
                  </div>
                </dl>

                {/* Track B: Explicit Locked Signature Box */}
                <div className="dossier-block mt-3.5 break-inside-avoid border border-dashed border-ink bg-recessed/55 px-3.5 py-3 text-center print:bg-white">
                  <p className="font-mono text-[9.5px] font-bold uppercase tracking-[0.08em] text-ink">
                    SIGNATURE BLOCK OMITTED: EU BRAND OWNER / LEGAL MANUFACTURER
                    SIGNS ANNEX VIII UNDER ART. 3(1)(13)
                  </p>
                  <p className="mt-1 text-[10px] text-ink-muted">
                    Art. 16(1)–(2) supplier file only: retain for {retentionYears}{" "}
                    years; produce within 10 calendar days on authority request.
                  </p>
                </div>
              </div>

              <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/55 p-3 backdrop-blur-[1.5px] print:bg-white/80">
                <div className="max-w-xs rounded-sm border border-rule-strong/70 bg-sheet/95 px-4 py-3 text-center shadow-xs">
                  <div className="inline-flex items-center justify-center gap-1.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.09em] text-brass">
                    <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>DEMO PREVIEW · LOCKED</span>
                  </div>
                  <p className="mt-1 text-[11px] font-medium leading-snug text-ink">
                    Demo preview: Sections 05–08 &amp; unwatermarked A4 export
                    unlock on your deployed portal
                  </p>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Archival Sheet Footer */}
        <footer className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-rule pt-2 font-mono text-[9px] text-ink-muted">
          <span>
            Reg. (EU) 2025/40 · No CE marking (Recital 109) · Retention:{" "}
            {retentionYears} yr
          </span>
          <span>Browser-only export · DIN A4 format</span>
        </footer>
      </div>
    </article>
  );
}
