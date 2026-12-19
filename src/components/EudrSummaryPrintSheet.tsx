"use client";

import { useSyncExternalStore } from "react";
import type { ChildDdsFile, TypeMode } from "@/lib/eudr/types";

export interface EudrSummaryPrintSheetProps {
  brandName: string;
  domainLabel: string;
  fileName: string;
  typeMode: TypeMode;
  totalPlots: number;
  passingCount: number;
  fixableCount: number;
  blockedCount: number;
  exportableBytes: number;
  rawBytes: number;
  hasMixedLowRisk: boolean;
  riskCounts: { HIGH: number; STANDARD: number; LOW: number; UNKNOWN: number };
  childFiles: ChildDdsFile[];
  problemRows: {
    id: string;
    producer: string;
    country: string;
    status: string;
    topIssue: string;
  }[];
}

const API_LIMIT_BYTES = 18 * 1024 * 1024;
const UI_LIMIT_BYTES = 25 * 1024 * 1024;
const MAX_PROBLEM_ROWS = 20;
const MONTHS_SHORT = [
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

const emptySubscribe = () => () => {};
let memoizedSnapshot: string | null = null;

function getClientSnapshot(): string {
  if (memoizedSnapshot === null) {
    const now = new Date();
    const dd = String(now.getUTCDate()).padStart(2, "0");
    const mon = MONTHS_SHORT[now.getUTCMonth()];
    const yyyy = now.getUTCFullYear();
    const hh = String(now.getUTCHours()).padStart(2, "0");
    const mm = String(now.getUTCMinutes()).padStart(2, "0");
    const isoCompact = `${yyyy}${String(now.getUTCMonth() + 1).padStart(2, "0")}${dd}`;
    memoizedSnapshot = `${dd} ${mon} ${yyyy}, ${hh}:${mm} UTC|${isoCompact}`;
  }
  return memoizedSnapshot;
}

const getServerSnapshot = () => "Client-side local snapshot|LOCAL";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes.toLocaleString("en-IE")} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;
}

export function EudrSummaryPrintSheet({
  brandName,
  domainLabel,
  fileName,
  typeMode,
  totalPlots,
  passingCount,
  fixableCount,
  blockedCount,
  exportableBytes,
  rawBytes,
  hasMixedLowRisk,
  riskCounts,
  childFiles,
  problemRows,
}: EudrSummaryPrintSheetProps) {
  const snapshotRaw = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot,
  );
  const [snapshotTime, docDateToken] = snapshotRaw.split("|");

  const uploadModeLabel =
    typeMode === "type1" ? "Type I (Single)" : "Type II (Multi-Producer)";
  const apiPct =
    exportableBytes === 0
      ? 0
      : Math.round((exportableBytes / API_LIMIT_BYTES) * 100);
  const estimatedBase64Bytes = Math.ceil(exportableBytes / 3) * 4;
  const rawBarPct = Math.min(100, (exportableBytes / UI_LIMIT_BYTES) * 100);
  const b64TotalPct = Math.min(
    100,
    (estimatedBase64Bytes / UI_LIMIT_BYTES) * 100,
  );
  const b64ExtraPct = Math.max(0, b64TotalPct - rawBarPct);
  const overUi = exportableBytes > UI_LIMIT_BYTES;
  const overApi = exportableBytes > API_LIMIT_BYTES;
  const visibleProblems = problemRows.slice(0, MAX_PROBLEM_ROWS);
  const remainingProblems = Math.max(0, problemRows.length - MAX_PROBLEM_ROWS);

  return (
    <section
      aria-label="EUDR Technical Pre-Flight Print Summary"
      className="relative hidden space-y-4 overflow-hidden rounded-none text-xs text-ink print:block print-sheet"
    >
      {/* Diagonal Repeating Print Watermark (blocks unwatermarked Ctrl+P client handouts) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-around gap-14 overflow-hidden py-10 select-none"
      >
        {[0, 1, 2, 3].map((row) => (
          <div
            key={row}
            className="flex w-[140%] items-center justify-around gap-10"
          >
            {[0, 1].map((col) => (
              <div
                key={`${row}-${col}`}
                className="flex -rotate-24 flex-col items-center justify-center whitespace-nowrap border border-ink/[0.12] px-5 py-2 text-ink/[0.11]"
              >
                <span className="font-mono text-2xl font-bold uppercase tracking-[0.22em]">
                  DEMO PREVIEW · NOT FOR FILING
                </span>
                <span className="mt-0.5 font-mono text-xs font-semibold uppercase tracking-[0.18em]">
                  CRONVIS PREVIEW · NOT A COMPLIANCE VERDICT
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Top Classification Banner */}
      <div className="relative z-20 rounded-none border-2 border-ink bg-white px-3 py-1.5 text-center font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-ink">
        DEMO PREVIEW · NOT FOR FILING · TECHNICAL PRE-FLIGHT SUMMARY: NOT A
        COMPLIANCE VERDICT OR LEGAL SIGN-OFF
      </div>

      {/* Formal 2px Top-Rule Document Control Header */}
      <div className="dossier-block grid grid-cols-12 gap-4 rounded-none border-t-2 border-b border-ink py-3 break-inside-avoid">
        <div className="col-span-6 space-y-1">
          <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
            Reg. (EU) 2023/1115 · Art. 9(1)(d) · Geolocation Pre-Flight
          </p>
          <h2 className="font-display text-xl font-semibold leading-tight text-ink">
            {brandName}
          </h2>
          <p className="font-mono text-[10.5px] text-ink-secondary">
            {domainLabel}
          </p>
          <p className="pt-1 font-mono text-[9.5px] text-ink-muted">
            Client-side RAM processing · 0 B uploaded to external servers
          </p>
        </div>

        <div className="col-span-6">
          <dl className="grid grid-cols-2 border border-ink font-mono text-[9.5px]">
            <div className="border-r border-b border-rule-strong px-2 py-1">
              <dt className="uppercase text-ink-muted">Document ID</dt>
              <dd className="font-semibold text-ink">
                EUDR-PF-{docDateToken}
              </dd>
            </div>
            <div className="border-b border-rule-strong px-2 py-1">
              <dt className="uppercase text-ink-muted">Snapshot</dt>
              <dd className="font-semibold tabular-nums text-ink">
                {snapshotTime}
              </dd>
            </div>
            <div className="border-r border-b border-rule-strong px-2 py-1">
              <dt className="uppercase text-ink-muted">Source File</dt>
              <dd className="truncate font-semibold text-ink">
                {fileName || "-"}
              </dd>
            </div>
            <div className="border-b border-rule-strong px-2 py-1">
              <dt className="uppercase text-ink-muted">Upload Mode</dt>
              <dd className="font-semibold text-ink">{uploadModeLabel}</dd>
            </div>
            <div className="border-r border-rule-strong px-2 py-1">
              <dt className="uppercase text-ink-muted">CRS</dt>
              <dd className="font-semibold text-ink">WGS 84 / EPSG:4326</dd>
            </div>
            <div className="px-2 py-1">
              <dt className="uppercase text-ink-muted">Status</dt>
              <dd className="font-semibold text-ink">TECHNICAL DRAFT</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* KPI 4-Column Hairline Ledger */}
      <div className="dossier-block grid grid-cols-4 divide-x divide-rule-strong rounded-none border border-ink break-inside-avoid">
        <div className="bg-white px-3 py-2">
          <p className="font-mono text-[9.5px] uppercase tracking-wider text-ink-muted">
            01 · Total Plots
          </p>
          <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-ink">
            {totalPlots.toLocaleString("en-IE")}
          </p>
        </div>
        <div className="bg-status-pass-bg/35 px-3 py-2">
          <p className="font-mono text-[9.5px] uppercase tracking-wider text-status-pass">
            02 · Passing
          </p>
          <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-status-pass">
            {passingCount.toLocaleString("en-IE")}
          </p>
        </div>
        <div className="bg-status-fix-bg/35 px-3 py-2">
          <p className="font-mono text-[9.5px] uppercase tracking-wider text-status-fix">
            03 · Fixable
          </p>
          <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-status-fix">
            {fixableCount.toLocaleString("en-IE")}
          </p>
        </div>
        <div className="bg-status-block-bg/35 px-3 py-2">
          <p className="font-mono text-[9.5px] uppercase tracking-wider text-status-block">
            04 · Blocked
          </p>
          <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-status-block">
            {blockedCount.toLocaleString("en-IE")}
          </p>
        </div>
      </div>

      {/* Reg. 2025/1093 Risk-Tier Counts & Stacked Payload Bar */}
      <div className="dossier-block grid grid-cols-2 gap-3 break-inside-avoid">
        <div className="rounded-none border border-ink p-3">
          <h3 className="border-b border-rule pb-1 font-mono text-[9.5px] font-bold uppercase tracking-[0.06em] text-ink">
            Reg. (EU) 2025/1093 Country Risk Tiers
          </h3>
          <dl className="mt-2 grid grid-cols-2 gap-x-5 gap-y-1.5 font-mono text-[10.5px]">
            <div className="flex justify-between border-b border-rule-subtle pb-0.5">
              <dt className="text-status-block">High (9% ops/qty)</dt>
              <dd className="font-semibold tabular-nums text-ink">
                {riskCounts.HIGH.toLocaleString("en-IE")}
              </dd>
            </div>
            <div className="flex justify-between border-b border-rule-subtle pb-0.5">
              <dt className="text-status-fix">Standard (3%)</dt>
              <dd className="font-semibold tabular-nums text-ink">
                {riskCounts.STANDARD.toLocaleString("en-IE")}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-status-pass">Low (1%)</dt>
              <dd className="font-semibold tabular-nums text-ink">
                {riskCounts.LOW.toLocaleString("en-IE")}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-muted">Unmapped</dt>
              <dd className="font-semibold tabular-nums text-ink">
                {riskCounts.UNKNOWN.toLocaleString("en-IE")}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-none border border-ink p-3">
          <h3 className="border-b border-rule pb-1 font-mono text-[9.5px] font-bold uppercase tracking-[0.06em] text-ink">
            Payload Size vs. TRACES Limits
          </h3>
          <dl className="mt-2 space-y-1 font-mono text-[10px]">
            <div className="flex justify-between gap-2">
              <dt className="text-ink-secondary">Exportable (passing)</dt>
              <dd className="font-semibold tabular-nums text-ink">
                {formatBytes(exportableBytes)} (
                {apiPct.toLocaleString("en-IE")}% of 18 MiB API)
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-ink-secondary">Est. SOAP Base64</dt>
              <dd className="tabular-nums text-ink">
                {formatBytes(estimatedBase64Bytes)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-ink-secondary">Raw input size</dt>
              <dd className="tabular-nums text-ink">{formatBytes(rawBytes)}</dd>
            </div>
          </dl>

          {/* Horizontal Raw + Base64 bar scaled to 25 MiB */}
          <div className="mt-2 space-y-0.5">
            <div className="relative flex h-2.5 w-full overflow-hidden rounded-none border border-ink bg-recessed">
              <div
                className={overUi ? "bg-status-block" : "bg-status-pass"}
                style={{ width: `${rawBarPct}%` }}
              />
              <div
                className="bg-brass-light"
                style={{ width: `${b64ExtraPct}%` }}
              />
              {/* 18 MiB API-safe marker (18/25 = 72%) */}
              <span
                aria-hidden="true"
                className="absolute top-0 bottom-0 w-px bg-ink"
                style={{ left: "72%" }}
              />
            </div>
            <p className="font-mono text-[8.5px] text-ink-muted">
              18 MiB (≈24 MiB Base64 / 25 MiB limit) · Solid: raw · Gold: +33%
              Base64
            </p>
          </div>

          {(overUi || overApi) && (
            <p className="mt-1 font-mono text-[9.5px] font-semibold text-status-block">
              {overUi
                ? "Exceeds 25 MiB TRACES limit; split into child DDS files before upload."
                : "Exceeds 18 MiB raw API-safe ceiling; split for SOAP Base64 upload."}
            </p>
          )}
        </div>
      </div>

      {/* Art. 13 Mixed-Risk Notice (matches hasMixedLowRisk incl. UNKNOWN) */}
      {hasMixedLowRisk && (
        <div className="dossier-block rounded-none border-l-4 border border-status-fix-border border-l-status-fix bg-status-fix-bg/50 px-3 py-2 text-[10.5px] leading-snug text-ink break-inside-avoid">
          <strong>Art. 13 Mixed-Risk Notice:</strong> This batch mixes Low-risk
          plots with Standard-, High-risk, or unmapped (check Reg. (EU)
          2025/1093 Annex) plots. Under Art. 13(1), verify any unmapped country
          against the 2025/1093 Annex before using simplified due diligence;
          split or apply full Art. 10/11 risk assessment when Standard- or
          High-risk inputs are blended.
        </div>
      )}

      {/* Child DDS File Table */}
      <div className="space-y-1">
        <h3 className="font-mono text-[9.5px] font-bold uppercase tracking-[0.06em] text-ink">
          Child DDS Split Output ({childFiles.length.toLocaleString("en-IE")}{" "}
          {childFiles.length === 1 ? "file" : "files"})
        </h3>
        <table className="w-full border-collapse rounded-none border border-ink text-left text-[10px]">
          <thead>
            <tr className="bg-recessed font-mono text-[9px] uppercase tracking-wider text-ink">
              <th className="border border-ink px-2 py-1 font-semibold">
                Filename
              </th>
              <th className="border border-ink px-2 py-1 text-right font-semibold">
                Features
              </th>
              <th className="border border-ink px-2 py-1 text-right font-semibold">
                Raw Size
              </th>
              <th className="border border-ink px-2 py-1 text-right font-semibold">
                Est. Base64
              </th>
            </tr>
          </thead>
          <tbody className="font-mono">
            {childFiles.length === 0 ? (
              <tr className="break-inside-avoid">
                <td
                  colSpan={4}
                  className="border border-rule-strong px-2 py-1.5 text-ink-muted"
                >
                  No passing plots available for child DDS export.
                </td>
              </tr>
            ) : (
              childFiles.map((file) => (
                <tr key={file.filename} className="break-inside-avoid">
                  <td className="border border-rule-strong px-2 py-1 text-ink">
                    {file.filename}
                  </td>
                  <td className="border border-rule-strong px-2 py-1 text-right tabular-nums text-ink">
                    {file.featureCount.toLocaleString("en-IE")}
                  </td>
                  <td className="border border-rule-strong px-2 py-1 text-right tabular-nums text-ink">
                    {formatBytes(file.bytes)}
                  </td>
                  <td className="border border-rule-strong px-2 py-1 text-right tabular-nums text-ink-secondary">
                    {formatBytes(file.base64Bytes)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Flagged Plots Table (Capped at 20 Rows) */}
      <div className="space-y-1">
        <h3 className="font-mono text-[9.5px] font-bold uppercase tracking-[0.06em] text-ink">
          Flagged Plots ({problemRows.length.toLocaleString("en-IE")} total
          {remainingProblems > 0 ? `, showing first ${MAX_PROBLEM_ROWS}` : ""})
        </h3>
        <table className="w-full border-collapse rounded-none border border-ink text-left text-[10px]">
          <thead>
            <tr className="bg-recessed font-mono text-[9px] uppercase tracking-wider text-ink">
              <th className="border border-ink px-2 py-1 font-semibold">
                Plot ID
              </th>
              <th className="border border-ink px-2 py-1 font-semibold">
                Producer
              </th>
              <th className="border border-ink px-2 py-1 font-semibold">ISO</th>
              <th className="border border-ink px-2 py-1 font-semibold">
                Status
              </th>
              <th className="border border-ink px-2 py-1 font-semibold">
                Top Issue
              </th>
            </tr>
          </thead>
          <tbody>
            {visibleProblems.length === 0 ? (
              <tr className="break-inside-avoid">
                <td
                  colSpan={5}
                  className="border border-rule-strong px-2 py-1.5 text-ink-muted"
                >
                  No blocked or fixable plots in this batch.
                </td>
              </tr>
            ) : (
              visibleProblems.map((row) => (
                <tr key={row.id} className="break-inside-avoid align-top">
                  <td className="border border-rule-strong px-2 py-1 font-mono font-semibold text-ink">
                    {row.id}
                  </td>
                  <td className="border border-rule-strong px-2 py-1 text-ink">
                    {row.producer || "-"}
                  </td>
                  <td className="border border-rule-strong px-2 py-1 font-mono text-ink">
                    {row.country || "-"}
                  </td>
                  <td className="border border-rule-strong px-2 py-1 font-mono uppercase text-ink">
                    {row.status}
                  </td>
                  <td className="border border-rule-strong px-2 py-1 text-ink-secondary">
                    {row.topIssue}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        {remainingProblems > 0 && (
          <p className="font-mono text-[9.5px] font-semibold text-ink-secondary">
            +{remainingProblems.toLocaleString("en-IE")} more in exported
            Rejection CSV
          </p>
        )}
      </div>

      {/* Internal Reviewer Sign-Off Drafting Block */}
      <div className="dossier-block rounded-none border border-ink break-inside-avoid">
        <div className="border-b border-ink bg-recessed px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.08em] text-ink">
          Internal Reviewer Sign-Off &amp; Filing Record (Not an Official DDS)
        </div>
        <div className="grid grid-cols-2 font-mono text-[9.5px]">
          <div className="border-r border-b border-rule-strong px-2.5 py-2">
            <p className="uppercase text-ink-muted">Reviewed by (name &amp; role)</p>
            <div className="mt-4 border-b border-dashed border-rule-strong" />
          </div>
          <div className="border-b border-rule-strong px-2.5 py-2">
            <p className="uppercase text-ink-muted">EORI / Client Ref</p>
            <div className="mt-4 border-b border-dashed border-rule-strong" />
          </div>
          <div className="border-r border-rule-strong px-2.5 py-2">
            <p className="uppercase text-ink-muted">TRACES DDS Ref (C716)</p>
            <div className="mt-4 border-b border-dashed border-rule-strong" />
          </div>
          <div className="px-2.5 py-2">
            <p className="uppercase text-ink-muted">Date (DD Mon YYYY)</p>
            <div className="mt-4 border-b border-dashed border-rule-strong" />
          </div>
        </div>
      </div>

      {/* Footer Note */}
      <p className="border-t border-rule-strong pt-2 text-[9.5px] leading-snug text-ink-muted">
        Generated locally in the browser (zero server upload). Technical format
        pre-flight summary only. Your firm retains sole legal responsibility
        for TRACES NT Due Diligence Statements, deforestation-free checks, and
        Reg. (EU) 2023/1115 Art. 2(40) legality verification.
      </p>
    </section>
  );
}
