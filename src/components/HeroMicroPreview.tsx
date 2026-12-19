"use client";

import { type KeyboardEvent, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  CheckCircle2,
  FileCheck2,
  Lock,
} from "lucide-react";
import {
  BRAND_COLOR_SWATCHES,
  DEFAULT_WHITE_LABEL,
  deriveBrandDomain,
  getBrandInitials,
  getContrastText,
  sanitizeBrandName,
  sanitizeHexColor,
} from "@/config/whitelabel";

type PreviewTab = "eudr" | "ppwr" | "network";
type PlotId = "plot04" | "plot05" | "plot08";
type PpwrTrack = "oem" | "own-brand";

const MODULE_TABS: readonly { id: PreviewTab; label: string }[] = [
  { id: "eudr", label: "EUDR" },
  { id: "ppwr", label: "PPWR" },
  { id: "network", label: "Privacy & IP" },
];

function buildDemoHref(
  basePath: string,
  customBrand: string,
  customColor: string,
): string {
  const params = new URLSearchParams();
  const cleanedBrand = sanitizeBrandName(customBrand);
  if (cleanedBrand.length > 0) {
    params.set("brand", cleanedBrand);
  }
  const cleanHex = sanitizeHexColor(customColor);
  if (cleanHex && cleanHex !== DEFAULT_WHITE_LABEL.headerBg) {
    params.set("color", cleanHex.slice(1));
  }
  const qs = params.toString();
  return `${basePath}${qs ? `?${qs}` : ""}`;
}

function PlotSvg({ plotId, safeFixes }: { plotId: PlotId; safeFixes: boolean }) {
  if (plotId === "plot04") {
    return (
      <svg
        viewBox="0 0 120 92"
        className="h-[84px] w-full max-w-[112px]"
        role="img"
        aria-label={
          safeFixes
            ? "PLOT-04 closed counter-clockwise polygon with 4 deduplicated vertices"
            : "PLOT-04 unclosed polygon ring with dashed red closing gap"
        }
      >
        <rect x="0" y="0" width="120" height="92" rx="3" fill="#F5F3EC" />
        {safeFixes ? (
          <>
            <polygon
              points="24,20 28,68 92,70 96,18"
              fill="#145339"
              fillOpacity="0.14"
              stroke="#145339"
              strokeWidth="2.25"
              strokeLinejoin="round"
            />
            <circle cx="24" cy="20" r="2.8" fill="#145339" />
            <circle cx="28" cy="68" r="2.8" fill="#145339" />
            <circle cx="92" cy="70" r="2.8" fill="#145339" />
            <circle cx="96" cy="18" r="2.8" fill="#145339" />
            <text
              x="60"
              y="48"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="700"
              fontFamily="var(--font-mono), ui-monospace, monospace"
              fill="#145339"
            >
              CCW
            </text>
          </>
        ) : (
          <>
            <polygon
              points="24,20 96,18 92,70 28,68"
              stroke="none"
              fill="#7C4806"
              fillOpacity="0.12"
            />
            <polyline
              points="24,20 96,18 92,70 28,68"
              fill="none"
              stroke="#7C4806"
              strokeWidth="2.25"
              strokeLinejoin="round"
            />
            <line
              x1="28"
              y1="68"
              x2="24"
              y2="20"
              stroke="#991B2B"
              strokeDasharray="4 3"
              strokeWidth="2"
            />
            <circle cx="24" cy="20" r="2.8" fill="#7C4806" />
            <circle cx="96" cy="18" r="2.8" fill="#7C4806" />
            <circle cx="92" cy="70" r="2.8" fill="#7C4806" />
            <circle cx="28" cy="68" r="2.8" fill="#7C4806" />
          </>
        )}
      </svg>
    );
  }

  if (plotId === "plot05") {
    return (
      <svg
        viewBox="0 0 120 92"
        className="h-[84px] w-full max-w-[112px]"
        role="img"
        aria-label="PLOT-05 blocked self-intersecting bowtie polygon with crossing marker"
      >
        <rect x="0" y="0" width="120" height="92" rx="3" fill="#F5F3EC" />
        <polygon
          points="20,18 100,74 100,18 20,74"
          fill="#991B2B"
          fillOpacity="0.14"
          stroke="#991B2B"
          strokeWidth="2.25"
          strokeLinejoin="round"
        />
        <line x1="54" y1="40" x2="66" y2="52" stroke="#991B2B" strokeWidth="2.5" />
        <line x1="66" y1="40" x2="54" y2="52" stroke="#991B2B" strokeWidth="2.5" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 120 92"
      className="h-[84px] w-full max-w-[112px]"
      role="img"
      aria-label="PLOT-08 blocked 4-decimal GPS pin with dashed uncertainty circle"
    >
      <rect x="0" y="0" width="120" height="92" rx="3" fill="#F5F3EC" />
      <circle
        cx="60"
        cy="39"
        r="22"
        fill="#991B2B"
        fillOpacity="0.10"
        stroke="#991B2B"
        strokeWidth="1.75"
        strokeDasharray="4 3"
      />
      <circle cx="60" cy="39" r="4" fill="#991B2B" />
      <text
        x="60"
        y="79"
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="700"
        fontFamily="var(--font-mono), ui-monospace, monospace"
        fill="#991B2B"
      >
        4/6 dec
      </text>
    </svg>
  );
}

export function HeroMicroPreview() {
  const [customColor, setCustomColor] = useState<string>("");
  const [customBrand, setCustomBrand] = useState<string>("");
  const [tab, setTab] = useState<PreviewTab>("eudr");
  const [safeFixes, setSafeFixes] = useState<boolean>(true);
  const [selectedPlot, setSelectedPlot] = useState<PlotId>("plot04");
  const [ppwrTrack, setPpwrTrack] = useState<PpwrTrack>("oem");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const cleanedBrand = sanitizeBrandName(customBrand);
  const displayBrand = cleanedBrand || DEFAULT_WHITE_LABEL.brandName;
  const displayDomain = deriveBrandDomain(
    cleanedBrand,
    DEFAULT_WHITE_LABEL.domainLabel,
  );
  const initials = getBrandInitials(displayBrand);
  const effectiveHeaderBg = customColor || DEFAULT_WHITE_LABEL.headerBg;
  const headerText = getContrastText(effectiveHeaderBg);
  const isLightHeader = headerText === "#171614";
  const headerSubColor = isLightHeader
    ? "rgba(23, 22, 20, 0.84)"
    : "rgba(255, 255, 255, 0.84)";
  const initialsBg = customColor
    ? isLightHeader
      ? "rgba(23, 22, 20, 0.14)"
      : "rgba(255, 255, 255, 0.16)"
    : DEFAULT_WHITE_LABEL.accentBg;
  const initialsText = customColor
    ? headerText
    : getContrastText(DEFAULT_WHITE_LABEL.accentBg);
  const initialsBorder = customColor
    ? isLightHeader
      ? "1px solid rgba(23, 22, 20, 0.28)"
      : "1px solid rgba(255, 255, 255, 0.30)"
    : "1px solid rgba(255, 255, 255, 0.16)";
  const tabPath = tab === "ppwr" ? "/ppwr" : tab === "network" ? "/privacy" : "/eudr";

  function handleTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") {
      nextIdx = (idx + 1) % MODULE_TABS.length;
    } else if (e.key === "ArrowLeft") {
      nextIdx = (idx - 1 + MODULE_TABS.length) % MODULE_TABS.length;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = MODULE_TABS.length - 1;
    }
    if (nextIdx !== null) {
      e.preventDefault();
      setTab(MODULE_TABS[nextIdx].id);
      tabRefs.current[nextIdx]?.focus();
    }
  }

  const footerCta =
    tab === "eudr"
      ? {
          label: "Open full EUDR demo",
          href: buildDemoHref("/demos/eudr-preflight/", customBrand, customColor),
        }
      : tab === "ppwr"
        ? {
            label: "Open full PPWR demo",
            href: buildDemoHref("/demos/ppwr-pack/", customBrand, customColor),
          }
        : {
            label: "Estimate your portal",
            href: cleanedBrand
              ? `/scope/?firm=${encodeURIComponent(cleanedBrand)}`
              : "/scope/",
          };

  const plotRows: readonly {
    id: PlotId;
    title: string;
    meta: string;
    badge: string;
    tone: "emerald" | "amber" | "rose";
  }[] = [
    {
      id: "plot04",
      title: "PLOT-04 · Cerrado Soy Ltda",
      meta: "BR · Std · 8.2 ha Poly",
      badge: safeFixes ? "Safe-fixed · 1 warn" : "Fixable · open ring",
      tone: safeFixes ? "emerald" : "amber",
    },
    {
      id: "plot05",
      title: "PLOT-05 · Sumatra Palm Collective",
      meta: "ID · Std · 5.5 ha Poly",
      badge: "BLOCKED · Bowtie",
      tone: "rose",
    },
    {
      id: "plot08",
      title: "PLOT-08 · Java Robusta Group",
      meta: "ID · Std · 1.8 ha Point",
      badge: "BLOCKED · 4-dec GPS",
      tone: "rose",
    },
  ];

  return (
    <div className="min-w-0">
      {/* External White-Label Try-On Bar */}
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="Preview portal header color"
          className="flex flex-wrap items-center gap-2"
        >
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
            Preview skin:
          </span>
          <div className="inline-flex items-center gap-1.5">
            {BRAND_COLOR_SWATCHES.map((swatch) => {
              const active = effectiveHeaderBg === swatch.hex;
              return (
                <button
                  key={swatch.id}
                  type="button"
                  title={`${swatch.label} (${swatch.hex})`}
                  aria-label={`Header color: ${swatch.label}`}
                  aria-pressed={active}
                  onClick={() =>
                    setCustomColor(
                      swatch.hex === DEFAULT_WHITE_LABEL.headerBg ? "" : swatch.hex,
                    )
                  }
                  className={`h-6 w-6 cursor-pointer rounded-sm border transition-shadow motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 ${
                    active
                      ? "border-ink ring-2 ring-ink ring-offset-1 ring-offset-paper"
                      : "border-rule-strong/60 hover:border-ink"
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                />
              );
            })}
          </div>
        </div>

        <input
          type="text"
          maxLength={32}
          value={customBrand}
          onChange={(e) => setCustomBrand(e.target.value)}
          placeholder="Type your firm…"
          aria-label="Preview your firm name in portal"
          className="w-full rounded-sm border border-rule bg-sheet px-2.5 py-1 text-xs text-ink placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:w-44 sm:flex-none"
        />
      </div>

      {/* Framed Portal Window */}
      <div className="overflow-hidden rounded-md border border-rule-strong/40 bg-sheet shadow-md shadow-ink/5">
        {/* Row 1: Browser Chrome */}
        <div className="flex items-center gap-2 border-b border-rule bg-recessed px-3 py-2">
          <div className="hidden shrink-0 items-center gap-1.5 sm:flex" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-rule-strong/45" />
            <span className="h-2.5 w-2.5 rounded-full bg-rule-strong/45" />
            <span className="h-2.5 w-2.5 rounded-full bg-rule-strong/45" />
          </div>
          <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-sm border border-rule bg-sheet px-2.5 py-1 font-mono text-[11px] text-ink-secondary">
            <Lock className="h-3 w-3 shrink-0 text-status-pass" aria-hidden="true" />
            <span className="truncate">
              https://{displayDomain}
              {tabPath}
            </span>
          </div>
          <span className="hidden shrink-0 rounded-sm border border-rule bg-sheet px-2 py-0.5 font-mono text-[10px] font-semibold text-ink-muted sm:inline-flex">
            PRE-FLIGHT · NOT A VERDICT
          </span>
        </div>

        {/* Row 2: Branded Portal Header */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 transition-colors motion-reduce:transition-none"
          style={{ backgroundColor: effectiveHeaderBg, color: headerText }}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-sm font-mono text-[11px] font-bold"
              style={{
                backgroundColor: initialsBg,
                color: initialsText,
                border: initialsBorder,
              }}
            >
              {initials}
            </span>
            <div className="min-w-0">
              <p
                className="truncate text-xs font-semibold leading-tight"
                style={{ color: headerText }}
              >
                {displayBrand}
              </p>
              <p
                className="truncate font-mono text-[10px] leading-tight"
                style={{ color: headerSubColor }}
              >
                Self-Hosted Client Portal
              </p>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Portal preview module"
            className={`inline-flex shrink-0 rounded-sm p-0.5 text-[11px] ${
              isLightHeader ? "bg-black/10" : "bg-black/25"
            }`}
          >
            {MODULE_TABS.map((item, idx) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`hero-tab-${item.id}`}
                  aria-selected={active}
                  aria-controls={`hero-panel-${item.id}`}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setTab(item.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`rounded-sm px-2 py-1 font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                    isLightHeader ? "focus-visible:ring-ink" : "focus-visible:ring-white"
                  } ${
                    active
                      ? "bg-sheet font-semibold text-ink shadow-2xs"
                      : isLightHeader
                        ? "text-ink/85 hover:text-ink"
                        : "text-white/90 hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 3: Active Tab Panel */}
        <div
          role="tabpanel"
          id={`hero-panel-${tab}`}
          aria-labelledby={`hero-tab-${tab}`}
          tabIndex={0}
          className="flex flex-col justify-between gap-2.5 bg-sheet p-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent sm:min-h-[308px]"
        >
          {tab === "eudr" && (
            <>
              {/* KPI Strip + Safe Fixes Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] tabular-nums">
                  <span className="rounded-sm border border-status-pass-border bg-status-pass-bg px-1.5 py-0.5 font-semibold text-status-pass">
                    {safeFixes ? "4 Passing" : "2 Passing"}
                  </span>
                  <span className="rounded-sm border border-status-fix-border bg-status-fix-bg px-1.5 py-0.5 font-semibold text-status-fix">
                    {safeFixes ? "1 Confirm" : "3 Fixable"}
                  </span>
                  <span className="rounded-sm border border-status-block-border bg-status-block-bg px-1.5 py-0.5 font-semibold text-status-block">
                    4 Blocked
                  </span>
                  <span className="text-ink-muted">9 plots</span>
                </div>

                <div className="inline-flex shrink-0 rounded-sm border border-rule bg-paper p-0.5 text-[11px]">
                  <button
                    type="button"
                    aria-pressed={!safeFixes}
                    onClick={() => setSafeFixes(false)}
                    className={`rounded-sm px-2 py-0.5 font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      !safeFixes
                        ? "bg-ink text-sheet"
                        : "text-ink-secondary hover:text-ink"
                    }`}
                  >
                    Raw
                  </button>
                  <button
                    type="button"
                    aria-pressed={safeFixes}
                    onClick={() => setSafeFixes(true)}
                    className={`rounded-sm px-2 py-0.5 font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      safeFixes
                        ? "bg-status-pass text-sheet"
                        : "text-ink-secondary hover:text-ink"
                    }`}
                  >
                    Safe fixes
                  </button>
                </div>
              </div>

              {/* 3 Selectable Plot Rows */}
              <div className="space-y-1.5">
                {plotRows.map((row) => {
                  const selected = selectedPlot === row.id;
                  const badgeClass =
                    row.tone === "emerald"
                      ? "bg-status-pass-bg text-status-pass border-status-pass-border"
                      : row.tone === "amber"
                        ? "bg-status-fix-bg text-status-fix border-status-fix-border"
                        : "bg-status-block-bg text-status-block border-status-block-border";
                  return (
                    <button
                      key={row.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setSelectedPlot(row.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-sm border px-2.5 py-1.5 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                        selected
                          ? "border-ink bg-paper"
                          : "border-rule bg-sheet hover:bg-paper/70"
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-semibold text-ink">
                          {row.title}
                        </span>
                        <span className="block truncate font-mono text-[10px] text-ink-muted">
                          {row.meta}
                        </span>
                      </span>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-sm border px-2 py-0.5 font-mono text-[10px] font-semibold ${badgeClass}`}
                      >
                        {row.tone === "emerald" ? (
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        ) : row.tone === "amber" ? (
                          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <Ban className="h-3 w-3" aria-hidden="true" />
                        )}
                        <span>{row.badge}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Split Geometry & Mono Diff Inspector */}
              <div className="grid grid-cols-1 items-stretch gap-2.5 sm:grid-cols-[118px_minmax(0,1fr)]">
                <div className="flex items-center justify-center rounded-sm border border-rule bg-paper p-1.5">
                  <PlotSvg plotId={selectedPlot} safeFixes={safeFixes} />
                </div>

                <div className="min-w-0 overflow-x-auto rounded-sm border border-obsidian-rule bg-obsidian p-2.5 font-mono text-[11px] leading-relaxed text-obsidian-ink">
                  {selectedPlot === "plot04" && safeFixes && (
                    <div className="whitespace-nowrap">
                      <div>
                        <span className="text-obsidian-muted">ring: </span>
                        <span className="text-[#3EE0A5]">open → closed (CCW)</span>
                      </div>
                      <div>
                        <span className="text-obsidian-muted">dedupe: </span>
                        <span className="text-[#3EE0A5]">
                          1 trunc6 dup dropped (4 + close)
                        </span>
                      </div>
                      <div>
                        <span className="text-obsidian-muted">lon[0]: </span>
                        <span className="text-brass-light">
                          -46.6333081 (raw kept · &gt;6 dec warn)
                        </span>
                      </div>
                      <div>
                        <span className="text-obsidian-muted">status: </span>
                        <span className="text-[#3EE0A5]">
                          PASSING · format check only
                        </span>
                      </div>
                    </div>
                  )}

                  {selectedPlot === "plot04" && !safeFixes && (
                    <div className="whitespace-nowrap">
                      <div>
                        <span className="text-obsidian-muted">ring: </span>
                        <span className="text-brass-light">
                          UNCLOSED_RING (5 open pts)
                        </span>
                      </div>
                      <div>
                        <span className="text-obsidian-muted">dedupe: </span>
                        <span className="text-brass-light">DUPLICATE_VERTEX_6DEC</span>
                      </div>
                      <div>
                        <span className="text-obsidian-muted">order: </span>
                        <span className="text-brass-light">
                          CLOCKWISE_RING · &gt;6 dec warn
                        </span>
                      </div>
                      <div>
                        <span className="text-obsidian-muted">action: </span>
                        <span className="text-obsidian-ink">
                          Switch to Safe fixes to normalize
                        </span>
                      </div>
                    </div>
                  )}

                  {selectedPlot === "plot05" && (
                    <div className="whitespace-nowrap">
                      <div>
                        <span className="text-obsidian-muted">error: </span>
                        <span className="text-[#F87171]">
                          SELF_INTERSECTION (1 kink)
                        </span>
                      </div>
                      <div>
                        <span className="text-obsidian-muted">autofix: </span>
                        <span className="text-[#F87171]">
                          REFUSED: never reshapes polygon
                        </span>
                      </div>
                      <div>
                        <span className="text-obsidian-muted">note: </span>
                        <span className="text-brass-light">
                          AREA_MISMATCH (warn) · 5.5 ha
                        </span>
                      </div>
                      <div>
                        <span className="text-obsidian-muted">route: </span>
                        <span className="text-obsidian-ink">
                          → Rejection CSV + email draft
                        </span>
                      </div>
                    </div>
                  )}

                  {selectedPlot === "plot08" && (
                    <div className="whitespace-nowrap">
                      <div>
                        <span className="text-obsidian-muted">error: </span>
                        <span className="text-[#F87171]">
                          LOW_PRECISION_GPS (4/6 dec)
                        </span>
                      </div>
                      <div>
                        <span className="text-obsidian-muted">coord: </span>
                        <span className="text-[#F87171]">[110.3695, -7.7956]</span>
                      </div>
                      <div>
                        <span className="text-obsidian-muted">autofix: </span>
                        <span className="text-[#F87171]">
                          REFUSED: never zero-pads GPS
                        </span>
                      </div>
                      <div>
                        <span className="text-obsidian-muted">route: </span>
                        <span className="text-obsidian-ink">
                          → Rejection CSV + email draft
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <p className="text-[11px] leading-snug text-ink-muted">
                Batch also fixes vn→VN, &quot;3.5&quot;→3.5, 3D Z strip (108.037800
                kept); 1 swapped pin awaits manual confirm · Mixed Low/Std origins
                (verify Art. 13(1)).
              </p>
            </>
          )}

          {tab === "ppwr" && (
            <>
              <div className="space-y-2.5">
                {/* Role Track Toggle */}
                <div className="grid grid-cols-2 gap-1 rounded-sm border border-rule bg-paper p-1 text-[11px]">
                  <button
                    type="button"
                    aria-pressed={ppwrTrack === "oem"}
                    onClick={() => setPpwrTrack("oem")}
                    className={`rounded-sm px-2 py-1.5 text-center font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      ppwrTrack === "oem"
                        ? "bg-ink text-sheet"
                        : "text-ink-secondary hover:text-ink"
                    }`}
                  >
                    Track B · OEM (Art. 16)
                  </button>
                  <button
                    type="button"
                    aria-pressed={ppwrTrack === "own-brand"}
                    onClick={() => setPpwrTrack("own-brand")}
                    className={`rounded-sm px-2 py-1.5 text-center font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      ppwrTrack === "own-brand"
                        ? "bg-ink text-sheet"
                        : "text-ink-secondary hover:text-ink"
                    }`}
                  >
                    Track A · Own-Brand (Art. 15)
                  </button>
                </div>

                {/* Track Detail Card */}
                {ppwrTrack === "oem" ? (
                  <div className="space-y-2.5 rounded-sm border border-rule bg-paper p-3">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="inline-flex items-center gap-1.5 rounded-sm border border-accent/25 bg-accent-soft px-2 py-0.5 font-mono text-[10px] font-bold text-accent">
                        <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>SUPPLIER INPUT PACK: EU BUYER SIGNS DoC</span>
                      </span>
                    </div>
                    <p className="font-mono text-[11px] font-semibold text-ink">
                      OEM-JAR-50ML-FR · FR · 103.4 g · TF-SG-JAR-2026-04 (v1.0)
                    </p>
                    <dl className="divide-y divide-rule-subtle border-t border-rule text-xs">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 py-1.5">
                        <dt className="font-medium text-ink-muted">DoC signature</dt>
                        <dd className="text-right font-semibold text-accent">
                          Locked (Art. 16 OEM · buyer signs)
                        </dd>
                      </div>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 py-1.5">
                        <dt className="font-medium text-ink-muted">
                          Heavy metals (Art. 5(4))
                        </dt>
                        <dd className="text-right font-mono text-[11px] text-ink">
                          68.0 mg/kg (≤100 limit)
                        </dd>
                      </div>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 py-1.5">
                        <dt className="font-medium text-ink-muted">
                          PFAS / Art. 12(9)
                        </dt>
                        <dd className="text-right text-[11px] text-ink-secondary">
                          N/A cosmetic (PFHxA 2024/2462) · Green Dot check (12 Feb
                          2027)
                        </dd>
                      </div>
                    </dl>
                  </div>
                ) : (
                  <div className="space-y-2.5 rounded-sm border border-rule bg-paper p-3">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="inline-flex items-center gap-1.5 rounded-sm border border-status-pass-border bg-status-pass-bg px-2 py-0.5 font-mono text-[10px] font-bold text-status-pass">
                        <FileCheck2
                          className="h-3 w-3 shrink-0"
                          aria-hidden="true"
                        />
                        <span>UNSIGNED ANNEX VIII DRAFT · 8-PT · 5 YR</span>
                      </span>
                    </div>
                    <p className="font-mono text-[11px] font-semibold text-ink">
                      SR-POUCH-250G-V2 · DE · 14.2 g · TF-SR-POUCH-2026-01 (v1.0)
                    </p>
                    <dl className="divide-y divide-rule-subtle border-t border-rule text-xs">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 py-1.5">
                        <dt className="font-medium text-ink-muted">
                          Heavy metals (Art. 5(4))
                        </dt>
                        <dd className="text-right font-mono text-[11px] text-ink">
                          12.4 mg/kg (≤100 limit)
                        </dd>
                      </div>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 py-1.5">
                        <dt className="font-medium text-ink-muted">
                          Food-contact PFAS (Art. 5(5))
                        </dt>
                        <dd className="text-right font-mono text-[11px] text-ink">
                          TF 8.2 mg/kg; dTOP &lt;10 ppb (caps: &lt;25/250 ppb, &lt;50 ppm)
                        </dd>
                      </div>
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 py-1.5">
                        <dt className="font-medium text-ink-muted">
                          Marking &amp; status
                        </dt>
                        <dd className="text-right text-[11px] text-ink-secondary">
                          No CE marking · Unsigned draft only (5 yr single-use)
                        </dd>
                      </div>
                    </dl>
                  </div>
                )}

                {/* EUDR Cross-Check Line */}
                <div className="flex items-start gap-2 rounded-sm border border-status-fix-border bg-status-fix-bg px-2.5 py-2 text-[11px] text-status-fix">
                  <AlertTriangle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-fix"
                    aria-hidden="true"
                  />
                  <span>
                    Empty CN 4415 / Ch. 48 (virgin) → EUDR scope flag (excl. 100%
                    recycled TARIC Y133)
                  </span>
                </div>
              </div>

              {/* Bottom Output Chips + Non-Verdict Badge */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] font-semibold text-ink-secondary">
                  <span className="rounded-sm border border-rule bg-sheet px-2 py-0.5">
                    JSON
                  </span>
                  <span className="rounded-sm border border-rule bg-sheet px-2 py-0.5">
                    42-col CSV
                  </span>
                  <span className="rounded-sm border border-rule bg-sheet px-2 py-0.5">
                    A4 Print Sheet
                  </span>
                </div>
                <span className="rounded-sm border border-rule bg-recessed px-2 py-0.5 font-mono text-[10px] font-semibold text-ink">
                  DRAFT INPUT PACK: NOT A COMPLIANCE VERDICT
                </span>
              </div>
            </>
          )}

          {tab === "network" && (
            <>
              <div className="space-y-2.5">
                {/* Plain-English Data Privacy & Ownership Summary */}
                <div className="overflow-hidden rounded-sm border border-obsidian-rule bg-obsidian text-xs text-obsidian-ink">
                  <div className="border-b border-obsidian-rule bg-obsidian-raised px-3 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-obsidian-muted">
                    Data Privacy &amp; Ownership Summary
                  </div>
                  <dl className="divide-y divide-obsidian-rule px-3 py-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 py-2">
                      <dt className="text-obsidian-ink">Portal pages</dt>
                      <dd className="text-right text-[11px] text-obsidian-muted">
                        Loaded from your own web address
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 py-2">
                      <dt className="text-obsidian-ink">
                        Supplier &amp; client files
                      </dt>
                      <dd className="text-right font-mono text-[11px] font-medium text-[#3EE0A5]">
                        Processed locally · 0 B uploaded
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 py-2">
                      <dt className="text-obsidian-ink">
                        Farm polygon previews
                      </dt>
                      <dd className="text-right text-[11px] text-[#3EE0A5]">
                        Drawn on-device · zero external maps
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 py-2">
                      <dt className="text-obsidian-ink">
                        Third-party data sharing
                      </dt>
                      <dd className="text-right text-[11px] text-obsidian-link">
                        Blocked by browser security policy
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 py-2">
                      <dt className="text-obsidian-ink">
                        Code &amp; firm branding
                      </dt>
                      <dd className="text-right text-[11px] font-medium text-brass-light">
                        100% owned by your firm
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Ownership Comparison Box */}
                <div className="rounded-sm border border-rule bg-paper p-3 text-xs leading-relaxed text-ink-secondary">
                  <strong className="font-semibold text-ink">
                    Your firm owns the complete portal, hosted on your EU web
                    host or Cloudflare Pages (€0–€5/mo, commercial OK).
                  </strong>{" "}
                  Renting white-label SaaS stays €199–€599/mo forever
                  (illustrative SaaS benchmark), while we transfer full ownership for{" "}
                  <span className="font-mono font-semibold text-ink">
                    {displayDomain}
                  </span>{" "}
                  upon staging approval.
                </div>
              </div>

              <div className="flex items-center justify-end">
                <Link
                  href="/legal/?tab=privacy"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-accent-hover hover:underline"
                >
                  <span>Privacy &amp; GDPR Overview</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </>
          )}
        </div>

        {/* Row 4: Persistent Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule bg-paper px-3.5 py-2.5 text-[11px]">
          <span className="inline-flex min-w-0 items-center gap-1.5 font-mono text-ink-muted">
            <Lock className="h-3 w-3 shrink-0 text-status-pass" aria-hidden="true" />
            <span className="truncate">
              0 B uploaded · 0 map tiles · Synthetic sample
            </span>
          </span>
          <Link
            href={footerCta.href}
            className="inline-flex shrink-0 items-center gap-1 font-semibold text-accent hover:text-accent-hover hover:underline"
          >
            <span>{footerCta.label}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
