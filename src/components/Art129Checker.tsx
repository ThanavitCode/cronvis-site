"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  Info,
  QrCode,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import {
  ARTWORK_MARK_OPTIONS,
  EU_MARKET_CODES,
  EU_MARKET_RULES,
  QR_MAX_BYTES_V4_M,
  evaluateArt129Matrix,
  formatPrinterArtworkBrief,
  generateQrCodeSvg,
  validateArt125Carrier,
  type ArtworkMarkId,
  type EuMarketCode,
  type PlacementDateWindow,
} from "@/lib/ppwr/art12-9-engine";

const DEFAULT_MARKETS: EuMarketCode[] = ["DE", "FR", "IT", "ES"];
const DEFAULT_MARKS: ArtworkMarkId[] = [
  "green-dot-epr",
  "fr-triman-infotri",
  "it-conai-116",
  "es-rd1055-art14",
];
const DEFAULT_GTIN = "04012345678901";
const DEFAULT_URL = "https://id.gs1.org/01/04012345678901";

function sanitizeSlug(input: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  return cleaned || "sku";
}

export function Art129Checker() {
  const uid = useId();
  const skuInputId = `${uid}-sku`;
  const gtinRadioId = `${uid}-mode-gtin`;
  const urlRadioId = `${uid}-mode-url`;
  const carrierInputId = `${uid}-carrier`;
  const carrierHintId = `${uid}-carrier-hint`;
  const carrierErrorId = `${uid}-carrier-error`;
  const tableCaptionId = `${uid}-market-table-caption`;

  const [skuLabel, setSkuLabel] = useState("SKU-40123");
  const [markets, setMarkets] = useState<EuMarketCode[]>(DEFAULT_MARKETS);
  const [printedMarks, setPrintedMarks] = useState<ArtworkMarkId[]>(DEFAULT_MARKS);
  const [placementDate, setPlacementDate] = useState<PlacementDateWindow>(
    "on-or-after-12-feb-2027",
  );

  const [carrierMode, setCarrierMode] = useState<"gtin" | "url">("gtin");
  const [gtinValue, setGtinValue] = useState(DEFAULT_GTIN);
  const [urlValue, setUrlValue] = useState(DEFAULT_URL);
  const [carrierTouched, setCarrierTouched] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState("");
  const downloadTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (downloadTimerRef.current !== null) {
        window.clearTimeout(downloadTimerRef.current);
      }
    };
  }, []);

  const rawCarrierValue = carrierMode === "gtin" ? gtinValue : urlValue;

  const matrix = useMemo(
    () =>
      evaluateArt129Matrix({
        markets,
        printedMarks,
        placementDate,
        skuLabel,
      }),
    [markets, printedMarks, placementDate, skuLabel],
  );

  const carrierCheck = useMemo(
    () => validateArt125Carrier(carrierMode, rawCarrierValue),
    [carrierMode, rawCarrierValue],
  );

  const qrResult = useMemo(() => {
    if (!carrierCheck.ok) return null;
    return generateQrCodeSvg(carrierCheck.uri, {
      quietZone: 4,
      foreground: "#171614",
      background: "#FFFFFF",
      ariaLabel: `Art. 12(5) GS1 Digital Link QR code encoding ${carrierCheck.uri}`,
    });
  }, [carrierCheck]);

  const printerBrief = useMemo(
    () => formatPrinterArtworkBrief(matrix, carrierCheck),
    [matrix, carrierCheck],
  );

  // Accessible error announcement: only expose aria-invalid="true" after interaction
  const showCarrierError = carrierTouched && !carrierCheck.ok;

  function toggleMarket(code: EuMarketCode) {
    setMarkets((prev) =>
      prev.includes(code) ? prev.filter((m) => m !== code) : [...prev, code],
    );
  }

  function toggleMark(id: ArtworkMarkId) {
    setPrintedMarks((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id],
    );
  }

  function handleReset() {
    setSkuLabel("SKU-40123");
    setMarkets(DEFAULT_MARKETS);
    setPrintedMarks(DEFAULT_MARKS);
    setPlacementDate("on-or-after-12-feb-2027");
    setCarrierMode("gtin");
    setGtinValue(DEFAULT_GTIN);
    setUrlValue(DEFAULT_URL);
    setCarrierTouched(false);
    setDownloadStatus("");
  }

  function handleDownloadSvg() {
    if (!qrResult || !qrResult.ok) return;
    try {
      const blob = new Blob([qrResult.svg], {
        type: "image/svg+xml;charset=utf-8",
      });
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = `art12-5-gs1-qr-${sanitizeSlug(skuLabel)}.svg`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);

      if (downloadTimerRef.current !== null) {
        window.clearTimeout(downloadTimerRef.current);
      }
      setDownloadStatus(
        `Downloaded vector SVG (${qrResult.size}x${qrResult.size} + ${qrResult.quietZone}-module quiet zone).`,
      );
      downloadTimerRef.current = window.setTimeout(() => {
        setDownloadStatus("");
        downloadTimerRef.current = null;
      }, 4000);
    } catch {
      setDownloadStatus("SVG download failed in this browser context.");
    }
  }

  const checkCardClass = (selected: boolean) =>
    `flex min-h-11 cursor-pointer items-center gap-2.5 rounded-sm border px-3 py-2.5 text-left transition-colors motion-reduce:transition-none focus-within:outline-none focus-within:ring-2 focus-within:ring-accent ${
      selected
        ? "border-accent bg-accent-soft/60 text-ink"
        : "border-rule bg-paper text-ink-secondary hover:border-rule-strong hover:text-ink"
    }`;

  const radioCardClass = (selected: boolean) =>
    `flex min-h-11 cursor-pointer items-start gap-2.5 rounded-sm border p-3 text-left transition-colors motion-reduce:transition-none focus-within:outline-none focus-within:ring-2 focus-within:ring-accent ${
      selected
        ? "border-accent bg-accent-soft/60 text-ink"
        : "border-rule bg-paper text-ink-secondary hover:border-rule-strong hover:text-ink"
    }`;

  const summaryPanelClass =
    matrix.summarySeverity === "action-required"
      ? "border-status-block-border border-l-status-block bg-status-block-bg/55"
      : matrix.summarySeverity === "protect-mandatory"
        ? "border-status-pass-border border-l-status-pass bg-status-pass-bg/55"
        : matrix.summarySeverity === "review"
          ? "border-status-fix-border border-l-status-fix bg-status-fix-bg/55"
          : "border-accent/40 border-l-accent bg-accent-soft/40";

  return (
    <div className="space-y-6 rounded-sm border border-rule bg-sheet p-5 sm:p-7">
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule-subtle pb-4">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
            Client-Side Artwork Matrix &amp; Offline Vector QR
          </p>
          <p className="mt-1 inline-flex items-center gap-2 text-xs text-ink-muted">
            <span className="cv-live-dot shrink-0" aria-hidden="true" />
            <span>
              Runs 100% locally in browser memory (0 B uploaded, 0 external QR
              APIs, 0 cookies by default).
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-3 py-1.5 font-mono text-[11px] font-medium text-ink transition-colors hover:bg-recessed motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {/* Inputs grid */}
      <div className="space-y-6">
        {/* Step 1: EU Markets */}
        <fieldset className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <legend className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-ink">
              1. EU Destination Markets ({markets.length} of {EU_MARKET_CODES.length} selected)
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { label: "DE/FR/IT/ES Priority", codes: ["DE", "FR", "IT", "ES"] },
                  { label: "DACH + Benelux", codes: ["DE", "NL", "BE"] },
                  { label: "All 9", codes: [...EU_MARKET_CODES] },
                  { label: "Clear", codes: [] },
                ] as Array<{ label: string; codes: EuMarketCode[] }>
              ).map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setMarkets(preset.codes)}
                  className="cursor-pointer rounded-sm border border-rule bg-paper px-2.5 py-1 font-mono text-[10.5px] font-medium text-ink-secondary transition-colors hover:border-rule-strong hover:text-ink motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-3">
            {EU_MARKET_CODES.map((code) => {
              const rule = EU_MARKET_RULES[code];
              const checked = markets.includes(code);
              const isMandatory = rule.sortingRuleStatus === "mandatory-national";
              return (
                <label key={code} className={checkCardClass(checked)}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleMarket(code)}
                    className="h-4 w-4 shrink-0 accent-accent"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-ink">
                        {code} · {rule.name}
                      </span>
                      {isMandatory && (
                        <span className="shrink-0 rounded-xs border border-status-pass-border bg-status-pass-bg px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.04em] text-status-pass">
                          Keep mark
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-ink-muted">
                      {rule.eprRegistry}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Step 2: Currently printed artwork marks */}
        <fieldset className="space-y-3 border-t border-rule-subtle pt-5">
          <legend className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-ink">
            2. Artwork Marks &amp; Claims Currently on Pack
          </legend>
          <p className="text-xs text-ink-muted">
            Plain-text statutory flags only: we never bundle trademarked Green
            Dot, DigiDot, or Triman logo graphics.
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {ARTWORK_MARK_OPTIONS.map((mark) => {
              const checked = printedMarks.includes(mark.id);
              return (
                <label key={mark.id} className={radioCardClass(checked)}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleMark(mark.id)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-accent"
                  />
                  <span className="space-y-1">
                    <span className="block text-xs font-semibold text-ink">
                      {mark.fullLabel}
                    </span>
                    <span className="inline-block rounded-xs border border-rule bg-sheet px-1.5 py-0.5 font-mono text-[10px] font-medium text-ink-secondary">
                      {mark.plainTextFlag}
                    </span>
                    <span className="block text-[11px] leading-snug text-ink-muted">
                      {mark.description}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Step 3: Placement date & SKU reference */}
        <div className="grid grid-cols-1 gap-5 border-t border-rule-subtle pt-5 md:grid-cols-12">
          <fieldset className="space-y-2.5 md:col-span-8">
            <legend className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-ink">
              3. EU Market Placement Date
            </legend>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {(
                [
                  {
                    value: "on-or-after-12-feb-2027",
                    label: "On or after 12 Feb 2027",
                    desc: "New print run or SKU subject to Art. 12(9) digital-only rule & Art. 68 penalties.",
                  },
                  {
                    value: "pre-12-feb-2027",
                    label: "Before 12 Feb 2027",
                    desc: "Existing stock legitimately placed before cutover (check FR national rules first).",
                  },
                ] as const
              ).map((opt) => (
                <label
                  key={opt.value}
                  className={radioCardClass(placementDate === opt.value)}
                >
                  <input
                    type="radio"
                    name={`${uid}-placement`}
                    value={opt.value}
                    checked={placementDate === opt.value}
                    onChange={() => setPlacementDate(opt.value)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-accent"
                  />
                  <span className="space-y-0.5">
                    <span className="block text-xs font-semibold text-ink">
                      {opt.label}
                    </span>
                    <span className="block text-[11px] leading-snug text-ink-muted">
                      {opt.desc}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="space-y-2 md:col-span-4">
            <label
              htmlFor={skuInputId}
              className="block font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-ink"
            >
              SKU / Brief Label (Optional)
            </label>
            <input
              id={skuInputId}
              type="text"
              value={skuLabel}
              onChange={(e) => setSkuLabel(e.target.value)}
              maxLength={48}
              placeholder="e.g. SKU-40123"
              className="min-h-11 w-full rounded-sm border border-rule-strong bg-paper px-3 py-2 font-mono text-xs text-ink placeholder:text-ink-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
            <p className="text-[11px] text-ink-muted">
              Used in your downloaded SVG filename and copied Printer Artwork Brief.
            </p>
          </div>
        </div>
      </div>

      {/* Live SKU Artwork Action Matrix */}
      <div
        aria-live="polite"
        aria-atomic="false"
        className={`space-y-5 rounded-sm border border-l-4 p-5 ${summaryPanelClass}`}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-ink-secondary">
              SKU Artwork Action Matrix · {matrix.skuLabel}
            </p>
            <h3 className="font-display text-xl font-medium text-ink">
              {matrix.summaryHeadline}
            </h3>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2 font-mono text-[10.5px]">
            <span className="rounded-sm border border-status-block-border bg-sheet px-2.5 py-1 font-semibold text-status-block tabular-nums">
              {matrix.dropOrMoveToQr.length} Drop/QR
            </span>
            <span className="rounded-sm border border-status-pass-border bg-sheet px-2.5 py-1 font-semibold text-status-pass tabular-nums">
              {matrix.keepOnPack.length} Keep/Verify
            </span>
            <span className="rounded-sm border border-status-fix-border bg-sheet px-2.5 py-1 font-semibold text-status-fix tabular-nums">
              {matrix.reviewClaims.length} Art. 14
            </span>
          </div>
        </div>

        {/* Bucket 1: Drop or move to QR */}
        {matrix.dropOrMoveToQr.length > 0 && (
          <div className="space-y-2.5">
            <h4 className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-status-block">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Must Drop or Move to Digital Carrier (QR) by 12 Feb 2027</span>
            </h4>
            <ul className="space-y-2.5">
              {matrix.dropOrMoveToQr.map((item) => (
                <li
                  key={item.id}
                  className="rounded-sm border border-status-block-border bg-sheet p-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-xs border border-status-block-border bg-status-block-bg px-2 py-0.5 font-mono text-[10px] font-semibold text-status-block">
                      {item.badge}
                    </span>
                    <span className="rounded-xs border border-rule bg-paper px-2 py-0.5 font-mono text-[10px] text-ink-secondary">
                      {item.plainTextFlag}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-ink">{item.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                    {item.instruction}
                  </p>
                  <p className="mt-2 font-mono text-[10.5px] text-ink-muted">
                    {item.statutoryRef} · {item.deadlineNote}
                  </p>
                  {item.trademarkCaveat && (
                    <p className="mt-1.5 text-[11px] text-ink-secondary">
                      <strong className="font-semibold text-ink">License note:</strong>{" "}
                      {item.trademarkCaveat}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Bucket 2: Keep printed on-pack */}
        {matrix.keepOnPack.length > 0 && (
          <div className="space-y-2.5">
            <h4 className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-status-pass">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Must Remain Printed On-Pack (Do Not Delete)</span>
            </h4>
            <ul className="grid grid-cols-1 gap-2.5 lg:grid-cols-3">
              {matrix.keepOnPack.map((item) => {
                const isMissing = item.markId === "missing-mandatory";
                return (
                  <li
                    key={item.id}
                    className={`rounded-sm border bg-sheet p-4 ${
                      isMissing ? "border-status-fix-border" : "border-status-pass-border"
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-xs border px-2 py-0.5 font-mono text-[9.5px] font-semibold ${
                          isMissing
                            ? "border-status-fix-border bg-status-fix-bg text-status-fix"
                            : "border-status-pass-border bg-status-pass-bg text-status-pass"
                        }`}
                      >
                        {item.badge}
                      </span>
                    </div>
                    <p className="mt-2 text-xs font-semibold text-ink">{item.title}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-ink-secondary">
                      {item.instruction}
                    </p>
                    <p className="mt-2 font-mono text-[10px] text-ink-muted">
                      {item.plainTextFlag} · {item.statutoryRef}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* Bucket 3: Art. 14 environmental claims */}
        {matrix.reviewClaims.length > 0 && (
          <div className="space-y-2.5">
            <h4 className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-status-fix">
              <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Substantiate or Remove Voluntary Claims (PPWR Art. 14)</span>
            </h4>
            <ul className="space-y-2">
              {matrix.reviewClaims.map((item) => (
                <li
                  key={item.id}
                  className="rounded-sm border border-status-fix-border bg-sheet p-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-xs border border-status-fix-border bg-status-fix-bg px-2 py-0.5 font-mono text-[10px] font-semibold text-status-fix">
                      {item.badge}
                    </span>
                    <span className="font-mono text-[10px] text-ink-muted">
                      {item.statutoryRef}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                    {item.instruction}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Bucket 4: Checked national marks outside selected markets */}
        {matrix.optionalOutsideMarket.length > 0 && (
          <div className="rounded-sm border border-rule bg-sheet p-3.5">
            <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-secondary">
              Checked Marks Outside Selected Markets
            </p>
            <ul className="mt-1.5 space-y-1 text-xs text-ink-secondary">
              {matrix.optionalOutsideMarket.map((item) => (
                <li key={item.id}>
                  <strong className="font-semibold text-ink">{item.title}:</strong>{" "}
                  {item.instruction}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Selected markets compact summary table */}
        {matrix.marketRows.length > 0 && (
          <div
            tabIndex={0}
            role="region"
            aria-labelledby={tableCaptionId}
            className="cv-table-scroll rounded-sm border border-rule bg-sheet"
          >
            <table className="min-w-[680px] w-full border-collapse text-left text-xs">
              <caption
                id={tableCaptionId}
                className="border-b border-rule bg-recessed/50 px-4 py-2 text-left font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-secondary"
              >
                Selected EU Market Rules ({matrix.marketRows.length} markets)
              </caption>
              <thead>
                <tr className="border-b border-rule bg-recessed/40 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-secondary">
                  <th scope="col" className="px-3.5 py-2.5 font-semibold">
                    Market
                  </th>
                  <th scope="col" className="px-3.5 py-2.5 font-semibold">
                    EPR Registry
                  </th>
                  <th scope="col" className="px-3.5 py-2.5 font-semibold">
                    National On-Pack Sorting Rule
                  </th>
                  <th scope="col" className="px-3.5 py-2.5 font-semibold">
                    DoC Language (Art. 39(2))
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule-subtle align-top">
                {matrix.marketRows.map((row) => (
                  <tr key={row.code} className="hover:bg-paper/60">
                    <th
                      scope="row"
                      className="px-3.5 py-2.5 font-mono text-[11px] font-semibold text-accent whitespace-nowrap"
                    >
                      {row.code} · {row.name}
                    </th>
                    <td className="px-3.5 py-2.5 text-[11px] text-ink-secondary">
                      {row.eprRegistry}
                    </td>
                    <td className="px-3.5 py-2.5 text-[11px] text-ink-secondary">
                      <span
                        className={`mr-1.5 inline-block rounded-xs border px-1.5 py-0.5 font-mono text-[9.5px] font-semibold ${
                          row.sortingRuleStatus === "mandatory-national"
                            ? "border-status-pass-border bg-status-pass-bg text-status-pass"
                            : "border-rule bg-paper text-ink-secondary"
                        }`}
                      >
                        {row.sortingRuleStatus === "mandatory-national"
                          ? "KEEP"
                          : "VOLUNTARY"}
                      </span>
                      {row.mandatorySortingMark}
                    </td>
                    <td className="px-3.5 py-2.5 text-[11px] text-ink-muted">
                      {row.docLanguageNote}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 1-Click Copy Printer Artwork Brief */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule/70 pt-4">
          <p className="text-xs text-ink-secondary">
            Attach this deterministic plain-text brief directly to your packaging
            printer or converter pre-press ticket.
          </p>
          <CopyButton
            text={printerBrief}
            label="Copy 1-SKU Printer Artwork Brief"
            copiedLabel="Brief Copied"
          />
        </div>
      </div>

      {/* Offline Pure-SVG GS1 Digital Link QR Generator */}
      <section
        id="gs1-qr"
        aria-labelledby={`${uid}-qr-heading`}
        className="rounded-sm border border-rule bg-paper p-5 sm:p-6"
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="space-y-4 lg:col-span-8">
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-brass">
                <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                <span>PPWR Art. 12(5) Digital Carrier Generator (Offline SVG)</span>
              </p>
              <h3
                id={`${uid}-qr-heading`}
                className="font-display text-xl font-medium text-ink"
              >
                Generate a Scannable GS1 Digital Link QR Code
              </h3>
              <p className="text-xs leading-relaxed text-ink-secondary">
                Encodes ISO/IEC 18004 Byte Mode (Version 1-4, ECC-M) locally in
                TypeScript with zero third-party API calls. Safe under strict
                self-hosted CSP rules (
                <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[11px] text-ink">
                  connect-src &apos;self&apos;
                </code>
                ).
              </p>
            </div>

            {/* Mode selector */}
            <div className="flex flex-wrap gap-2">
              <label
                htmlFor={gtinRadioId}
                className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-sm border px-3 py-1.5 text-xs font-medium ${
                  carrierMode === "gtin"
                    ? "border-accent bg-accent-soft/70 text-ink"
                    : "border-rule bg-sheet text-ink-secondary"
                }`}
              >
                <input
                  id={gtinRadioId}
                  type="radio"
                  name={`${uid}-carrier-mode`}
                  checked={carrierMode === "gtin"}
                  onChange={() => {
                    setCarrierMode("gtin");
                    setCarrierTouched(false);
                  }}
                  className="h-4 w-4 accent-accent"
                />
                <span>GTIN (8/12/13/14)</span>
              </label>
              <label
                htmlFor={urlRadioId}
                className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-sm border px-3 py-1.5 text-xs font-medium ${
                  carrierMode === "url"
                    ? "border-accent bg-accent-soft/70 text-ink"
                    : "border-rule bg-sheet text-ink-secondary"
                }`}
              >
                <input
                  id={urlRadioId}
                  type="radio"
                  name={`${uid}-carrier-mode`}
                  checked={carrierMode === "url"}
                  onChange={() => {
                    setCarrierMode("url");
                    setCarrierTouched(false);
                  }}
                  className="h-4 w-4 accent-accent"
                />
                <span>Custom Open HTTPS URL</span>
              </label>
            </div>

            {/* Input */}
            <div className="space-y-1.5">
              <label
                htmlFor={carrierInputId}
                className="block font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-ink"
              >
                {carrierMode === "gtin"
                  ? "GTIN Number (GS1 Mod-10 Verified)"
                  : `Open HTTPS URL (max ${QR_MAX_BYTES_V4_M} UTF-8 bytes)`}
              </label>
              <p id={carrierHintId} className="text-[11px] text-ink-muted">
                {carrierMode === "gtin"
                  ? "Outputs https://id.gs1.org/01/{gtin14}. Spaces and hyphens are stripped automatically."
                  : "Merge product and packaging info into a single open carrier per PPWR Art. 12(5)."}
              </p>
              <input
                id={carrierInputId}
                type={carrierMode === "url" ? "url" : "text"}
                inputMode={carrierMode === "gtin" ? "numeric" : "url"}
                value={rawCarrierValue}
                onChange={(e) => {
                  if (carrierMode === "gtin") setGtinValue(e.target.value);
                  else setUrlValue(e.target.value);
                }}
                onBlur={() => setCarrierTouched(true)}
                aria-invalid={showCarrierError ? "true" : "false"}
                aria-describedby={
                  showCarrierError
                    ? `${carrierHintId} ${carrierErrorId}`
                    : carrierHintId
                }
                placeholder={
                  carrierMode === "gtin"
                    ? "04012345678901"
                    : "https://id.gs1.org/01/04012345678901"
                }
                className={`min-h-11 w-full rounded-sm border bg-sheet px-3 py-2 font-mono text-xs text-ink placeholder:text-ink-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  showCarrierError ? "border-status-block" : "border-rule-strong"
                }`}
              />
              {showCarrierError && carrierCheck.error && (
                <p
                  id={carrierErrorId}
                  role="alert"
                  className="text-xs font-medium text-status-block"
                >
                  {carrierCheck.error}
                </p>
              )}
            </div>

            {/* Encoded summary & actions */}
            {carrierCheck.ok && qrResult && qrResult.ok && (
              <div className="space-y-3 rounded-sm border border-rule bg-sheet p-3.5">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px]">
                  <span className="inline-flex items-center gap-1 rounded-xs border border-status-pass-border bg-status-pass-bg px-2 py-0.5 font-semibold text-status-pass">
                    <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                    <span>
                      {qrResult.selfCheckPassed ? "Self-Check Passed" : "Check Warning"}
                    </span>
                  </span>
                  <span className="rounded-xs border border-rule bg-paper px-2 py-0.5 text-ink-secondary tabular-nums">
                    V{qrResult.version}-M · {qrResult.size}&times;{qrResult.size}
                  </span>
                  <span className="rounded-xs border border-rule bg-paper px-2 py-0.5 text-ink-secondary tabular-nums">
                    {qrResult.byteLength} / {qrResult.maxBytes} B
                  </span>
                  <span className="rounded-xs border border-rule bg-paper px-2 py-0.5 text-ink-secondary">
                    4-mod quiet zone
                  </span>
                </div>
                <p className="break-all font-mono text-[11px] text-accent">
                  {carrierCheck.uri}
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadSvg}
                    className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-sm bg-ink px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-ink-hover motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Download Vector .SVG</span>
                  </button>
                  <CopyButton
                    text={carrierCheck.uri}
                    label="Copy URI"
                    copiedLabel="URI Copied"
                    className="min-h-10"
                  />
                </div>
                <p aria-live="polite" className="min-h-4 font-mono text-[10.5px] text-status-pass">
                  {downloadStatus}
                </p>
              </div>
            )}
          </div>

          {/* QR preview column */}
          <div className="flex flex-col items-center justify-center rounded-sm border border-rule bg-sheet p-5 lg:col-span-4">
            {qrResult && qrResult.ok ? (
              <>
                <div className="w-full max-w-[220px] rounded-xs border border-rule-subtle bg-white p-2 shadow-xs">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox={qrResult.viewBox}
                    role="img"
                    aria-label={`Scannable QR code for ${carrierCheck.uri}`}
                    shapeRendering="crispEdges"
                    className="block h-auto w-full"
                  >
                    <title>{`GS1 Digital Link QR code: ${carrierCheck.uri}`}</title>
                    <rect width="100%" height="100%" fill="#FFFFFF" />
                    <path d={qrResult.svgPathD} fill="#171614" />
                  </svg>
                </div>
                <p className="mt-3 text-center font-mono text-[10.5px] text-ink-muted">
                  Scan with any phone camera to verify URI before sending to print.
                </p>
                <p className="mt-1 inline-flex items-center justify-center gap-1.5 text-center font-mono text-[10px] text-ink-muted">
                  <span className="cv-live-dot shrink-0" aria-hidden="true" />
                  <span>ISO/IEC 18004 ECC-M · 0 B uploaded</span>
                </p>
              </>
            ) : (
              <div className="flex aspect-square w-full max-w-[220px] flex-col items-center justify-center rounded-xs border border-dashed border-rule-strong bg-paper p-4 text-center">
                <QrCode className="h-8 w-8 text-ink-muted" aria-hidden="true" />
                <p className="mt-2 text-xs text-ink-secondary">
                  Enter a valid GTIN or HTTPS URL (up to {QR_MAX_BYTES_V4_M} bytes)
                  to render a live vector QR code.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Lead Magnet -> Core Offer Conversion Funnel */}
      <section
        aria-labelledby={`${uid}-funnel-heading`}
        className="rounded-sm border border-accent/35 bg-obsidian p-5 text-obsidian-ink sm:p-6"
      >
        <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-brass-light">
          From 1 SKU to Full Portfolio Before 12 Feb 2027
        </p>
        <h3
          id={`${uid}-funnel-heading`}
          className="mt-1.5 font-display text-2xl font-medium text-obsidian-ink"
        >
          Managing 10 to 500 SKUs, Annex VII Binders &amp; OEM Supplier Packs?
        </h3>
        <p className="mt-2 max-w-3xl text-xs leading-relaxed text-obsidian-muted sm:text-sm">
          Spot-checking one pack plate takes two minutes here. The bigger audit
          backlog is collecting Art. 15 vs. Art. 16 supplier packs, Annex VII
          technical binders, Art. 5(5) food-contact PFAS test references, Art.
          45(3) D2C EPR AR contacts, and multi-language Annex VIII DoCs across
          every active SKU. We build fixed-fee, browser-only PPWR portals you
          own outright (zero recurring SaaS rent, zero vendor lock-in).
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="flex flex-col justify-between rounded-sm border border-obsidian-rule bg-obsidian-raised p-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-brass-light">
                Urgent Backlog · 24h
              </p>
              <p className="mt-1 text-sm font-semibold text-obsidian-ink">
                24h PPWR Emergency Pack Rescue
              </p>
              <p className="mt-1 font-mono text-lg font-semibold text-obsidian-ink tabular-nums">
                &euro;1,490{" "}
                <span className="text-[11px] font-normal text-obsidian-muted">
                  up to 10 SKUs
                </span>
              </p>
              <p className="mt-1.5 text-[11px] leading-snug text-obsidian-muted">
                Credited toward a full portal within 30 calendar days (100% on
                Dual/Fast-Track/Std Single; &euro;950 cap on &euro;1,490 Intro
                Single).
              </p>
            </div>
            <Link
              href="/#book"
              className="mt-4 inline-flex min-h-10 items-center justify-center gap-1.5 rounded-sm bg-paper px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-sheet motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link"
            >
              <span>Book 24h Rescue</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex flex-col justify-between rounded-sm border border-brass-light/50 bg-obsidian-raised p-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-brass-light">
                Print Freeze · 48-72h
              </p>
              <p className="mt-1 text-sm font-semibold text-obsidian-ink">
                Priority Fast-Track PPWR Portal
              </p>
              <p className="mt-1 font-mono text-lg font-semibold text-obsidian-ink tabular-nums">
                &euro;2,490{" "}
                <span className="text-[11px] font-normal text-obsidian-muted">
                  one-time
                </span>
              </p>
              <p className="mt-1.5 text-[11px] leading-snug text-obsidian-muted">
                48-72h dedicated sprint deployed on your domain with 100% source
                ownership and zero per-SKU fees.
              </p>
            </div>
            <Link
              href="/scope/?tier=portal&mods=ppwr&rush=express"
              className="mt-4 inline-flex min-h-10 items-center justify-center gap-1.5 rounded-sm bg-brass-light px-3.5 py-2 text-xs font-semibold text-obsidian transition-colors hover:bg-paper motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link"
            >
              <span>Scope Fast-Track Build</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex flex-col justify-between rounded-sm border border-obsidian-rule bg-obsidian-raised p-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-obsidian-muted">
                Standard Sprint · 5 Days
              </p>
              <p className="mt-1 text-sm font-semibold text-obsidian-ink">
                Owned PPWR Portal &amp; Live Demo
              </p>
              <p className="mt-1 font-mono text-lg font-semibold text-obsidian-ink tabular-nums">
                &euro;1,490{" "}
                <span className="text-[11px] font-normal text-obsidian-muted">
                  intro cohort
                </span>
              </p>
              <p className="mt-1.5 text-[11px] leading-snug text-obsidian-muted">
                Test the full Art. 15 / Art. 16 / Annex VIII supplier-intake
                workbench locally before deciding.
              </p>
            </div>
            <Link
              href="/demos/ppwr-pack/"
              className="mt-4 inline-flex min-h-10 items-center justify-center gap-1.5 rounded-sm border border-obsidian-rule bg-obsidian px-3.5 py-2 text-xs font-semibold text-obsidian-ink transition-colors hover:border-obsidian-muted motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link"
            >
              <span>Open Live PPWR Demo</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Statutory disclaimer */}
      <aside className="flex items-start gap-2.5 rounded-sm border border-status-fix-border bg-status-fix-bg/50 px-3.5 py-2.5 text-[11px] leading-relaxed text-ink-secondary">
        <ShieldAlert
          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brass"
          aria-hidden="true"
        />
        <span>
          <strong className="font-semibold text-ink">
            Software engineering utility only, not legal advice:
          </strong>{" "}
          Confirm final packaging artwork, B2C vs. B2B exemptions, national PRO
          licenses (such as Green Dot / DigiDot), and Member State penalty rules
          with your EPR Authorised Representative, national registry, or legal
          counsel prior to plate production.
        </span>
      </aside>
    </div>
  );
}
