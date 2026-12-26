"use client";

import {
  type KeyboardEvent,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Check,
  Copy,
  Download,
  FileArchive,
  Link2,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import {
  DEFAULT_WHITE_LABEL,
  sanitizeBrandName,
  sanitizeHexColor,
} from "@/config/whitelabel";
import type {
  AnonymizeGeoJsonResult,
  RehydrateGeoJsonResult,
} from "@/lib/eudr/pii-anonymizer";

export interface SpecimenAndPreviewBarProps {
  module: "eudr" | "ppwr";
  defaultBrand?: string;
  defaultColor?: string;
  onLoadAnonymizedGeoJson?: (geojson: string, filename: string) => void;
}

type ShieldTab = "anonymize" | "rehydrate";

const SHIELD_TABS: readonly ShieldTab[] = ["anonymize", "rehydrate"];

function triggerTextDownload(
  content: string,
  filename: string,
  mimeType: string,
) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function legacyCopyText(text: string): boolean {
  const previousFocus = document.activeElement as HTMLElement | null;
  const field = Object.assign(document.createElement("textarea"), {
    value: text,
  });
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;inset-block-start:0;opacity:0";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

export function SpecimenAndPreviewBar({
  module,
  defaultBrand = "",
  defaultColor = "",
  onLoadAnonymizedGeoJson,
}: SpecimenAndPreviewBarProps) {
  const uid = useId();
  const dialogId = `${uid}-pii-dialog`;
  const dialogTitleId = `${uid}-pii-title`;
  const linkInputId = `${uid}-brand-input`;
  const hexInputId = `${uid}-hex-input`;
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const lastAnnouncementRef = useRef<string>("");

  const [zipBusy, setZipBusy] = useState(false);
  const [zipStatus, setZipStatus] = useState<string>("");

  const [linkOpen, setLinkOpen] = useState(false);
  const [firmDraft, setFirmDraft] = useState<string | null>(null);
  const [hexDraft, setHexDraft] = useState<string | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  const [copyAnnouncement, setCopyAnnouncement] = useState<string>("");

  const [activeTab, setActiveTab] = useState<ShieldTab>("anonymize");
  const [rawGeoJson, setRawGeoJson] = useState<string>("");
  const [anonError, setAnonError] = useState<string>("");
  const [anonResult, setAnonResult] = useState<AnonymizeGeoJsonResult | null>(
    null,
  );

  const [rehydrateGeoText, setRehydrateGeoText] = useState<string>("");
  const [rehydrateCsvText, setRehydrateCsvText] = useState<string>("");
  const [rehydrateError, setRehydrateError] = useState<string>("");
  const [rehydrateResult, setRehydrateResult] =
    useState<RehydrateGeoJsonResult | null>(null);

  const effectiveFirm = firmDraft !== null ? firmDraft : defaultBrand;
  const effectiveHex =
    hexDraft !== null ? hexDraft : defaultColor || DEFAULT_WHITE_LABEL.headerBg;

  const routePath =
    module === "eudr" ? "/demos/eudr-preflight/" : "/demos/ppwr-pack/";

  const previewUrl = useMemo(() => {
    const base = siteConfig.domain.replace(/\/$/, "");
    const params = new URLSearchParams();
    const cleanFirm = sanitizeBrandName(effectiveFirm) || "Your Firm";
    params.set("brand", cleanFirm);
    const cleanHex =
      sanitizeHexColor(effectiveHex) || DEFAULT_WHITE_LABEL.headerBg;
    params.set("color", cleanHex.slice(1));
    params.set("preview", "clean");
    return `${base}${routePath}?${params.toString()}`;
  }, [effectiveFirm, effectiveHex, routePath]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  // Light-dismiss pointer fallback when dialog closedby is unsupported (Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (typeof HTMLDialogElement !== "undefined" && "closedBy" in HTMLDialogElement.prototype) {
      return;
    }
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e) && dialog.open) {
        dialog.close();
      }
      pressedOutside = false;
    };
    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  async function handleDownloadSpecimen() {
    if (zipBusy) return;
    setZipBusy(true);
    setZipStatus("Building SHA-256 specimen ZIP locally...");
    try {
      const { downloadSyntheticSpecimenZip } = await import("@/lib/audit-pack");
      const res = await downloadSyntheticSpecimenZip();
      setZipStatus(
        `Downloaded ${res.filename} (${res.fileCount} files). Extract, disconnect Wi-Fi, and open VERIFY_AUDIT_PACK.html.`,
      );
    } catch (err) {
      setZipStatus(
        err instanceof Error
          ? err.message
          : "Could not build synthetic specimen ZIP.",
      );
    } finally {
      setZipBusy(false);
    }
  }

  function reportCopy(ok: boolean) {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    let msg = ok ? "Copied" : "Copy failed";
    if (msg === lastAnnouncementRef.current) {
      msg = `${msg}\u00A0`;
    }
    lastAnnouncementRef.current = msg;
    setCopyState(ok ? "copied" : "failed");
    setCopyAnnouncement("");
    window.requestAnimationFrame(() => setCopyAnnouncement(msg));
    copyTimerRef.current = window.setTimeout(() => {
      setCopyState("idle");
      setCopyAnnouncement("");
      copyTimerRef.current = null;
    }, 2000);
  }

  async function handleCopyPreviewUrl() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(previewUrl);
        reportCopy(true);
        return;
      }
      reportCopy(legacyCopyText(previewUrl));
    } catch {
      reportCopy(legacyCopyText(previewUrl));
    }
  }

  function handleOpenShieldModal(tab: ShieldTab) {
    setActiveTab(tab);
    setAnonError("");
    setRehydrateError("");
    if (module === "eudr" && !rawGeoJson.trim()) {
      void import("@/lib/eudr/sample-data")
        .then((m) => {
          setRawGeoJson((curr) =>
            curr.trim() ? curr : m.SAMPLE_EUDR_RAW_GEOJSON,
          );
        })
        .catch(() => {
          setAnonError("Could not load synthetic sample GeoJSON.");
        });
    }
    dialogRef.current?.showModal();
  }

  function handleShieldTabKeyDown(
    e: KeyboardEvent<HTMLButtonElement>,
    idx: number,
  ) {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % SHIELD_TABS.length;
    else if (e.key === "ArrowLeft")
      nextIdx = (idx - 1 + SHIELD_TABS.length) % SHIELD_TABS.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = SHIELD_TABS.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      const nextTab = SHIELD_TABS[nextIdx];
      setActiveTab(nextTab);
      tabRefs.current[nextIdx]?.focus();
    }
  }

  async function runAnonymize() {
    setAnonError("");
    try {
      const { anonymizeGeoJson } = await import("@/lib/eudr/pii-anonymizer");
      const result = anonymizeGeoJson(rawGeoJson);
      setAnonResult(result);
      setRehydrateGeoText(result.anonymizedJson);
      setRehydrateCsvText(result.lookupCsv);
    } catch (err) {
      setAnonResult(null);
      setAnonError(
        err instanceof Error ? err.message : "Failed to anonymize GeoJSON.",
      );
    }
  }

  async function runRehydrate() {
    setRehydrateError("");
    try {
      const { rehydrateGeoJson } = await import("@/lib/eudr/pii-anonymizer");
      const result = rehydrateGeoJson(rehydrateGeoText, rehydrateCsvText);
      setRehydrateResult(result);
    } catch (err) {
      setRehydrateResult(null);
      setRehydrateError(
        err instanceof Error ? err.message : "Failed to re-hydrate GeoJSON.",
      );
    }
  }

  async function readFileInto(
    file: File | undefined,
    setter: (value: string) => void,
    onError: (msg: string) => void,
  ) {
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      onError("File exceeds the 25 MiB single-tab browser shield limit.");
      return;
    }
    try {
      setter(await file.text());
    } catch {
      onError("Could not read selected file locally.");
    }
  }

  return (
    <section
      aria-label="Offline verification specimen, branded preview link, and PII anonymizer"
      className="no-print rounded-md border border-rule bg-sheet px-4 py-3 sm:px-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleDownloadSpecimen()}
            disabled={zipBusy}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-ink px-3 py-1.5 text-xs font-semibold text-sheet transition-colors hover:bg-ink-hover disabled:cursor-wait disabled:opacity-75 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            <FileArchive className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {zipBusy
                ? "Generating Specimen ZIP..."
                : "Download Offline SHA-256 Specimen ZIP - Cut Wi-Fi & Verify Locally"}
            </span>
          </button>

          <button
            type="button"
            aria-expanded={linkOpen}
            aria-controls={`${uid}-link-panel`}
            onClick={() => setLinkOpen((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-recessed motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            <Link2 className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
            <span>Branded Preview Link</span>
          </button>

          {module === "eudr" && (
            <button
              type="button"
              onClick={() => handleOpenShieldModal("anonymize")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-status-pass-border bg-status-pass-bg px-3 py-1.5 text-xs font-semibold text-status-pass transition-colors hover:bg-status-pass-border/40 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Strip PII &amp; Re-Hydrate Locally</span>
            </button>
          )}
        </div>

        <span className="font-mono text-[10.5px] text-ink-muted">
          100% browser RAM · 0 B uploaded
        </span>
      </div>

      {zipStatus && (
        <p
          role="status"
          aria-live="polite"
          className="mt-2 border-t border-rule-subtle pt-2 font-mono text-[11px] text-status-pass"
        >
          {zipStatus}
        </p>
      )}

      {linkOpen && (
        <div
          id={`${uid}-link-panel`}
          className="mt-3 space-y-2.5 border-t border-rule-subtle pt-3"
        >
          <p className="text-xs text-ink-secondary">
            Generate a clean shareable preview link locked to your firm name and
            header color (no branding toolbar clutter on load).
          </p>
          <div className="grid gap-2.5 sm:grid-cols-12 sm:items-end">
            <label
              htmlFor={linkInputId}
              className="flex flex-col gap-1 text-xs sm:col-span-4"
            >
              <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-ink-muted">
                Firm Name
              </span>
              <input
                id={linkInputId}
                type="text"
                maxLength={40}
                value={effectiveFirm}
                onChange={(e) => setFirmDraft(e.target.value)}
                placeholder="Nordic Customs AB"
                className="w-full rounded-sm border border-rule-strong bg-paper px-2.5 py-1.5 text-xs text-ink placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
            </label>
            <label
              htmlFor={hexInputId}
              className="flex flex-col gap-1 text-xs sm:col-span-2"
            >
              <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-ink-muted">
                Brand Hex
              </span>
              <input
                id={hexInputId}
                type="text"
                maxLength={7}
                value={effectiveHex}
                onChange={(e) => setHexDraft(e.target.value)}
                placeholder="#123552"
                className="w-full rounded-sm border border-rule-strong bg-paper px-2.5 py-1.5 font-mono text-xs uppercase text-ink placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              />
            </label>
            <div className="flex items-center gap-2 sm:col-span-6">
              <input
                type="text"
                readOnly
                value={previewUrl}
                aria-label="Generated branded preview URL"
                className="min-w-0 flex-1 rounded-sm border border-rule bg-paper px-2.5 py-1.5 font-mono text-[11px] text-ink-secondary"
              />
              <span className="relative inline-flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleCopyPreviewUrl()}
                  className="inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-sm bg-ink px-3 py-1.5 text-xs font-semibold text-sheet transition-colors hover:bg-ink-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                >
                  {copyState === "copied" ? (
                    <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {copyState === "copied"
                      ? "Copied"
                      : copyState === "failed"
                        ? "Failed"
                        : "Copy URL"}
                  </span>
                </button>
                <span
                  role="status"
                  className={`font-mono text-[10px] transition-opacity ${
                    copyAnnouncement
                      ? "opacity-100 text-status-pass"
                      : "opacity-0"
                  }`}
                >
                  {copyAnnouncement}
                </span>
              </span>
            </div>
          </div>
        </div>
      )}

      {module === "eudr" && (
        <dialog
          ref={dialogRef}
          id={dialogId}
          aria-labelledby={dialogTitleId}
          {...({ closedby: "any" } as Record<string, string>)}
          className="m-auto w-[min(94vw,760px)] max-h-[90vh] overflow-y-auto rounded-md border border-rule-strong bg-sheet p-0 text-ink shadow-xl backdrop:bg-ink/50 backdrop:overflow-hidden backdrop:overscroll-contain [&:modal]:overscroll-contain"
        >
          <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-rule bg-sheet px-5 py-4">
            <div className="space-y-0.5">
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-status-pass">
                GDPR Art. 28 Sole-Trader Shield · 0 B Uploaded
              </p>
              <h1
                id={dialogTitleId}
                className="font-display text-xl font-medium text-ink"
              >
                Local Browser PII Anonymizer &amp; Re-Hydrator
              </h1>
            </div>
            <form method="dialog">
              <button
                type="submit"
                value="close"
                aria-label="Close PII Anonymizer dialog"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm border border-rule bg-paper text-ink hover:border-rule-strong hover:bg-recessed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </div>

          <div className="space-y-4 p-5">
            <div
              role="tablist"
              aria-label="PII Anonymizer modes"
              className="grid grid-cols-2 gap-1 rounded-sm border border-rule bg-paper p-0.5"
            >
              {(
                [
                  ["anonymize", "1. Strip PII (Before Sharing)"],
                  ["rehydrate", "2. Re-Hydrate Locally (After Cleanup)"],
                ] as const
              ).map(([tab, label], idx) => {
                const active = activeTab === tab;
                return (
                  <button
                    key={tab}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    id={`${uid}-tab-${tab}`}
                    type="button"
                    role="tab"
                    tabIndex={active ? 0 : -1}
                    aria-selected={active}
                    aria-controls={`${uid}-panel-${tab}`}
                    onClick={() => setActiveTab(tab)}
                    onKeyDown={(e) => handleShieldTabKeyDown(e, idx)}
                    className={`cursor-pointer rounded-sm px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      active
                        ? "bg-ink text-sheet"
                        : "text-ink-secondary hover:text-ink"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {activeTab === "anonymize" ? (
              <div
                id={`${uid}-panel-anonymize`}
                role="tabpanel"
                aria-labelledby={`${uid}-tab-anonymize`}
                className="space-y-3"
              >
                <p className="text-xs leading-relaxed text-ink-secondary">
                  Replaces PII keys (
                  <code className="font-mono text-ink">
                    ProducerName, producer, farmer, owner, name, email, phone,
                    contact, address, taxId
                  </code>
                  ) with opaque IDs (
                  <code className="font-mono text-ink">SUP-001</code>,{" "}
                  <code className="font-mono text-ink">PLOT-001</code>) while
                  preserving geometry, <code className="font-mono text-ink">Area</code>,{" "}
                  <code className="font-mono text-ink">ProducerCountry</code>, and{" "}
                  <code className="font-mono text-ink">ProductionPlace</code>.
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-3 py-1.5 text-xs font-semibold text-ink hover:bg-recessed">
                    <Upload className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    <span>Load local .geojson / .json</span>
                    <input
                      type="file"
                      accept=".geojson,.json"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.currentTarget.value = "";
                        void readFileInto(file, setRawGeoJson, setAnonError);
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => void runAnonymize()}
                    autoFocus
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-ink px-3.5 py-1.5 text-xs font-semibold text-sheet hover:bg-ink-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Anonymize in Browser RAM</span>
                  </button>
                </div>

                <textarea
                  rows={6}
                  value={rawGeoJson}
                  onChange={(e) => {
                    setRawGeoJson(e.target.value);
                    setAnonResult(null);
                    setAnonError("");
                  }}
                  aria-label="Raw GeoJSON to anonymize"
                  className="w-full rounded-sm border border-rule-strong bg-paper p-3 font-mono text-[11px] text-ink"
                />

                {anonError && (
                  <p
                    role="alert"
                    className="rounded-sm border border-status-block-border bg-status-block-bg px-3 py-2 text-xs text-status-block"
                  >
                    {anonError}
                  </p>
                )}

                {anonResult && (
                  <div className="space-y-3 rounded-sm border border-status-pass-border bg-status-pass-bg/60 p-3.5">
                    <p className="text-xs font-semibold text-status-pass">
                      Anonymized {anonResult.featureCount} plot
                      {anonResult.featureCount === 1 ? "" : "s"} across{" "}
                      {anonResult.supplierCount} supplier ID
                      {anonResult.supplierCount === 1 ? "" : "s"} (
                      {anonResult.strippedFieldCount} PII field
                      {anonResult.strippedFieldCount === 1 ? "" : "s"} moved to
                      local lookup CSV).
                    </p>
                    <p className="text-[11px] text-ink-secondary">
                      Keep <code className="font-mono font-semibold text-ink">pii_lookup_LOCAL_ONLY.csv</code>{" "}
                      strictly on your device. Never send the lookup CSV to
                      Cronvis or any third party.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          triggerTextDownload(
                            anonResult.anonymizedJson,
                            "anonymized_eudr_NO_PII.geojson",
                            "application/geo+json",
                          )
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-ink px-3 py-1.5 text-xs font-semibold text-sheet hover:bg-ink-hover"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Download Anonymized .geojson</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          triggerTextDownload(
                            anonResult.lookupCsv,
                            "pii_lookup_LOCAL_ONLY.csv",
                            "text/csv;charset=utf-8",
                          )
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-rule-strong bg-sheet px-3 py-1.5 text-xs font-semibold text-ink hover:bg-recessed"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Download pii_lookup_LOCAL_ONLY.csv</span>
                      </button>
                      {onLoadAnonymizedGeoJson && (
                        <button
                          type="button"
                          onClick={() => {
                            onLoadAnonymizedGeoJson(
                              anonResult.anonymizedJson,
                              "anonymized_eudr_NO_PII.geojson",
                            );
                            dialogRef.current?.close();
                          }}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-status-pass bg-sheet px-3 py-1.5 text-xs font-semibold text-status-pass hover:bg-status-pass-bg"
                        >
                          <span>Load into Demo</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div
                id={`${uid}-panel-rehydrate`}
                role="tabpanel"
                aria-labelledby={`${uid}-tab-rehydrate`}
                className="space-y-3"
              >
                <p className="text-xs leading-relaxed text-ink-secondary">
                  Restore original producer and farmer names back onto a cleaned
                  anonymized GeoJSON strictly inside local browser memory.
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                        Cleaned Anonymized GeoJSON
                      </span>
                      <label className="cursor-pointer font-mono text-[10.5px] font-semibold text-accent hover:underline">
                        Upload file
                        <input
                          type="file"
                          accept=".geojson,.json"
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.currentTarget.value = "";
                            void readFileInto(
                              file,
                              setRehydrateGeoText,
                              setRehydrateError,
                            );
                          }}
                        />
                      </label>
                    </div>
                    <textarea
                      rows={5}
                      value={rehydrateGeoText}
                      onChange={(e) => {
                        setRehydrateGeoText(e.target.value);
                        setRehydrateResult(null);
                        setRehydrateError("");
                      }}
                      placeholder='Paste anonymized GeoJSON with "SUP-001" / "PLOT-001"...'
                      aria-label="Anonymized GeoJSON to re-hydrate"
                      className="w-full rounded-sm border border-rule-strong bg-paper p-2.5 font-mono text-[11px] text-ink"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                        pii_lookup_LOCAL_ONLY.csv
                      </span>
                      <label className="cursor-pointer font-mono text-[10.5px] font-semibold text-accent hover:underline">
                        Upload CSV
                        <input
                          type="file"
                          accept=".csv"
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.currentTarget.value = "";
                            void readFileInto(
                              file,
                              setRehydrateCsvText,
                              setRehydrateError,
                            );
                          }}
                        />
                      </label>
                    </div>
                    <textarea
                      rows={5}
                      value={rehydrateCsvText}
                      onChange={(e) => {
                        setRehydrateCsvText(e.target.value);
                        setRehydrateResult(null);
                        setRehydrateError("");
                      }}
                      placeholder="Paste local lookup CSV..."
                      aria-label="Local lookup CSV for re-hydration"
                      className="w-full rounded-sm border border-rule-strong bg-paper p-2.5 font-mono text-[11px] text-ink"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => void runRehydrate()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-ink px-3.5 py-1.5 text-xs font-semibold text-sheet hover:bg-ink-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Re-Hydrate Locally</span>
                </button>

                {rehydrateError && (
                  <p
                    role="alert"
                    className="rounded-sm border border-status-block-border bg-status-block-bg px-3 py-2 text-xs text-status-block"
                  >
                    {rehydrateError}
                  </p>
                )}

                {rehydrateResult && (
                  <div className="space-y-2.5 rounded-sm border border-status-pass-border bg-status-pass-bg/60 p-3.5">
                    <p className="text-xs font-semibold text-status-pass">
                      Restored {rehydrateResult.restoredFieldCount} field
                      {rehydrateResult.restoredFieldCount === 1 ? "" : "s"} across{" "}
                      {rehydrateResult.featureCount} plot
                      {rehydrateResult.featureCount === 1 ? "" : "s"}
                      {rehydrateResult.unmatchedRowCount > 0
                        ? ` (${rehydrateResult.unmatchedRowCount} unmatched lookup row(s))`
                        : ""}
                      .
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        triggerTextDownload(
                          rehydrateResult.rehydratedJson,
                          "rehydrated_eudr_LOCAL.geojson",
                          "application/geo+json",
                        )
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-ink px-3 py-1.5 text-xs font-semibold text-sheet hover:bg-ink-hover"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Download Re-Hydrated .geojson</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </dialog>
      )}
    </section>
  );
}
