"use client";

import { useId, useState } from "react";
import { ArrowRight, Download, RefreshCw, ShieldCheck, Upload } from "lucide-react";
import {
  anonymizeGeoJson,
  rehydrateGeoJson,
  type AnonymizeGeoJsonResult,
  type RehydrateGeoJsonResult,
} from "@/lib/eudr/pii-anonymizer";

const MAX_FILE_BYTES = 25 * 1024 * 1024;
const PREVIEW_CHAR_LIMIT = 200 * 1024;

const SAMPLE_PII_GEOJSON = JSON.stringify(
  {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: {
          ProducerName: "Example Smallholder Cooperative A",
          Farmer: "Alex Example",
          Email: "alex@example-farm.invalid",
          Phone: "+358 00 555 0101",
          Address: "Example Farm Road 12",
          Notes: "Secondary contact ops@example-farm.invalid",
          ProducerCountry: "CO",
          ProductionPlace: "North Lot 01",
          Area: 2.5,
        },
        geometry: {
          type: "Point",
          coordinates: [-75.563601, 6.251802],
        },
      },
      {
        type: "Feature",
        properties: {
          ProducerName: "Example Smallholder Cooperative A",
          Contact: "ops@example-farm.invalid",
          TaxId: "TAX-DEMO-9921",
          ProducerCountry: "CO",
          ProductionPlace: "South Lot 02",
          Area: 4.8,
        },
        geometry: {
          type: "Polygon",
          coordinates: [
            [
              [-75.563601, 6.251802],
              [-75.561201, 6.251802],
              [-75.561201, 6.254102],
              [-75.563601, 6.254102],
              [-75.563601, 6.251802],
            ],
          ],
        },
      },
    ],
  },
  null,
  2,
);

function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function slicePreview(text: string): { text: string; truncated: boolean } {
  if (text.length <= PREVIEW_CHAR_LIMIT) {
    return { text, truncated: false };
  }
  return {
    text: text.slice(0, PREVIEW_CHAR_LIMIT),
    truncated: true,
  };
}

export function TrustPiiShield() {
  const uid = useId();
  const rawInputId = `${uid}-raw-geojson`;
  const rehydrateGeoId = `${uid}-rehydrate-geojson`;
  const lookupInputId = `${uid}-lookup-csv`;
  const fileUploadId = `${uid}-geojson-file`;
  const rehydrateGeoUploadId = `${uid}-rehydrate-geojson-file`;
  const lookupUploadId = `${uid}-lookup-file`;

  const [mode, setMode] = useState<"strip" | "rehydrate">("strip");
  const [rawGeoJson, setRawGeoJson] = useState("");
  const [anonResult, setAnonResult] = useState<AnonymizeGeoJsonResult | null>(
    null,
  );
  const [rehydrateGeoJsonText, setRehydrateGeoJsonText] = useState("");
  const [lookupCsvInput, setLookupCsvInput] = useState("");
  const [rehydrateResult, setRehydrateResult] =
    useState<RehydrateGeoJsonResult | null>(null);
  const [error, setError] = useState("");
  const [statusNote, setStatusNote] = useState("");

  function handleLoadSample() {
    setError("");
    setStatusNote("");
    setRawGeoJson(SAMPLE_PII_GEOJSON);
    setRehydrateResult(null);
    try {
      const res = anonymizeGeoJson(SAMPLE_PII_GEOJSON);
      setAnonResult(res);
      setMode("strip");
      setStatusNote(
        `Loaded synthetic demo: stripped ${res.strippedFieldCount} fake PII fields across ${res.featureCount} plots.`,
      );
    } catch (err) {
      setAnonResult(null);
      setError(
        err instanceof Error ? err.message : "Failed to anonymize sample.",
      );
    }
  }

  function handleRunStrip() {
    setError("");
    setStatusNote("");
    setRehydrateResult(null);
    try {
      const res = anonymizeGeoJson(rawGeoJson);
      setAnonResult(res);
      setStatusNote(
        `Stripped ${res.strippedFieldCount} PII fields into ${res.supplierCount} supplier ID(s) across ${res.featureCount} plot(s).`,
      );
    } catch (err) {
      setAnonResult(null);
      setError(err instanceof Error ? err.message : "Could not parse GeoJSON.");
    }
  }

  function handleSendToRehydrator() {
    if (!anonResult) return;
    setError("");
    setRehydrateResult(null);
    setRehydrateGeoJsonText(anonResult.anonymizedJson);
    setLookupCsvInput(anonResult.lookupCsv);
    setMode("rehydrate");
    setStatusNote(
      "Copied anonymized GeoJSON and local lookup CSV to Re-Hydrator.",
    );
  }

  function handleRunRehydrate() {
    setError("");
    setStatusNote("");
    if (!rehydrateGeoJsonText.trim()) {
      setRehydrateResult(null);
      setError(
        "Paste or upload an anonymized GeoJSON in the Re-Hydrator box first.",
      );
      return;
    }
    try {
      const res = rehydrateGeoJson(rehydrateGeoJsonText, lookupCsvInput);
      setRehydrateResult(res);
      setStatusNote(
        `Restored ${res.restoredFieldCount} field(s) across ${res.featureCount} plot(s) locally in RAM (${res.unmatchedRowCount} unmatched).`,
      );
    } catch (err) {
      setRehydrateResult(null);
      setError(
        err instanceof Error
          ? err.message
          : "Could not re-hydrate GeoJSON with provided lookup CSV.",
      );
    }
  }

  async function handleFileRead(
    file: File | undefined,
    target: "geojson" | "rehydrate-geojson" | "lookup",
  ) {
    if (!file) return;
    setError("");
    if (file.size > MAX_FILE_BYTES) {
      setStatusNote("");
      setError(
        `File "${file.name}" exceeds the 25 MiB single-tab browser shield limit.`,
      );
      return;
    }
    try {
      const text = await file.text();
      if (target === "geojson") {
        setRawGeoJson(text);
        setAnonResult(null);
        setRehydrateResult(null);
        setStatusNote(`Loaded ${file.name} (${file.size} B) locally in RAM.`);
      } else if (target === "rehydrate-geojson") {
        setRehydrateGeoJsonText(text);
        setRehydrateResult(null);
        setStatusNote(
          `Loaded anonymized GeoJSON ${file.name} (${file.size} B) locally in RAM.`,
        );
      } else {
        setLookupCsvInput(text);
        setRehydrateResult(null);
        setStatusNote(`Loaded lookup CSV ${file.name} locally in RAM.`);
      }
    } catch {
      setError("Could not read selected file in browser.");
    }
  }

  const anonPreview = anonResult ? slicePreview(anonResult.anonymizedJson) : null;
  const rehydratePreview = rehydrateResult
    ? slicePreview(rehydrateResult.rehydratedJson)
    : null;

  return (
    <div className="space-y-5 rounded-sm border border-rule bg-sheet p-5 sm:p-6">
      {/* Mode switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule-subtle pb-4">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="PII Anonymizer mode"
        >
          <button
            type="button"
            onClick={() => {
              setMode("strip");
              setError("");
            }}
            aria-pressed={mode === "strip"}
            className={`min-h-10 cursor-pointer rounded-sm border px-3.5 py-2 text-xs font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              mode === "strip"
                ? "border-accent bg-accent text-white"
                : "border-rule-strong bg-paper text-ink hover:bg-recessed"
            }`}
          >
            1. Strip PII Before Sharing
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("rehydrate");
              setError("");
            }}
            aria-pressed={mode === "rehydrate"}
            className={`min-h-10 cursor-pointer rounded-sm border px-3.5 py-2 text-xs font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              mode === "rehydrate"
                ? "border-accent bg-accent text-white"
                : "border-rule-strong bg-paper text-ink hover:bg-recessed"
            }`}
          >
            2. Re-Hydrate Locally
          </button>
        </div>

        <button
          type="button"
          onClick={handleLoadSample}
          className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-3 py-1.5 font-mono text-[11px] font-semibold text-ink transition-colors hover:bg-recessed motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Load Synthetic Sample</span>
        </button>
      </div>

      {mode === "strip" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor={rawInputId}
              className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-ink"
            >
              Paste or Load EUDR GeoJSON FeatureCollection (Max 25 MiB)
            </label>
            <label
              htmlFor={fileUploadId}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-3 py-1 font-mono text-[10.5px] font-medium text-ink hover:bg-recessed focus-within:ring-2 focus-within:ring-accent"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Choose .geojson File</span>
              <input
                id={fileUploadId}
                type="file"
                accept=".geojson,.json,application/geo+json,application/json"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.currentTarget.value = "";
                  void handleFileRead(file, "geojson");
                }}
              />
            </label>
          </div>
          <p className="text-xs text-ink-muted">
            Recursively strips PII keys (including{" "}
            <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[10.5px]">ProducerName</code>,{" "}
            <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[10.5px]">ProductionPlace</code>,{" "}
            <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[10.5px]">supplier</code>,{" "}
            <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[10.5px]">company</code>,{" "}
            <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[10.5px]">farmer</code>,{" "}
            <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[10.5px]">email</code>,{" "}
            <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[10.5px]">phone/mobile/whatsapp</code>,{" "}
            <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[10.5px]">address/street</code>,{" "}
            <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[10.5px]">taxId/nationalId/iban</code>
            ) plus inline emails and phones into opaque{" "}
            <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[10.5px]">SUP-001</code> /{" "}
            <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[10.5px]">PLOT-001</code>{" "}
            IDs while preserving geometry, Area, and ProducerCountry.
          </p>
          <textarea
            id={rawInputId}
            value={rawGeoJson}
            onChange={(e) => {
              setRawGeoJson(e.target.value);
              setAnonResult(null);
              setRehydrateResult(null);
              setError("");
            }}
            rows={7}
            spellCheck={false}
            placeholder='{"type":"FeatureCollection","features":[...]}'
            aria-invalid={error ? "true" : "false"}
            className="w-full rounded-sm border border-rule-strong bg-paper p-3 font-mono text-[11px] text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />

          <button
            type="button"
            onClick={handleRunStrip}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-sm bg-ink px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-ink-hover motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Strip PII in Browser RAM</span>
          </button>

          {anonResult && anonPreview && (
            <div className="space-y-3 rounded-sm border border-status-pass-border bg-status-pass-bg/45 p-4">
              <div className="flex flex-wrap gap-2 font-mono text-[10.5px]">
                <span className="rounded-xs border border-status-pass-border bg-sheet px-2 py-0.5 font-semibold text-status-pass tabular-nums">
                  {anonResult.strippedFieldCount} fields stripped
                </span>
                <span className="rounded-xs border border-rule bg-sheet px-2 py-0.5 text-ink-secondary tabular-nums">
                  {anonResult.featureCount} plots
                </span>
                <span className="rounded-xs border border-rule bg-sheet px-2 py-0.5 text-ink-secondary tabular-nums">
                  {anonResult.supplierCount} supplier alias(es)
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    downloadTextFile(
                      "anonymized_eudr_NO_PII.geojson",
                      anonResult.anonymizedJson,
                      "application/geo+json;charset=utf-8",
                    )
                  }
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-sm bg-ink px-3.5 py-2 text-xs font-semibold text-white hover:bg-ink-hover"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download anonymized_eudr_NO_PII.geojson</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadTextFile(
                      "pii_lookup_LOCAL_ONLY.csv",
                      anonResult.lookupCsv,
                      "text/csv;charset=utf-8",
                    )
                  }
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-sm border border-status-fix-border bg-status-fix-bg px-3.5 py-2 text-xs font-semibold text-status-fix hover:bg-sheet"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download pii_lookup_LOCAL_ONLY.csv (Keep Local!)</span>
                </button>
                <button
                  type="button"
                  onClick={handleSendToRehydrator}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-sm border border-rule-strong bg-sheet px-3.5 py-2 text-xs font-semibold text-ink hover:bg-recessed"
                >
                  <span>Send to Re-Hydrator</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              {anonPreview.truncated && (
                <p className="font-mono text-[10.5px] text-status-fix">
                  Preview capped at first 200 KB for browser responsiveness; downloaded file contains 100% of bytes.
                </p>
              )}
              <pre className="max-h-56 overflow-auto rounded-xs border border-rule bg-sheet p-3 font-mono text-[10.5px] text-ink">
                {anonPreview.text}
              </pre>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor={rehydrateGeoId}
                className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-ink"
              >
                Anonymized GeoJSON (Max 25 MiB)
              </label>
              <label
                htmlFor={rehydrateGeoUploadId}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-3 py-1 font-mono text-[10.5px] font-medium text-ink hover:bg-recessed focus-within:ring-2 focus-within:ring-accent"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Choose .geojson File</span>
                <input
                  id={rehydrateGeoUploadId}
                  type="file"
                  accept=".geojson,.json,application/geo+json,application/json"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.currentTarget.value = "";
                    void handleFileRead(file, "rehydrate-geojson");
                  }}
                />
              </label>
            </div>
            <textarea
              id={rehydrateGeoId}
              value={rehydrateGeoJsonText}
              onChange={(e) => {
                setRehydrateGeoJsonText(e.target.value);
                setRehydrateResult(null);
                setError("");
              }}
              rows={5}
              spellCheck={false}
              placeholder='Paste anonymized GeoJSON or click "Send to Re-Hydrator" from tab 1...'
              aria-invalid={error ? "true" : "false"}
              className="w-full rounded-sm border border-rule-strong bg-paper p-3 font-mono text-[11px] text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor={lookupInputId}
                className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-ink"
              >
                Local Lookup CSV (pii_lookup_LOCAL_ONLY.csv, Max 25 MiB)
              </label>
              <label
                htmlFor={lookupUploadId}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-3 py-1 font-mono text-[10.5px] font-medium text-ink hover:bg-recessed focus-within:ring-2 focus-within:ring-accent"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Choose .csv File</span>
                <input
                  id={lookupUploadId}
                  type="file"
                  accept=".csv,text/csv"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.currentTarget.value = "";
                    void handleFileRead(file, "lookup");
                  }}
                />
              </label>
            </div>
            <p className="text-xs text-ink-muted">
              Restores original producer names structurally onto the anonymized
              GeoJSON above strictly inside local browser RAM.
            </p>
            <textarea
              id={lookupInputId}
              value={lookupCsvInput}
              onChange={(e) => {
                setLookupCsvInput(e.target.value);
                setRehydrateResult(null);
                setError("");
              }}
              rows={5}
              spellCheck={false}
              placeholder="PlotID,SupplierID,FeatureIndex,PropertyKey,OriginalValue"
              aria-invalid={error ? "true" : "false"}
              className="w-full rounded-sm border border-rule-strong bg-paper p-3 font-mono text-[11px] text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
          </div>

          <button
            type="button"
            onClick={handleRunRehydrate}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-sm bg-ink px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-ink-hover motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Re-Hydrate Names Locally</span>
          </button>

          {rehydrateResult && rehydratePreview && (
            <div className="space-y-3 rounded-sm border border-status-pass-border bg-status-pass-bg/45 p-4">
              <div className="flex flex-wrap gap-2 font-mono text-[10.5px]">
                <span className="rounded-xs border border-status-pass-border bg-sheet px-2 py-0.5 font-semibold text-status-pass tabular-nums">
                  {rehydrateResult.restoredFieldCount} fields restored
                </span>
                <span className="rounded-xs border border-rule bg-sheet px-2 py-0.5 text-ink-secondary tabular-nums">
                  {rehydrateResult.unmatchedRowCount} unmatched
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  downloadTextFile(
                    "rehydrated_eudr.geojson",
                    rehydrateResult.rehydratedJson,
                    "application/geo+json;charset=utf-8",
                  )
                }
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-sm bg-ink px-3.5 py-2 text-xs font-semibold text-white hover:bg-ink-hover"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download rehydrated_eudr.geojson</span>
              </button>
              {rehydratePreview.truncated && (
                <p className="font-mono text-[10.5px] text-status-fix">
                  Preview capped at first 200 KB for browser responsiveness; downloaded file contains 100% of bytes.
                </p>
              )}
              <pre className="max-h-56 overflow-auto rounded-xs border border-rule bg-sheet p-3 font-mono text-[10.5px] text-ink">
                {rehydratePreview.text}
              </pre>
            </div>
          )}
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-sm border border-status-block-border bg-status-block-bg px-3.5 py-2.5 text-xs font-medium text-status-block"
        >
          {error}
        </p>
      )}
      <p
        aria-live="polite"
        className="min-h-4 font-mono text-[10.5px] text-status-pass"
      >
        {statusNote}
      </p>
    </div>
  );
}
