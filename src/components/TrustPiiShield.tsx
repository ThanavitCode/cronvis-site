"use client";

import { useId, useState } from "react";
import { Download, RefreshCw, ShieldCheck, Upload } from "lucide-react";
import {
  anonymizeGeoJson,
  rehydrateGeoJson,
  type AnonymizeGeoJsonResult,
  type RehydrateGeoJsonResult,
} from "@/lib/eudr/pii-anonymizer";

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

export function TrustPiiShield() {
  const uid = useId();
  const rawInputId = `${uid}-raw-geojson`;
  const lookupInputId = `${uid}-lookup-csv`;
  const fileUploadId = `${uid}-geojson-file`;
  const lookupUploadId = `${uid}-lookup-file`;

  const [mode, setMode] = useState<"strip" | "rehydrate">("strip");
  const [rawGeoJson, setRawGeoJson] = useState("");
  const [anonResult, setAnonResult] = useState<AnonymizeGeoJsonResult | null>(
    null,
  );
  const [lookupCsvInput, setLookupCsvInput] = useState("");
  const [rehydrateResult, setRehydrateResult] =
    useState<RehydrateGeoJsonResult | null>(null);
  const [error, setError] = useState("");
  const [statusNote, setStatusNote] = useState("");

  function handleLoadSample() {
    setError("");
    setStatusNote("");
    setRawGeoJson(SAMPLE_PII_GEOJSON);
    try {
      const res = anonymizeGeoJson(SAMPLE_PII_GEOJSON);
      setAnonResult(res);
      setLookupCsvInput(res.lookupCsv);
      setMode("strip");
      setStatusNote(
        `Loaded synthetic demo: stripped ${res.strippedFieldCount} fake PII fields across ${res.featureCount} plots.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to anonymize sample.");
    }
  }

  function handleRunStrip() {
    setError("");
    setStatusNote("");
    try {
      const res = anonymizeGeoJson(rawGeoJson);
      setAnonResult(res);
      setLookupCsvInput(res.lookupCsv);
      setStatusNote(
        `Stripped ${res.strippedFieldCount} PII fields into ${res.supplierCount} supplier ID(s) across ${res.featureCount} plot(s).`,
      );
    } catch (err) {
      setAnonResult(null);
      setError(err instanceof Error ? err.message : "Could not parse GeoJSON.");
    }
  }

  function handleRunRehydrate() {
    setError("");
    setStatusNote("");
    const sourceGeoJson = anonResult?.anonymizedJson ?? rawGeoJson;
    try {
      const res = rehydrateGeoJson(sourceGeoJson, lookupCsvInput);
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
    target: "geojson" | "lookup",
  ) {
    if (!file) return;
    setError("");
    try {
      const text = await file.text();
      if (target === "geojson") {
        setRawGeoJson(text);
        setStatusNote(`Loaded ${file.name} (${file.size} B) locally in RAM.`);
      } else {
        setLookupCsvInput(text);
        setStatusNote(`Loaded lookup CSV ${file.name} locally in RAM.`);
      }
    } catch {
      setError("Could not read selected file in browser.");
    }
  }

  return (
    <div className="space-y-5 rounded-sm border border-rule bg-sheet p-5 sm:p-6">
      {/* Mode switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule-subtle pb-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="PII Anonymizer mode">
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
              Paste or Load EUDR GeoJSON FeatureCollection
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
                onChange={(e) =>
                  void handleFileRead(e.target.files?.[0], "geojson")
                }
              />
            </label>
          </div>
          <p className="text-xs text-ink-muted">
            Strips <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[10.5px]">ProducerName</code>,{" "}
            <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[10.5px]">farmer</code>,{" "}
            <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[10.5px]">owner</code>,{" "}
            <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[10.5px]">email</code>,{" "}
            <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[10.5px]">phone</code>,{" "}
            <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[10.5px]">contact</code>,{" "}
            <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[10.5px]">address</code>, and{" "}
            <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[10.5px]">taxId</code>{" "}
            into opaque <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[10.5px]">SUP-001</code> /{" "}
            <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[10.5px]">PLOT-001</code> IDs while preserving geometry, Area, ProducerCountry, and ProductionPlace.
          </p>
          <textarea
            id={rawInputId}
            value={rawGeoJson}
            onChange={(e) => setRawGeoJson(e.target.value)}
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

          {anonResult && (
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
              </div>
              <pre className="max-h-56 overflow-auto rounded-xs border border-rule bg-sheet p-3 font-mono text-[10.5px] text-ink">
                {anonResult.anonymizedJson}
              </pre>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor={lookupInputId}
              className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-ink"
            >
              Local Lookup CSV (pii_lookup_LOCAL_ONLY.csv)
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
                onChange={(e) =>
                  void handleFileRead(e.target.files?.[0], "lookup")
                }
              />
            </label>
          </div>
          <p className="text-xs text-ink-muted">
            Restores your original producer names onto the cleaned GeoJSON from
            Step 1 (or paste the cleaned anonymized GeoJSON in tab 1 first)
            strictly inside local browser RAM.
          </p>
          <textarea
            id={lookupInputId}
            value={lookupCsvInput}
            onChange={(e) => setLookupCsvInput(e.target.value)}
            rows={5}
            spellCheck={false}
            placeholder="PlotID,SupplierID,FeatureIndex,PropertyKey,OriginalValue"
            aria-invalid={error ? "true" : "false"}
            className="w-full rounded-sm border border-rule-strong bg-paper p-3 font-mono text-[11px] text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
          <button
            type="button"
            onClick={handleRunRehydrate}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-sm bg-ink px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-ink-hover motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Re-Hydrate Names Locally</span>
          </button>

          {rehydrateResult && (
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
              <pre className="max-h-56 overflow-auto rounded-xs border border-rule bg-sheet p-3 font-mono text-[10.5px] text-ink">
                {rehydrateResult.rehydratedJson}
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
      <p aria-live="polite" className="min-h-4 font-mono text-[10.5px] text-status-pass">
        {statusNote}
      </p>
    </div>
  );
}
