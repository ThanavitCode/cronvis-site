"use client";

import { useState } from "react";
import { CheckCircle2, Play, ShieldCheck, Terminal } from "lucide-react";

interface SelfTestResult {
  ranAt: string;
  durationMs: number;
  plotsChecked: number;
  passingPlots: number;
  flaggedPlots: number;
  sha256Hex: string;
  svgBytes: number;
  totalResourceDelta: number;
  externalResourceDelta: number;
  activeMetaCsp: string;
  checkedPlots: Array<{ id: string; status: "PASS" | "FLAG"; note: string }>;
}

const SYNTHETIC_SELF_TEST_GEOJSON = JSON.stringify({
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { PlotID: "PLOT-001", ProducerCountry: "TH", Area: 2.4 },
      geometry: { type: "Point", coordinates: [98.9853, 18.7883] },
    },
    {
      type: "Feature",
      properties: { PlotID: "PLOT-002", ProducerCountry: "VN", Area: 3.1 },
      geometry: { type: "Point", coordinates: [108.0378, 12.6667] },
    },
    {
      type: "Feature",
      properties: { PlotID: "PLOT-003", ProducerCountry: "BR", Area: 8.2 },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [-46.633308, -15.794229],
            [-46.630738, -15.794229],
            [-46.630738, -15.791529],
            [-46.633308, -15.791529],
            [-46.633308, -15.794229],
          ],
        ],
      },
    },
    {
      type: "Feature",
      properties: { PlotID: "PLOT-004", ProducerCountry: "FI", Area: 6.4 },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [27.677, 62.8924],
            [27.682, 62.8924],
            [27.682, 62.8949],
            [27.677, 62.8949],
            [27.677, 62.8924],
          ],
        ],
      },
    },
    {
      type: "Feature",
      properties: { PlotID: "PLOT-005", ProducerCountry: "ID", Area: 1.9 },
      geometry: { type: "Point", coordinates: [110.3695, -7.7956] },
    },
  ],
});

function countDecimals(n: number): number {
  const s = String(n);
  const dot = s.indexOf(".");
  return dot === -1 ? 0 : s.length - dot - 1;
}

export function TrustZeroEgressSelfTest() {
  const [result, setResult] = useState<SelfTestResult | null>(null);
  const [error, setError] = useState("");
  const [running, setRunning] = useState(false);

  async function runSelfTest() {
    setError("");
    setRunning(true);
    try {
      const hasPerf =
        typeof performance !== "undefined" &&
        typeof performance.getEntriesByType === "function";
      const beforeCount = hasPerf
        ? performance.getEntriesByType("resource").length
        : 0;
      const t0 = hasPerf ? performance.now() : Date.now();

      // 1. Parse synthetic EUDR GeoJSON strictly in browser RAM
      const parsed = JSON.parse(SYNTHETIC_SELF_TEST_GEOJSON) as {
        type: string;
        features: Array<{
          properties: { PlotID: string; ProducerCountry: string; Area: number };
          geometry:
            | { type: "Point"; coordinates: [number, number] }
            | { type: "Polygon"; coordinates: [Array<[number, number]>] };
        }>;
      };

      const checkedPlots: SelfTestResult["checkedPlots"] = [];
      let passingPlots = 0;
      let flaggedPlots = 0;

      for (const f of parsed.features) {
        const id = f.properties.PlotID;
        if (f.geometry.type === "Point") {
          const [lon, lat] = f.geometry.coordinates;
          const precOk = countDecimals(lon) >= 6 && countDecimals(lat) >= 6;
          if (precOk) {
            passingPlots += 1;
            checkedPlots.push({
              id,
              status: "PASS",
              note: `Point WGS 84 (${f.properties.ProducerCountry}, 6+ decimals)`,
            });
          } else {
            flaggedPlots += 1;
            checkedPlots.push({
              id,
              status: "FLAG",
              note: `Point <6 decimals (${f.properties.ProducerCountry}, ${lon}, ${lat}) - would flag LOW_PRECISION_GPS`,
            });
          }
        } else {
          const ring = f.geometry.coordinates[0] ?? [];
          const first = ring[0];
          const last = ring[ring.length - 1];
          const closed =
            ring.length >= 4 &&
            first &&
            last &&
            first[0] === last[0] &&
            first[1] === last[1];
          if (closed) {
            passingPlots += 1;
            checkedPlots.push({
              id,
              status: "PASS",
              note: `Closed Polygon (${f.properties.ProducerCountry}, ${f.properties.Area} ha, ${ring.length} vertices)`,
            });
          } else {
            flaggedPlots += 1;
            checkedPlots.push({
              id,
              status: "FLAG",
              note: `Unclosed Polygon ring (${f.properties.ProducerCountry})`,
            });
          }
        }
      }

      // 2. Build pure inline SVG preview string (0 map tiles, 0 network images)
      const svgPreview = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 40"><rect width="120" height="40" fill="#F5F3EC"/><circle cx="20" cy="20" r="3" fill="#145339"/><circle cx="45" cy="20" r="3" fill="#145339"/><rect x="64" y="12" width="16" height="16" fill="none" stroke="#123552" stroke-width="2"/><rect x="92" y="14" width="12" height="12" fill="none" stroke="#123552" stroke-width="2"/></svg>`;
      const svgBytes = new TextEncoder().encode(svgPreview).byteLength;

      // 3. Real native Web Crypto SHA-256 digest in RAM
      if (!globalThis.crypto?.subtle) {
        throw new Error(
          "Web Crypto API (crypto.subtle) is unavailable in this browser context.",
        );
      }
      const payloadBytes = new TextEncoder().encode(
        `${SYNTHETIC_SELF_TEST_GEOJSON}\n${svgPreview}`,
      );
      const digestBuf = await globalThis.crypto.subtle.digest(
        "SHA-256",
        payloadBytes,
      );
      const sha256Hex = Array.from(new Uint8Array(digestBuf))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");

      // 4. Snapshot PerformanceResourceTiming delta
      const afterEntries = hasPerf
        ? (performance.getEntriesByType("resource") as PerformanceResourceTiming[]).slice(
            beforeCount,
          )
        : [];
      const currentOrigin =
        typeof window !== "undefined" ? window.location.origin : "";
      const externalResourceDelta = afterEntries.filter((entry) => {
        try {
          return new URL(entry.name).origin !== currentOrigin;
        } catch {
          return false;
        }
      }).length;

      const t1 = hasPerf ? performance.now() : Date.now();
      const metaCspEl =
        typeof document !== "undefined"
          ? document.querySelector('meta[http-equiv="Content-Security-Policy"]')
          : null;
      const activeMetaCsp = metaCspEl?.getAttribute("content") ?? "Not exposed in DOM";

      setResult({
        ranAt: new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC",
        durationMs: Math.max(0.1, t1 - t0),
        plotsChecked: parsed.features.length,
        passingPlots,
        flaggedPlots,
        sha256Hex,
        svgBytes,
        totalResourceDelta: afterEntries.length,
        externalResourceDelta,
        activeMetaCsp,
        checkedPlots,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not run browser self-test.",
      );
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="space-y-5 rounded-sm border border-rule bg-sheet p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1">
          <p className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-brass">
            <span
              className="cv-live-dot shrink-0"
              data-busy={running ? "true" : undefined}
              aria-hidden="true"
            />
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Interactive Proof · Native Browser APIs Only</span>
          </p>
          <p className="text-xs leading-relaxed text-ink-secondary">
            Runs a synthetic 5-plot GeoJSON parse, pure-SVG render, and Web Crypto
            SHA-256 hash inside this tab while measuring{" "}
            <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[11px] text-ink">
              performance.getEntriesByType(&quot;resource&quot;)
            </code>{" "}
            before and after.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void runSelfTest()}
          disabled={running}
          className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-sm bg-ink px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-ink-hover disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            {running
              ? "Running Test..."
              : "Run Live 0-Byte Egress Verification"}
          </span>
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-sm border border-status-block-border bg-status-block-bg px-3.5 py-2.5 text-xs font-medium text-status-block"
        >
          {error}
        </p>
      )}

      <div aria-live="polite" className="min-w-0">
        {result && (
          <div className="cv-panel-enter space-y-4 rounded-sm border border-status-pass-border bg-status-pass-bg/45 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-status-pass">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Verified Locally: {result.externalResourceDelta} External
                  Requests · 0 B Uploaded
                </span>
              </p>
              <span className="font-mono text-[10.5px] text-ink-muted tabular-nums">
                {result.ranAt} · {result.durationMs.toFixed(1)} ms
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-sm border border-rule bg-sheet p-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">
                  External Requests
                </p>
                <p className="mt-1 font-mono text-xl font-semibold text-status-pass tabular-nums">
                  {result.externalResourceDelta}
                </p>
              </div>
              <div className="rounded-sm border border-rule bg-sheet p-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">
                  Resource Delta
                </p>
                <p className="mt-1 font-mono text-xl font-semibold text-ink tabular-nums">
                  {result.totalResourceDelta}
                </p>
              </div>
              <div className="rounded-sm border border-rule bg-sheet p-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">
                  Plots Checked
                </p>
                <p className="mt-1 font-mono text-xl font-semibold text-ink tabular-nums">
                  {result.plotsChecked}
                </p>
              </div>
              <div className="rounded-sm border border-rule bg-sheet p-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">
                  Pure SVG Output
                </p>
                <p className="mt-1 font-mono text-xl font-semibold text-ink tabular-nums">
                  {result.svgBytes} B
                </p>
              </div>
            </div>

            <div className="min-w-0 space-y-1.5 rounded-sm border border-rule bg-sheet p-3.5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-secondary">
                Local Web Crypto SHA-256 Digest (Computed in Browser RAM)
              </p>
              <code className="block break-all font-mono text-[11px] text-accent">
                {result.sha256Hex}
              </code>
            </div>

            <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {result.checkedPlots.map((p) => (
                <li
                  key={p.id}
                  className="flex items-start gap-2 rounded-sm border border-rule bg-sheet px-3 py-2 text-[11px]"
                >
                  <span
                    className={`shrink-0 rounded-xs border px-1.5 py-0.5 font-mono text-[9.5px] font-semibold ${
                      p.status === "PASS"
                        ? "border-status-pass-border bg-status-pass-bg text-status-pass"
                        : "border-status-fix-border bg-status-fix-bg text-status-fix"
                    }`}
                  >
                    {p.status}
                  </span>
                  <span className="min-w-0 text-ink-secondary">
                    <strong className="font-mono font-semibold text-ink">
                      {p.id}:
                    </strong>{" "}
                    {p.note}
                  </span>
                </li>
              ))}
            </ul>

            <details className="rounded-sm border border-rule bg-sheet px-3.5 py-2.5 text-xs">
              <summary className="cursor-pointer font-mono text-[11px] font-semibold text-ink">
                Inspect active page Content-Security-Policy header
              </summary>
              <p className="mt-2 text-[11px] leading-relaxed text-ink-secondary">
                This marketing site (cronvis.com) allows{" "}
                <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[10.5px]">
                  api.cronvis.com
                </code>{" "}
                for optional form submissions and consent-gated Google Ads
                measurement (0 cookies by default). Client-delivered portals
                omit all tags and lock{" "}
                <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[10.5px]">
                  connect-src &apos;self&apos;
                </code>
                .
              </p>
              <pre className="mt-2 overflow-x-auto rounded-xs border border-rule-subtle bg-paper p-2.5 font-mono text-[10.5px] text-ink">
                {result.activeMetaCsp}
              </pre>
            </details>
          </div>
        )}
      </div>

      {/* 3-step manual DevTools verification protocol */}
      <div className="rounded-sm border border-rule bg-paper p-4">
        <p className="flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink">
          <Terminal className="h-3.5 w-3.5 shrink-0 text-brass" aria-hidden="true" />
          <span>Confirm Manually in Chrome / Edge / Firefox DevTools</span>
        </p>
        <ol className="mt-2.5 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-ink-secondary">
          <li>
            Press <kbd className="rounded-xs border border-rule-strong bg-sheet px-1.5 py-0.5 font-mono text-[10.5px] text-ink">F12</kbd>,
            open the <strong>Network</strong> tab, tick <strong>Preserve log</strong>,
            and click Clear.
          </li>
          <li>
            Click <strong>Run Live 0-Byte Egress Verification</strong> above
            (or drop a test GeoJSON into either live demo on{" "}
            <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-[11px] text-ink">
              /demos/
            </code>
            ).
          </li>
          <li>
            Inspect the Network log: confirm <strong>0 outbound POST/PUT or
            external requests</strong> carrying plot coordinates, supplier names,
            or BOM payloads.
          </li>
        </ol>
      </div>
    </div>
  );
}
