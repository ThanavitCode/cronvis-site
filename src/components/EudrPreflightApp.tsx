"use client";

import {
  type KeyboardEvent,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  CheckCircle2,
  ClipboardPaste,
  Copy,
  Eye,
  FileUp,
  Lock,
  Play,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import {
  DEFAULT_WHITE_LABEL,
  deriveBrandDomain,
  getBrandInitials,
  getContrastText,
  parseLegacyPresetColor,
  sanitizeBrandName,
  sanitizeHexColor,
} from "@/config/whitelabel";
import {
  getServerWhiteLabelRaw,
  getStoredWhiteLabelRaw,
  parseStoredWhiteLabel,
  subscribeStoredWhiteLabel,
  writeStoredWhiteLabel,
} from "@/config/whitelabel-storage";
import { siteConfig } from "@/config/site";
import { WhiteLabelBar } from "@/components/WhiteLabelBar";
import { DemoLockedRegion, DemoWatermarkOverlay } from "@/components/DemoGating";
import { DemoTeardownDrawer } from "@/components/DemoTeardownDrawer";
import { SpecimenAndPreviewBar } from "@/components/SpecimenAndPreviewBar";
import { EudrSummaryPrintSheet } from "@/components/EudrSummaryPrintSheet";
import { RegulatorySourcesDrawer } from "@/components/RegulatorySourcesDrawer";
import { SAMPLE_EUDR_RAW_GEOJSON } from "@/lib/eudr/sample-data";
import {
  BLANK_EUDR_INTAKE_CSV,
  EUDR_COMPANION_HARVEST_CSV,
  SAMPLE_EUDR_CSV,
  SAMPLE_EUDR_KML,
} from "@/lib/eudr/sample-fixtures";
import { parseRawInput } from "@/lib/eudr/parser";
import { isRingClosed6Dec, validatePlots, validatePlotsAsync } from "@/lib/eudr/validator";
import {
  applySafeFixes,
  buildRejectionEmail,
  serializeFeatureCollection,
  splitIntoChildDds,
} from "@/lib/eudr/fixer";
import {
  getCountryRiskLabel,
  getCountryRiskTier,
  isOutsideCountryBbox,
} from "@/lib/eudr/risk-and-bbox";
import type {
  FixOptions,
  InputFormatOverride,
  PlotResult,
  RawCoord,
  TypeMode,
} from "@/lib/eudr/types";

const EudrGeometryInspector = dynamic(
  () =>
    import("@/components/EudrGeometryPreview").then(
      (m) => m.EudrGeometryInspector,
    ),
  {
    ssr: false,
    loading: () => (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-[360px] items-center justify-center rounded-sm border border-rule-strong/50 bg-sheet p-5 font-mono text-xs text-ink-muted"
      >
        Loading SVG geometry diff inspector...
      </div>
    ),
  },
);

interface EudrUrlParamsState {
  brand: string;
  color: string;
  cleanPreview: boolean;
  fixture: string;
}

const EMPTY_EUDR_URL_PARAMS: EudrUrlParamsState = {
  brand: "",
  color: "",
  cleanPreview: false,
  fixture: "",
};

const ERROR_FIXTURE_MAP: Record<
  string,
  { filename: string; label: string; geojson: string }
> = {
  "area-string-type": {
    filename: "fixture-area-string-type.geojson",
    label: "String Area type ('3.5' -> 3.5)",
    geojson: JSON.stringify(
      {
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: {
              ProducerName: "SUP-DEMO-01",
              ProducerCountry: "VN",
              ProductionPlace: "Dak Lak Lot 02",
              Area: "3.5",
            },
            geometry: { type: "Point", coordinates: [108.0378, 12.6667] },
          },
        ],
      },
      null,
      2,
    ),
  },
  "low-precision-4-decimals": {
    filename: "fixture-low-precision-4-decimals.geojson",
    label: "4-decimal low-precision GPS pin (blocked)",
    geojson: JSON.stringify(
      {
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: {
              ProducerName: "SUP-DEMO-02",
              ProducerCountry: "ID",
              ProductionPlace: "Village Pin 08",
              Area: 1.8,
            },
            geometry: { type: "Point", coordinates: [110.3695, -7.7956] },
          },
        ],
      },
      null,
      2,
    ),
  },
  "6-decimal-truncation-collapse": {
    filename: "fixture-6-decimal-truncation-collapse.geojson",
    label: "6-decimal truncation collapse duplicate vertices",
    geojson: JSON.stringify(
      {
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: {
              ProducerName: "SUP-DEMO-03",
              ProducerCountry: "BR",
              ProductionPlace: "Dense Track Lot 04",
              Area: 8.2,
            },
            geometry: {
              type: "Polygon",
              coordinates: [
                [
                  [-46.6333081, -15.794229],
                  [-46.6333084, -15.794229],
                  [-46.633308, -15.791529],
                  [-46.630738, -15.791529],
                  [-46.630738, -15.794229],
                  [-46.6333081, -15.794229],
                ],
              ],
            },
          },
        ],
      },
      null,
      2,
    ),
  },
  "point-over-4-hectares": {
    filename: "fixture-point-over-4-hectares.geojson",
    label: "Point over 4 hectares (polygon required)",
    geojson: JSON.stringify(
      {
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: {
              ProducerName: "SUP-DEMO-04",
              ProducerCountry: "MY",
              ProductionPlace: "Block 07",
              Area: 12.5,
            },
            geometry: { type: "Point", coordinates: [116.0735, 5.9804] },
          },
        ],
      },
      null,
      2,
    ),
  },
  "self-intersecting-polygon": {
    filename: "fixture-self-intersecting-polygon.geojson",
    label: "Self-intersecting bowtie polygon (blocked)",
    geojson: JSON.stringify(
      {
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: {
              ProducerName: "SUP-DEMO-05",
              ProducerCountry: "ID",
              ProductionPlace: "Blok Bowtie 05",
              Area: 5.5,
            },
            geometry: {
              type: "Polygon",
              coordinates: [
                [
                  [98.6722, 3.5952],
                  [98.6745, 3.5975],
                  [98.6745, 3.5952],
                  [98.6722, 3.5975],
                  [98.6722, 3.5952],
                ],
              ],
            },
          },
        ],
      },
      null,
      2,
    ),
  },
  "interior-hole-doughnut": {
    filename: "fixture-interior-hole-doughnut.geojson",
    label: "Interior hole / doughnut polygon (review)",
    geojson: JSON.stringify(
      {
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: {
              ProducerName: "SUP-DEMO-06",
              ProducerCountry: "GH",
              ProductionPlace: "Compartment 06",
              Area: 14.0,
            },
            geometry: {
              type: "Polygon",
              coordinates: [
                [
                  [-1.6244, 6.6885],
                  [-1.6208, 6.6885],
                  [-1.6208, 6.6921],
                  [-1.6244, 6.6921],
                  [-1.6244, 6.6885],
                ],
                [
                  [-1.6232, 6.6897],
                  [-1.6232, 6.6909],
                  [-1.622, 6.6909],
                  [-1.622, 6.6897],
                  [-1.6232, 6.6897],
                ],
              ],
            },
          },
        ],
      },
      null,
      2,
    ),
  },
  "unclosed-polygon-ring": {
    filename: "fixture-unclosed-polygon-ring.geojson",
    label: "Unclosed polygon linear ring (fixable)",
    geojson: JSON.stringify(
      {
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: {
              ProducerName: "SUP-DEMO-07",
              ProducerCountry: "BR",
              ProductionPlace: "Talhao Open Ring",
              Area: 8.2,
            },
            geometry: {
              type: "Polygon",
              coordinates: [
                [
                  [-46.633308, -15.794229],
                  [-46.633308, -15.791529],
                  [-46.630738, -15.791529],
                  [-46.630738, -15.794229],
                ],
              ],
            },
          },
        ],
      },
      null,
      2,
    ),
  },
  "swapped-lat-lon": {
    filename: "fixture-swapped-lat-lon.geojson",
    label: "Swapped [lat, lon] axis order (blocked)",
    geojson: JSON.stringify(
      {
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: {
              ProducerName: "SUP-DEMO-08",
              ProducerCountry: "TH",
              ProductionPlace: "Swapped Pin 09",
              Area: 2.0,
            },
            geometry: { type: "Point", coordinates: [13.7563, 100.5018] },
          },
        ],
      },
      null,
      2,
    ),
  },
  "payload-over-18-mib": {
    filename: "fixture-18mib-child-dds-batch.geojson",
    label: "18 MiB multi-part child-DDS split preview",
    geojson: SAMPLE_EUDR_RAW_GEOJSON,
  },
  "mixed-country-risk-batch": {
    filename: "fixture-mixed-country-risk.geojson",
    label: "Mixed Low / Standard risk tiers (Art. 13 alert)",
    geojson: JSON.stringify(
      {
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            properties: {
              ProducerName: "SUP-LOW-01",
              ProducerCountry: "TH",
              ProductionPlace: "Low-Risk Lot A",
              Area: 2.4,
            },
            geometry: { type: "Point", coordinates: [98.9853, 18.7883] },
          },
          {
            type: "Feature",
            properties: {
              ProducerName: "SUP-STD-01",
              ProducerCountry: "BR",
              ProductionPlace: "Standard-Risk Lot B",
              Area: 6.2,
            },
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
        ],
      },
      null,
      2,
    ),
  },
};

function PlotThumbSvg({ result }: { result: PlotResult }) {
  const { plot, status } = result;
  const allCoords: RawCoord[] = [
    ...plot.points,
    ...plot.polygons.flatMap((p) => p.flatMap((r) => r)),
  ];
  const colors =
    status === "passing"
      ? { stroke: "#145339", fill: "#E7F2EC" }
      : status === "fixable"
        ? { stroke: "#7C4806", fill: "#FBF1DF" }
        : { stroke: "#991B2B", fill: "#FCEBED" };

  if (allCoords.length === 0) {
    return (
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xs border border-rule bg-paper font-mono text-[10px] text-ink-muted">
        -
      </div>
    );
  }

  let minLat = allCoords[0].lat;
  let maxLat = allCoords[0].lat;
  let minLon = allCoords[0].lon;
  let maxLon = allCoords[0].lon;
  for (let i = 1; i < allCoords.length; i += 1) {
    const c = allCoords[i];
    if (c.lat < minLat) minLat = c.lat;
    if (c.lat > maxLat) maxLat = c.lat;
    if (c.lon < minLon) minLon = c.lon;
    if (c.lon > maxLon) maxLon = c.lon;
  }

  const innerW = 30;
  const innerH = 30;
  const pad = 7;
  const midLat = (minLat + maxLat) / 2;
  const cosLat = Math.max(0.2, Math.cos((midLat * Math.PI) / 180));
  const minX = minLon * cosLat;
  const spanX = maxLon * cosLat - minX;
  const spanY = maxLat - minLat;

  const mapPoint = (c: RawCoord) => {
    if (spanX === 0 && spanY === 0) return { x: 22, y: 22 };
    const scale = Math.min(
      spanX > 0 ? innerW / spanX : innerW,
      spanY > 0 ? innerH / spanY : innerH,
    );
    const offsetX = pad + (innerW - spanX * scale) / 2;
    const offsetYBottom = pad + (innerH - spanY * scale) / 2;
    return {
      x: offsetX + (c.lon * cosLat - minX) * scale,
      y: 44 - (offsetYBottom + (c.lat - minLat) * scale),
    };
  };

  return (
    <svg
      width={44}
      height={44}
      viewBox="0 0 44 44"
      className="shrink-0 rounded-xs border border-rule bg-paper"
      aria-hidden="true"
    >
      <line x1="22" y1="2" x2="22" y2="42" stroke="#E5E0D5" strokeWidth="0.75" />
      <line x1="2" y1="22" x2="42" y2="22" stroke="#E5E0D5" strokeWidth="0.75" />
      {plot.polygons.map((poly, pi) =>
        poly.map((ring, ri) => {
          const pts = ring
            .map((c) => {
              const p = mapPoint(c);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            })
            .join(" ");
          const ringFill = ri === 0 ? colors.fill : "#FCFBF8";
          if (!isRingClosed6Dec(ring)) {
            return (
              <g key={`${pi}-${ri}`}>
                <polygon points={pts} fill={ringFill} stroke="none" />
                <polyline
                  points={pts}
                  fill="none"
                  stroke={colors.stroke}
                  strokeWidth={1.6}
                  strokeDasharray={ri > 0 ? "2 2" : undefined}
                />
                {ring.length >= 2 && (
                  <line
                    x1={mapPoint(ring[0]).x}
                    y1={mapPoint(ring[0]).y}
                    x2={mapPoint(ring[ring.length - 1]).x}
                    y2={mapPoint(ring[ring.length - 1]).y}
                    stroke="#991B2B"
                    strokeWidth={1.6}
                    strokeDasharray="2 2"
                  />
                )}
              </g>
            );
          }
          return (
            <polygon
              key={`${pi}-${ri}`}
              points={pts}
              fill={ringFill}
              stroke={colors.stroke}
              strokeWidth={1.6}
              strokeDasharray={ri > 0 ? "2 2" : undefined}
            />
          );
        }),
      )}
      {plot.points.map((pt, idx) => {
        const p = mapPoint(pt);
        return (
          <circle
            key={idx}
            cx={p.x}
            cy={p.y}
            r={4}
            fill={colors.fill}
            stroke={colors.stroke}
            strokeWidth={1.75}
          />
        );
      })}
    </svg>
  );
}

function EudrUrlParamSync({
  onSync,
}: {
  onSync: (params: EudrUrlParamsState) => void;
}) {
  const searchParams = useSearchParams();
  const brand = sanitizeBrandName(searchParams.get("brand"));
  const color =
    sanitizeHexColor(searchParams.get("color")) ||
    parseLegacyPresetColor(searchParams.get("preset"));
  const cleanPreview = searchParams.get("preview") === "clean";
  const fixture = (searchParams.get("fixture") ?? "").trim().toLowerCase();

  useEffect(() => {
    onSync({ brand, color, cleanPreview, fixture });
  }, [brand, color, cleanPreview, fixture, onSync]);

  return null;
}

type FilterTab = "all" | "blocked" | "fixable" | "passing";
type InputTab = "upload" | "paste";

const INPUT_TABS: readonly { id: InputTab; label: string }[] = [
  { id: "upload", label: "Upload / Drop" },
  { id: "paste", label: "Paste Raw" },
];

const MIB = 1024 * 1024;
const API_LIMIT_BYTES = 18 * MIB;
const UI_LIMIT_BYTES = 25 * MIB;
const MAX_BROWSER_FILE_BYTES = 50 * MIB;
const DEMO_SPLIT_CONFIG = { maxBytes: API_LIMIT_BYTES, maxFeatures: 3 } as const;
const DEMO_COMPACT_JSON = false;

const TARIC_CODES = [
  ["C716", "EUDR Due Diligence Statement (14-char TRACES ref)"],
  ["C717", "Art. 4a one-time MSPO simplified declaration ID"],
  ["Y129", "Product outside 'ex' commodity scope"],
  ["Y132", "Produced before 29 Jun 2023 cutoff (Art. 38(1))"],
  ["Y133", "100% recycled / end-of-lifecycle waste exemption"],
  ["Y141", "Non-EUTR micro/small operator (est. ≤31 Dec 2024) exemption (to 29 Jun 2027)"],
  ["Y142", "Non-commercial activities (import/export) exemption"],
  ["Y188", "SME downstream operator export declaration"],
  ["Y190", "Filled Ch. 44/48 packaging protecting another product"],
  ["Y191", "Medicinal, correspondence, or excluded accessory"],
  ["Y196", "Non-SME downstream operator export (IS-registered)"],
] as const;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes.toLocaleString("en-IE")} B`;
  if (bytes < MIB) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${(bytes / MIB).toFixed(2)} MiB`;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function EudrPreflightApp() {
  const [urlParams, setUrlParams] = useState<EudrUrlParamsState>(
    EMPTY_EUDR_URL_PARAMS,
  );
  const appliedFixtureRef = useRef<string>("");
  const storedWhiteLabelRaw = useSyncExternalStore(
    subscribeStoredWhiteLabel,
    getStoredWhiteLabelRaw,
    getServerWhiteLabelRaw,
  );
  const storedWhiteLabel = useMemo(
    () => parseStoredWhiteLabel(storedWhiteLabelRaw),
    [storedWhiteLabelRaw],
  );
  const urlBrand = urlParams.brand;
  const urlColor = urlParams.color;
  const cleanPreview = urlParams.cleanPreview;
  const [brandOverride, setBrandOverride] = useState<string | null>(null);
  const [colorOverride, setColorOverride] = useState<string | null>(null);
  const customBrand =
    brandOverride !== null ? brandOverride : urlBrand || storedWhiteLabel.brand;
  const customColor =
    colorOverride !== null ? colorOverride : urlColor || storedWhiteLabel.color;

  useEffect(() => {
    if (!urlBrand && !urlColor) return;
    const current = parseStoredWhiteLabel(getStoredWhiteLabelRaw());
    writeStoredWhiteLabel(urlBrand || current.brand, urlColor || current.color);
  }, [urlBrand, urlColor]);

  const cleanFirmParam = sanitizeBrandName(customBrand);
  const scopeFirmSuffix = cleanFirmParam
    ? `&firm=${encodeURIComponent(cleanFirmParam)}`
    : "";

  const [logoDataUrl, setLogoDataUrl] = useState<string>("");

  const [inputTab, setInputTab] = useState<InputTab>("upload");
  const [formatOverride, setFormatOverride] =
    useState<InputFormatOverride>("auto");
  const [rawText, setRawText] = useState<string>(SAMPLE_EUDR_RAW_GEOJSON);
  const [fileName, setFileName] = useState<string>("sample-broken-batch.geojson");
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isCattle, setIsCattle] = useState<boolean>(false);
  const [typeMode, setTypeMode] = useState<TypeMode>("type2");
  const [filterTab, setFilterTab] = useState<FilterTab>("all");
  const [inspectedPlotId, setInspectedPlotId] = useState<string | null>(null);
  const [producerEmailFilter, setProducerEmailFilter] = useState<string>("");
  const [uploadError, setUploadError] = useState<string>("");
  const [actionMessage, setActionMessage] = useState<string>("");
  const inputTabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleUrlSync = useCallback((next: EudrUrlParamsState) => {
    setUrlParams((prev) =>
      prev.brand === next.brand &&
      prev.color === next.color &&
      prev.cleanPreview === next.cleanPreview &&
      prev.fixture === next.fixture
        ? prev
        : next,
    );
    if (next.fixture && next.fixture !== appliedFixtureRef.current) {
      const match = ERROR_FIXTURE_MAP[next.fixture];
      if (match) {
        appliedFixtureRef.current = next.fixture;
        setUploadError("");
        setInspectedPlotId(null);
        setFormatOverride("auto");
        setFileName(match.filename);
        setRawText(match.geojson);
        setActionMessage(`Loaded error fixture: ${match.label}.`);
      }
    }
  }, []);

  const [fixOptions, setFixOptions] = useState<FixOptions>({
    stripIgnoredKeys: true,
    castAreaStrings: true,
    uppercaseCountry: true,
    closeRings: true,
    dedupe6Dec: true,
    fixWinding: true,
    confirmSwapLatLon: false,
  });

  const displayBrand = customBrand.trim() || DEFAULT_WHITE_LABEL.brandName;
  const displayDomain = deriveBrandDomain(
    customBrand,
    DEFAULT_WHITE_LABEL.domainLabel,
  );
  const effectiveHeaderBg = customColor || DEFAULT_WHITE_LABEL.headerBg;
  const accentBg = customColor || DEFAULT_WHITE_LABEL.accentBg;
  const headerText = getContrastText(effectiveHeaderBg);
  const isLightHeader = headerText === "#171614";
  const headerSubColor = isLightHeader
    ? "rgba(23, 22, 20, 0.84)"
    : "rgba(255, 255, 255, 0.84)";
  const headerChipBg = isLightHeader
    ? "rgba(23, 22, 20, 0.08)"
    : "rgba(255, 255, 255, 0.12)";
  const headerChipBorder = isLightHeader
    ? "rgba(23, 22, 20, 0.24)"
    : "rgba(255, 255, 255, 0.24)";
  const headerBottomBorder = isLightHeader
    ? "1px solid rgba(23, 22, 20, 0.18)"
    : "1px solid rgba(255, 255, 255, 0.12)";
  const activeAccent = customColor
    ? isLightHeader
      ? "rgba(23, 22, 20, 0.14)"
      : "rgba(255, 255, 255, 0.16)"
    : accentBg;
  const activeAccentText = customColor
    ? headerText
    : getContrastText(accentBg);
  const activeAccentBorder = customColor
    ? isLightHeader
      ? "1px solid rgba(23, 22, 20, 0.28)"
      : "1px solid rgba(255, 255, 255, 0.30)"
    : "1px solid rgba(255, 255, 255, 0.16)";
  const initials = getBrandInitials(displayBrand);

  const parsed = useMemo(() => {
    if (!rawText.trim()) {
      return { plots: [], warnings: [], error: null as string | null };
    }
    try {
      const res = parseRawInput(rawText, fileName, formatOverride);
      return { plots: res.plots, warnings: res.warnings, error: null as string | null };
    } catch (err) {
      return {
        plots: [],
        warnings: [],
        error: err instanceof Error ? err.message : "Failed to parse input file.",
      };
    }
  }, [rawText, fileName, formatOverride]);

  const rawBytes = useMemo(
    () => new TextEncoder().encode(rawText).length,
    [rawText],
  );

  // Baseline unfixed validation to compute "N fixes applied" delta.
  // Small batches (<=150 plots) stay synchronous for instant SSR and zero flash;
  // larger batches yield to the main thread via validatePlotsAsync.
  const isLargeBatch = parsed.plots.length > 150;

  const fixedPlots = useMemo(
    () => applySafeFixes(parsed.plots, fixOptions),
    [parsed.plots, fixOptions],
  );

  const postFixBytes = useMemo(() => {
    if (fixedPlots.length === 0) return 0;
    return new TextEncoder().encode(
      serializeFeatureCollection(fixedPlots, DEMO_COMPACT_JSON),
    ).length;
  }, [fixedPlots]);

  const syncUnfixedValidation = useMemo(
    () =>
      isLargeBatch
        ? null
        : validatePlots(parsed.plots, {
            isCattle,
            typeMode,
            rawBytes,
            parseWarnings: parsed.warnings,
            bboxCheck: isOutsideCountryBbox,
          }),
    [isLargeBatch, parsed.plots, isCattle, typeMode, rawBytes, parsed.warnings],
  );

  const syncValidation = useMemo(
    () =>
      isLargeBatch
        ? null
        : validatePlots(fixedPlots, {
            isCattle,
            typeMode,
            rawBytes,
            postFixBytes,
            parseWarnings: parsed.warnings,
            bboxCheck: isOutsideCountryBbox,
          }),
    [
      isLargeBatch,
      fixedPlots,
      isCattle,
      typeMode,
      rawBytes,
      postFixBytes,
      parsed.warnings,
    ],
  );

  const [asyncBatch, setAsyncBatch] = useState<{
    parsedPlots: typeof parsed.plots;
    fixedPlots: typeof fixedPlots;
    isCattle: boolean;
    typeMode: TypeMode;
    rawBytes: number;
    postFixBytes: number;
    warnings: string[];
    unfixed: ReturnType<typeof validatePlots>;
    fixed: ReturnType<typeof validatePlots>;
  } | null>(null);

  useEffect(() => {
    if (!isLargeBatch) return;
    const controller = new AbortController();
    void (async () => {
      const unfixed = await validatePlotsAsync(parsed.plots, {
        isCattle,
        typeMode,
        rawBytes,
        parseWarnings: parsed.warnings,
        bboxCheck: isOutsideCountryBbox,
        signal: controller.signal,
      });
      if (!unfixed || controller.signal.aborted) return;
      const fixed = await validatePlotsAsync(fixedPlots, {
        isCattle,
        typeMode,
        rawBytes,
        postFixBytes,
        parseWarnings: parsed.warnings,
        bboxCheck: isOutsideCountryBbox,
        signal: controller.signal,
      });
      if (!fixed || controller.signal.aborted) return;
      setAsyncBatch({
        parsedPlots: parsed.plots,
        fixedPlots,
        isCattle,
        typeMode,
        rawBytes,
        postFixBytes,
        warnings: parsed.warnings,
        unfixed,
        fixed,
      });
    })();
    return () => {
      controller.abort();
    };
  }, [
    isLargeBatch,
    parsed.plots,
    fixedPlots,
    isCattle,
    typeMode,
    rawBytes,
    postFixBytes,
    parsed.warnings,
  ]);

  const asyncMatches =
    isLargeBatch &&
    asyncBatch !== null &&
    asyncBatch.parsedPlots === parsed.plots &&
    asyncBatch.fixedPlots === fixedPlots &&
    asyncBatch.isCattle === isCattle &&
    asyncBatch.typeMode === typeMode &&
    asyncBatch.rawBytes === rawBytes &&
    asyncBatch.postFixBytes === postFixBytes &&
    asyncBatch.warnings === parsed.warnings;

  const isValidatingLarge = isLargeBatch && !asyncMatches;

  const emptyValidation = useMemo<ReturnType<typeof validatePlots>>(
    () => ({
      results: [],
      summary: {
        totalPlots: 0,
        passingCount: 0,
        fixableCount: 0,
        blockedCount: 0,
        totalVertices: 0,
        over1MTip: false,
        rawBytes,
        postFixBytes,
        estimatedBase64Bytes: Math.ceil(postFixBytes / 3) * 4,
        over18Mb: postFixBytes > 18 * 1024 * 1024,
        over25Mb: postFixBytes > 25 * 1024 * 1024,
        over1000PerLine: false,
        over10000PerDds: false,
        parseWarnings: parsed.warnings,
      },
    }),
    [rawBytes, postFixBytes, parsed.warnings],
  );

  const unfixedValidation = isLargeBatch
    ? asyncMatches
      ? asyncBatch.unfixed
      : emptyValidation
    : (syncUnfixedValidation ?? emptyValidation);

  const validation = isLargeBatch
    ? asyncMatches
      ? asyncBatch.fixed
      : emptyValidation
    : (syncValidation ?? emptyValidation);

  const fixesAppliedCount = useMemo(() => {
    const beforeIssues = unfixedValidation.results.reduce(
      (sum, r) => sum + r.issues.filter((i) => i.fixable).length,
      0,
    );
    const afterFixableRemaining = validation.results.reduce(
      (sum, r) => sum + r.issues.filter((i) => i.fixable).length,
      0,
    );
    return Math.max(0, beforeIssues - afterFixableRemaining);
  }, [unfixedValidation.results, validation.results]);

  const hasMixedLowRisk = useMemo(() => {
    const tiers = new Set(
      validation.results.map((r) => getCountryRiskTier(r.plot.producerCountry)),
    );
    return (
      tiers.has("LOW") &&
      (tiers.has("STANDARD") || tiers.has("HIGH") || tiers.has("UNKNOWN"))
    );
  }, [validation.results]);

  const hasOver6DecAny = useMemo(
    () => validation.results.some((r) => r.hasOver6Decimals),
    [validation.results],
  );

  const diagnosticSummary = useMemo(() => {
    const issueCodes = Array.from(
      new Set(
        validation.results.flatMap((r) =>
          r.issues
            .filter((i) => i.severity === "blocked" || i.severity === "error")
            .map((i) => i.code),
        ),
      ),
    )
      .toSorted()
      .slice(0, 12);
    const flags = [
      hasMixedLowRisk ? "mixed_risk_tiers" : "",
      hasOver6DecAny ? "over_6_decimals" : "",
      validation.summary.over18Mb ? "over_18_mib" : "",
      validation.summary.over1000PerLine ? "over_1000_plots" : "",
    ].filter(Boolean);
    return [
      `EUDR zero-data summary: total=${validation.summary.totalPlots}`,
      `passing=${validation.summary.passingCount}`,
      `fixable=${validation.summary.fixableCount}`,
      `blocked=${validation.summary.blockedCount}`,
      `vertices=${validation.summary.totalVertices}`,
      `raw_bytes=${rawBytes}`,
      `issues=${issueCodes.length > 0 ? issueCodes.join(",") : "none"}`,
      `flags=${flags.length > 0 ? flags.join(",") : "none"}`,
    ].join(" | ");
  }, [validation, rawBytes, hasMixedLowRisk, hasOver6DecAny]);

  const passingPlots = useMemo(
    () =>
      validation.results
        .filter((r) => r.status === "passing")
        .map((r) => r.plot),
    [validation.results],
  );

  const exportablePassingBytes = useMemo(
    () =>
      passingPlots.length === 0
        ? 0
        : new TextEncoder().encode(
            serializeFeatureCollection(passingPlots, DEMO_COMPACT_JSON),
          ).length,
    [passingPlots],
  );

  const problemPlots = useMemo(
    () => validation.results.filter((r) => r.status !== "passing"),
    [validation.results],
  );

  const riskCounts = useMemo(() => {
    const counts = { HIGH: 0, STANDARD: 0, LOW: 0, UNKNOWN: 0 };
    for (const r of validation.results) {
      counts[getCountryRiskTier(r.plot.producerCountry)] += 1;
    }
    return counts;
  }, [validation.results]);

  const problemRows = useMemo(
    () =>
      problemPlots.map((r) => {
        const top =
          r.issues.find((i) => i.severity === "blocked") ??
          r.issues.find((i) => i.severity === "error") ??
          r.issues[0];
        return {
          id: r.plot.id,
          producer: r.plot.producerName || "(Unnamed)",
          country: r.plot.producerCountry || "-",
          status: r.status,
          topIssue: top ? `[${top.code}] ${top.message}` : (r.blockedReason ?? "-"),
        };
      }),
    [problemPlots],
  );

  const problemProducers = useMemo(
    () =>
      Array.from(
        new Set(
          problemPlots.map((r) => r.plot.producerName || "(Unnamed Producer)"),
        ),
      ),
    [problemPlots],
  );

  const activeProducerFilter = useMemo(() => {
    if (producerEmailFilter === "__ALL_INTERNAL__") return "__ALL_INTERNAL__";
    if (problemProducers.includes(producerEmailFilter)) return producerEmailFilter;
    return problemProducers[0] ?? "";
  }, [producerEmailFilter, problemProducers]);

  const splitOutput = useMemo(
    () =>
      splitIntoChildDds(
        passingPlots,
        DEMO_SPLIT_CONFIG.maxBytes,
        DEMO_SPLIT_CONFIG.maxFeatures,
        { compact: DEMO_COMPACT_JSON, typeMode },
      ),
    [passingPlots, typeMode],
  );

  const rejectionEmail = useMemo(
    () => buildRejectionEmail(problemPlots, displayBrand, activeProducerFilter),
    [problemPlots, displayBrand, activeProducerFilter],
  );

  const { rejectionEmailHeader, rejectionEmailBody } = useMemo(() => {
    const lines = rejectionEmail.split("\n");
    const splitAt = Math.min(lines.length, 5);
    return {
      rejectionEmailHeader: lines.slice(0, splitAt).join("\n"),
      rejectionEmailBody: lines.slice(splitAt).join("\n").trim(),
    };
  }, [rejectionEmail]);

  const soapGroupSnippet = useMemo(() => {
    const firstChild = splitOutput.children[0]?.filename ?? "child_dds_01.geojson";
    return `<!-- Sample TRACES NT SOAP V4 snippet (confirm against live EUDRDueDiligenceStatementServiceV4?wsdl) -->
<!-- Parent DDS group-reference envelope (links submitted child DDS records) -->
<v4:SubmitDdsRequest>
  <v4:operatorRole>OPERATOR</v4:operatorRole>
  <v4:statement>
    <v4:groupReference>PARENT-GROUP-REF-2026-001</v4:groupReference>
    <!-- Child DDS payload example (${splitOutput.children.length} file(s), starting with ${firstChild}) -->
    <v4:geometryGeojson><!-- Base64-encoded single-line GeoJSON (<=18 MiB raw) --></v4:geometryGeojson>
  </v4:statement>
</v4:SubmitDdsRequest>`;
  }, [splitOutput.children]);

  const filteredResults = useMemo(() => {
    if (filterTab === "all") return validation.results;
    return validation.results.filter((r) => r.status === filterTab);
  }, [validation.results, filterTab]);

  const inspectedPair = useMemo(() => {
    if (!inspectedPlotId) return null;
    const afterResult = validation.results.find(
      (r) => r.plot.id === inspectedPlotId,
    );
    const beforePlot = parsed.plots.find((p) => p.id === inspectedPlotId);
    if (!afterResult || !beforePlot) return null;
    return { beforePlot, afterResult };
  }, [inspectedPlotId, validation.results, parsed.plots]);

  const exportableOver18Mb = exportablePassingBytes > API_LIMIT_BYTES;
  const exportableOver25Mb = exportablePassingBytes > UI_LIMIT_BYTES;
  const exportableBase64Bytes =
    exportablePassingBytes === 0
      ? 0
      : Math.ceil(exportablePassingBytes / 3) * 4;
  const exportableBase64Overhead = Math.max(
    0,
    exportableBase64Bytes - exportablePassingBytes,
  );
  const rawGaugePct =
    exportablePassingBytes === 0
      ? 0
      : Math.min(100, Math.max(1.5, (exportablePassingBytes / UI_LIMIT_BYTES) * 100));
  const base64OverheadPct =
    exportablePassingBytes === 0
      ? 0
      : Math.min(
          100 - rawGaugePct,
          Math.max(0.75, (exportableBase64Overhead / UI_LIMIT_BYTES) * 100),
        );

  function handleInputTabKeyDown(
    e: KeyboardEvent<HTMLButtonElement>,
    idx: number,
  ) {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") {
      nextIdx = (idx + 1) % INPUT_TABS.length;
    } else if (e.key === "ArrowLeft") {
      nextIdx = (idx - 1 + INPUT_TABS.length) % INPUT_TABS.length;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = INPUT_TABS.length - 1;
    }
    if (nextIdx !== null) {
      e.preventDefault();
      setInputTab(INPUT_TABS[nextIdx].id);
      inputTabRefs.current[nextIdx]?.focus();
    }
  }

  async function processUploadedFile(file: File | undefined) {
    if (!file) return;
    setUploadError("");
    const lower = file.name.toLowerCase();
    if (lower.endsWith(".shp") || lower.endsWith(".zip") || lower.endsWith(".kmz")) {
      setUploadError(
        `Shapefile (.shp/.zip) and compressed .kmz parsing are available as a +€350 add-on (or bundled in Dual-Module deployments up to €${siteConfig.pricing.dualModule.toLocaleString("en-IE")}). For this browser preview, export GeoJSON, KML, or CSV.`,
      );
      return;
    }
    if (file.size > MAX_BROWSER_FILE_BYTES) {
      setUploadError(
        `File is ${formatBytes(file.size)}, which exceeds the 50 MiB single-tab browser safety limit. Split or compress before loading.`,
      );
      return;
    }
    try {
      const text = await file.text();
      setFileName(file.name);
      setFormatOverride("auto");
      setRawText(text);
      setInspectedPlotId(null);
      setActionMessage(`Loaded ${file.name} locally in browser.`);
    } catch {
      setUploadError("Could not read the selected file.");
    }
  }

  function handleLoadSample(kind: "geojson" | "csv" | "kml") {
    setUploadError("");
    setInspectedPlotId(null);
    setFormatOverride("auto");
    if (kind === "geojson") {
      setFileName("sample-broken-batch.geojson");
      setRawText(SAMPLE_EUDR_RAW_GEOJSON);
      setActionMessage("Loaded 9-plot synthetic GeoJSON batch.");
    } else if (kind === "csv") {
      setFileName("sample-smallholders.csv");
      setRawText(SAMPLE_EUDR_CSV);
      setActionMessage("Loaded 4-row synthetic CSV batch.");
    } else {
      setFileName("sample-placemarks.kml");
      setRawText(SAMPLE_EUDR_KML);
      setActionMessage("Loaded 2-placemark synthetic KML batch.");
    }
  }

  return (
    <div className="space-y-6 print:space-y-0">
      <Suspense fallback={null}>
        <EudrUrlParamSync onSync={handleUrlSync} />
      </Suspense>
      <div className="no-print space-y-6">
        <SpecimenAndPreviewBar
          module="eudr"
          defaultBrand={customBrand}
          defaultColor={customColor}
          onLoadAnonymizedGeoJson={(geojson, name) => {
            setUploadError("");
            setInspectedPlotId(null);
            setFormatOverride("auto");
            setFileName(name);
            setRawText(geojson);
            setActionMessage(
              `Loaded anonymized GeoJSON (${name}) strictly in browser RAM.`,
            );
          }}
        />

        {/* Simulated Branded Client Portal Frame with Docked WhiteLabelBar */}
        <div className="overflow-x-clip rounded-md border border-rule bg-sheet">
          <div className="rounded-t-md border-b border-rule bg-sheet [&>*]:rounded-none [&>*]:border-0 [&>*]:shadow-none">
            <WhiteLabelBar
              customBrand={customBrand}
              customColor={customColor}
              logoDataUrl={logoDataUrl}
              onCustomBrandChange={(next) => {
                setBrandOverride(next);
                writeStoredWhiteLabel(next, customColor);
              }}
              onCustomColorChange={(next) => {
                setColorOverride(next);
                writeStoredWhiteLabel(customBrand, next);
              }}
              onLogoChange={setLogoDataUrl}
              routePath="/demos/eudr-preflight/"
              cleanPreview={cleanPreview}
            />
          </div>

          {/* Branded Portal Bar */}
          <div
            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 transition-colors motion-reduce:transition-none sm:px-6"
            style={{
              backgroundColor: effectiveHeaderBg,
              color: headerText,
              borderBottom: headerBottomBorder,
            }}
          >
            <div className="flex min-w-0 items-center gap-3">
              {logoDataUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={logoDataUrl}
                  alt={`${displayBrand} logo`}
                  className="h-8 w-8 shrink-0 rounded-sm bg-white object-contain p-0.5"
                  style={{ border: `1px solid ${headerChipBorder}` }}
                />
              ) : (
                <span
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm font-mono text-xs font-bold"
                  style={{
                    backgroundColor: activeAccent,
                    color: activeAccentText,
                    border: activeAccentBorder,
                  }}
                >
                  {initials}
                </span>
              )}
              <div className="min-w-0">
                <p
                  className="truncate text-sm font-semibold leading-tight"
                  style={{ color: headerText }}
                >
                  {displayBrand}
                </p>
                <p
                  className="truncate font-mono text-[11px] leading-tight"
                  style={{ color: headerSubColor }}
                >
                  {displayDomain} · EUDR TRACES NT Pre-Flight
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center rounded-sm border px-2 py-1 font-mono text-[10px] font-semibold tracking-wide"
                style={{
                  backgroundColor: headerChipBg,
                  borderColor: headerChipBorder,
                  color: headerText,
                }}
              >
                TRS/CRS: EPSG:4326
              </span>
              <span
                className="inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 font-mono text-[11px]"
                style={{
                  backgroundColor: headerChipBg,
                  borderColor: headerChipBorder,
                  color: headerText,
                }}
              >
                <span
                  className="cv-live-dot shrink-0"
                  data-busy={isValidatingLarge ? "true" : undefined}
                  style={{
                    backgroundColor: isLightHeader ? "#145339" : "#34D399",
                  }}
                  aria-hidden="true"
                />
                <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>Client-side only · Zero upload</span>
              </span>
            </div>
          </div>

          <div className="space-y-6 p-4 sm:p-6">
            {/* Input Mode Tabs & Drag-Drop / Paste */}
            <div className="space-y-3 rounded-sm border border-rule bg-paper/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  className="inline-flex rounded-sm border border-rule bg-sheet p-0.5"
                  role="tablist"
                  aria-label="Input mode"
                >
                  {INPUT_TABS.map((item, idx) => {
                    const active = inputTab === item.id;
                    return (
                      <button
                        key={item.id}
                        ref={(el) => {
                          inputTabRefs.current[idx] = el;
                        }}
                        id={`eudr-input-tab-${item.id}`}
                        type="button"
                        role="tab"
                        tabIndex={active ? 0 : -1}
                        aria-selected={active}
                        aria-controls={`eudr-input-panel-${item.id}`}
                        onClick={() => setInputTab(item.id)}
                        onKeyDown={(e) => handleInputTabKeyDown(e, idx)}
                        className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors motion-reduce:transition-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 ${
                          active
                            ? "bg-ink text-white"
                            : "text-ink-secondary hover:text-ink"
                        }`}
                      >
                        {item.id === "upload" ? (
                          <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <label className="inline-flex items-center gap-1.5 font-medium text-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isCattle}
                      onChange={(e) => setIsCattle(e.target.checked)}
                      className="h-4 w-4 accent-accent"
                    />
                    <span>Cattle (4 ha Point exemption)</span>
                  </label>

                  <div className="inline-flex flex-wrap items-center gap-0.5 rounded-sm border border-rule bg-sheet p-0.5">
                    {(
                      [
                        ["type2", "Type II (Multi-Producer)"],
                        ["type1", "Type I (Single)"],
                      ] as const
                    ).map(([tm, label]) => (
                      <button
                        key={tm}
                        type="button"
                        aria-pressed={typeMode === tm}
                        onClick={() => setTypeMode(tm)}
                        className={`rounded-sm px-2.5 py-1 font-mono text-[11px] transition-colors motion-reduce:transition-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                          typeMode === tm
                            ? "bg-ink font-semibold text-white"
                            : "text-ink-secondary hover:text-ink"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div
                id={`eudr-input-panel-${inputTab}`}
                role="tabpanel"
                aria-labelledby={`eudr-input-tab-${inputTab}`}
                tabIndex={0}
                className="cv-panel-enter focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              >
                {inputTab === "upload" ? (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      void processUploadedFile(e.dataTransfer.files?.[0]);
                    }}
                    className={`relative rounded-sm border border-dashed p-5 text-center transition-colors motion-reduce:transition-none ${
                      isDragging
                        ? "border-accent bg-accent-soft/60"
                        : "border-rule-strong bg-sheet"
                    }`}
                  >
                    {/* Cartographic corner ticks */}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute -left-px -top-px h-2.5 w-2.5 border-l-2 border-t-2 ${
                        isDragging ? "border-accent" : "border-ink"
                      }`}
                    />
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute -right-px -top-px h-2.5 w-2.5 border-r-2 border-t-2 ${
                        isDragging ? "border-accent" : "border-ink"
                      }`}
                    />
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute -bottom-px -left-px h-2.5 w-2.5 border-b-2 border-l-2 ${
                        isDragging ? "border-accent" : "border-ink"
                      }`}
                    />
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute -bottom-px -right-px h-2.5 w-2.5 border-b-2 border-r-2 ${
                        isDragging ? "border-accent" : "border-ink"
                      }`}
                    />

                    <div className="flex flex-col items-center gap-3">
                      <label className="inline-flex max-w-full items-center gap-2 rounded-sm border border-rule-strong bg-paper px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-recessed focus-within:ring-2 focus-within:ring-accent cursor-pointer">
                        <FileUp className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                        <span>
                          Drop .geojson, .kml, or .csv here, or click to browse
                        </span>
                        <input
                          type="file"
                          accept=".geojson,.json,.kml,.csv,.shp,.zip,.kmz"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.currentTarget.value = "";
                            void processUploadedFile(file);
                          }}
                          className="sr-only"
                        />
                      </label>

                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleLoadSample("geojson")}
                          className="inline-flex items-center gap-1.5 rounded-sm bg-ink px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-ink-hover cursor-pointer"
                        >
                          <Play className="h-3 w-3" aria-hidden="true" />
                          <span>Demo batch (9 plots)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRawText("");
                            setFileName("");
                            setInspectedPlotId(null);
                            setUploadError("");
                            setActionMessage("Cleared current batch.");
                          }}
                          className="inline-flex items-center gap-1 rounded-sm border border-rule bg-sheet px-2.5 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:border-rule-strong hover:text-ink cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          <span>Clear</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-center gap-1.5 font-mono text-[11px] text-ink-muted">
                        <span>Test other formats:</span>
                        <button
                          type="button"
                          onClick={() => handleLoadSample("csv")}
                          className="rounded-sm border border-rule-subtle bg-paper px-2 py-1 text-[11px] font-medium text-ink-secondary transition-colors hover:border-rule-strong hover:text-ink cursor-pointer"
                        >
                          CSV · 4 rows
                        </button>
                        <button
                          type="button"
                          onClick={() => handleLoadSample("kml")}
                          className="rounded-sm border border-rule-subtle bg-paper px-2 py-1 text-[11px] font-medium text-ink-secondary transition-colors hover:border-rule-strong hover:text-ink cursor-pointer"
                        >
                          KML · 2 placemarks
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 font-mono text-[11px] text-ink-muted">
                        <span>
                          {fileName ? `Active: ${fileName}` : "No file loaded"} · Max
                          50 MiB local
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            triggerDownload(
                              new Blob([SAMPLE_EUDR_RAW_GEOJSON], {
                                type: "application/geo+json",
                              }),
                              "sample-eudr-9plots.geojson",
                            )
                          }
                          className="text-accent underline-offset-2 hover:text-accent-hover hover:underline cursor-pointer"
                        >
                          Download .geojson
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            triggerDownload(
                              new Blob([SAMPLE_EUDR_CSV], { type: "text/csv" }),
                              "sample-eudr.csv",
                            )
                          }
                          className="text-accent underline-offset-2 hover:text-accent-hover hover:underline cursor-pointer"
                        >
                          Download .csv
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            triggerDownload(
                              new Blob([SAMPLE_EUDR_KML], {
                                type: "application/vnd.google-earth.kml+xml",
                              }),
                              "sample-eudr.kml",
                            )
                          }
                          className="text-accent underline-offset-2 hover:text-accent-hover hover:underline cursor-pointer"
                        >
                          Download .kml
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            triggerDownload(
                              new Blob([BLANK_EUDR_INTAKE_CSV], {
                                type: "text/csv;charset=utf-8",
                              }),
                              "eudr-supplier-intake-template.csv",
                            )
                          }
                          className="text-accent underline-offset-2 hover:text-accent-hover hover:underline cursor-pointer"
                        >
                          Blank Intake CSV
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            triggerDownload(
                              new Blob([EUDR_COMPANION_HARVEST_CSV], {
                                type: "text/csv;charset=utf-8",
                              }),
                              "eudr-harvest-dds-companion-template.csv",
                            )
                          }
                          className="text-accent underline-offset-2 hover:text-accent-hover hover:underline cursor-pointer"
                        >
                          Harvest/DDS CSV
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs text-ink-muted">
                        Paste raw GeoJSON, KML, or CSV (stays in browser memory)
                      </span>
                      <select
                        value={formatOverride}
                        onChange={(e) =>
                          setFormatOverride(e.target.value as InputFormatOverride)
                        }
                        aria-label="Paste format"
                        className="rounded-sm border border-rule-strong bg-sheet px-2.5 py-1 font-mono text-xs text-ink"
                      >
                        <option value="auto">Format: Auto-detect</option>
                        <option value="geojson">GeoJSON / JSON</option>
                        <option value="kml">KML XML</option>
                        <option value="csv">CSV</option>
                      </select>
                    </div>
                    <textarea
                      rows={6}
                      value={rawText}
                      onChange={(e) => {
                        setRawText(e.target.value);
                        if (!fileName) setFileName("pasted-input");
                      }}
                      placeholder="Paste FeatureCollection, KML Placemarks, or CSV rows…"
                      aria-label="Paste raw geolocation data"
                      className="w-full rounded-sm border border-rule-strong bg-sheet p-3 font-mono text-xs text-ink placeholder:text-ink-muted"
                    />
                  </div>
                )}
              </div>
            </div>

            {uploadError && (
              <div
                role="alert"
                className="rounded-sm border border-status-fix-border bg-status-fix-bg p-3.5 text-xs text-status-fix"
              >
                {uploadError}
              </div>
            )}

            {parsed.error && (
              <div
                role="alert"
                className="rounded-sm border border-status-block-border bg-status-block-bg p-3.5 text-xs text-status-block"
              >
                <strong>Parse error:</strong> {parsed.error}
              </div>
            )}

            {validation.summary.parseWarnings.length > 0 && (
              <div className="rounded-sm border border-accent/25 bg-accent-soft px-4 py-2.5 text-xs text-accent">
                {validation.summary.parseWarnings.join(" · ")}
              </div>
            )}

            {actionMessage && (
              <p className="font-mono text-xs text-status-pass" role="status">
                {actionMessage}
              </p>
            )}

            {isValidatingLarge && (
              <p
                role="status"
                className="rounded-sm border border-accent/25 bg-accent-soft px-4 py-2 font-mono text-xs text-accent"
              >
                Validating {parsed.plots.length.toLocaleString("en-IE")} plots
                locally…
              </p>
            )}

            {/* Single-Row Tabular Hairline KPI Bar (Click-to-Filter) */}
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-rule bg-rule lg:grid-cols-4">
              <button
                type="button"
                onClick={() => setFilterTab("all")}
                aria-pressed={filterTab === "all"}
                className={`border-t-2 p-4 text-left transition-colors motion-reduce:transition-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${
                  filterTab === "all"
                    ? "border-t-ink bg-recessed/55"
                    : "border-t-transparent bg-sheet hover:bg-paper"
                }`}
              >
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                  Total Plots
                </p>
                <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-ink">
                  {validation.summary.totalPlots.toLocaleString("en-IE")}
                </p>
                <p className="mt-1 font-mono text-[11px] text-ink-muted">
                  {validation.summary.totalVertices.toLocaleString("en-IE")}{" "}
                  {validation.summary.totalVertices === 1 ? "vertex" : "vertices"} ·
                  Post-fix {formatBytes(validation.summary.postFixBytes)}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setFilterTab("passing")}
                aria-pressed={filterTab === "passing"}
                className={`border-t-2 p-4 text-left transition-colors motion-reduce:transition-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${
                  filterTab === "passing"
                    ? "border-t-status-pass bg-status-pass-bg/80"
                    : "border-t-status-pass/40 bg-sheet hover:bg-status-pass-bg/35"
                }`}
              >
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-status-pass">
                  Passing
                </p>
                <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-status-pass">
                  {validation.summary.passingCount.toLocaleString("en-IE")}
                </p>
                <p className="mt-1 font-mono text-[11px] text-ink-secondary">
                  {fixesAppliedCount > 0
                    ? `${fixesAppliedCount.toLocaleString("en-IE")} safe ${fixesAppliedCount === 1 ? "fix" : "fixes"} applied`
                    : "Ready for child DDS zip"}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setFilterTab("fixable")}
                aria-pressed={filterTab === "fixable"}
                className={`border-t-2 p-4 text-left transition-colors motion-reduce:transition-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${
                  filterTab === "fixable"
                    ? "border-t-status-fix bg-status-fix-bg/85"
                    : "border-t-status-fix/40 bg-sheet hover:bg-status-fix-bg/35"
                }`}
              >
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-status-fix">
                  Fixable
                </p>
                <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-status-fix">
                  {validation.summary.fixableCount.toLocaleString("en-IE")}
                </p>
                <p className="mt-1 font-mono text-[11px] text-ink-secondary">
                  Needs toggle / confirmation
                </p>
              </button>

              <button
                type="button"
                onClick={() => setFilterTab("blocked")}
                aria-pressed={filterTab === "blocked"}
                className={`border-t-2 p-4 text-left transition-colors motion-reduce:transition-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${
                  filterTab === "blocked"
                    ? "border-t-status-block bg-status-block-bg/85"
                    : "border-t-status-block/40 bg-sheet hover:bg-status-block-bg/35"
                }`}
              >
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-status-block">
                  Blocked
                </p>
                <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-status-block">
                  {validation.summary.blockedCount.toLocaleString("en-IE")}
                </p>
                <p className="mt-1 font-mono text-[11px] text-ink-secondary">
                  Requires supplier / GIS fix
                </p>
              </button>
            </div>

            {/* I1 <10 min Readiness Scorecard Banner */}
            <div className="flex flex-col gap-3 rounded-sm border border-accent/35 bg-accent-soft/45 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-0.5 text-xs">
                <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.09em] text-accent">
                  EUDR Pre-Flight Readiness Scorecard
                </p>
                <p className="text-ink">
                  <strong className="font-semibold tabular-nums">
                    {validation.summary.blockedCount.toLocaleString("en-IE")}{" "}
                    blocked
                  </strong>{" "}
                  ·{" "}
                  <strong className="font-semibold tabular-nums">
                    {validation.summary.fixableCount.toLocaleString("en-IE")}{" "}
                    fixable
                  </strong>{" "}
                  ·{" "}
                  <strong className="font-semibold tabular-nums">
                    {validation.summary.passingCount.toLocaleString("en-IE")}{" "}
                    passing
                  </strong>{" "}
                  <span className="text-ink-secondary">
                    {validation.summary.blockedCount > 0
                      ? "- Resolve supplier defects before C716 DDS filing."
                      : validation.summary.fixableCount > 0
                        ? "- Review normalization toggles before exporting."
                        : "- Batch formatted cleanly for <=18 MiB splitting."}
                  </span>
                </p>
                <p className="text-[11px] text-ink-muted">
                  24h Rescue (€950, up to 500 anonymized plots) credits 100%
                  toward Dual/Fast-Track/Std within 30d (capped at €950 on
                  €1,490 Intro Single).
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Link
                  href="/#book"
                  className="inline-flex items-center gap-1.5 rounded-sm bg-ink px-3.5 py-2 text-xs font-semibold text-sheet transition-colors hover:bg-ink-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                >
                  <span>24h EUDR Rescue (€950)</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </Link>
                <Link
                  href={`/scope/?mods=eudr${scopeFirmSuffix}`}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-rule-strong bg-sheet px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-recessed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                >
                  <span>5-Day Owned Portal (€1,490)</span>
                </Link>
              </div>
            </div>

            {/* Regulatory & Capacity Alerts */}
            <div className="space-y-2 text-xs">
              {hasMixedLowRisk && (
                <div className="flex items-start gap-2 rounded-sm border border-status-fix-border bg-status-fix-bg p-3.5 text-ink">
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-status-fix"
                    aria-hidden="true"
                  />
                  <p className="text-ink-secondary">
                    <strong className="text-status-fix">
                      Art. 13 Mixed-Risk Alert:
                    </strong>{" "}
                    Batch mixes <code className="font-mono text-ink">LOW</code> risk
                    origins (e.g. TH/VN/GH) with{" "}
                    <code className="font-mono text-ink">STANDARD/HIGH</code> or
                    unmapped (Check 2025/1093 Annex) risk origins (e.g. BR/ID/MY).
                    Under Art. 13(1), verify any unmapped country against the
                    2025/1093 Annex before using simplified due diligence; when
                    standard/high inputs are blended, run full Art. 10/11 risk
                    assessment.
                  </p>
                </div>
              )}

              {hasOver6DecAny && (
                <div className="rounded-sm border border-rule bg-paper px-4 py-2.5 text-ink-secondary">
                  <strong className="text-ink">&gt;6-Decimal Notice:</strong> Some
                  coordinates exceed 6 decimal digits; TRACES NT truncates beyond 6
                  decimals on upload. Raw tokens remain preserved in our export.
                </div>
              )}

              {validation.summary.over10000PerDds && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-sm border border-status-block-border bg-status-block-bg p-3.5 text-ink"
                >
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-status-block"
                    aria-hidden="true"
                  />
                  <p className="text-ink-secondary">
                    <strong className="text-status-block">
                      10,000-Plot DDS Limit Exceeded:
                    </strong>{" "}
                    Batch contains{" "}
                    {validation.summary.totalPlots.toLocaleString("en-IE")} plots,
                    exceeding the 10,000 production places per Due Diligence
                    Statement ceiling (200 HS lines/DDS). Split into separate child
                    DDS submissions linked via a parent group reference.
                  </p>
                </div>
              )}

              {(exportableOver18Mb ||
                exportableOver25Mb ||
                validation.summary.over1000PerLine ||
                validation.summary.over1MTip ||
                splitOutput.oversizedPlots.length > 0) && (
                <div
                  role="alert"
                  className="space-y-1 rounded-sm border border-status-block-border bg-status-block-bg p-3.5 text-status-block"
                >
                  {exportableOver25Mb && (
                    <p>
                      Exportable (passing) payload exceeds 25 MiB TRACES UI limit;
                      auto-split into child DDS files below.
                    </p>
                  )}
                  {exportableOver18Mb && !exportableOver25Mb && (
                    <p>
                      Exportable (passing) payload exceeds 18 MiB (≈24 MiB Base64 /
                      25 MiB limit) raw API-safe ceiling.
                    </p>
                  )}
                  {validation.summary.over1000PerLine && (
                    <p>
                      Exceeds 1,000 production places per commodity line
                      (10,000/DDS; 200 HS lines/DDS).
                    </p>
                  )}
                  {validation.summary.over1MTip && (
                    <p>
                      Exceeds ~1,000,000 total vertex guidance; simplify geometry
                      carefully.
                    </p>
                  )}
                  {splitOutput.oversizedPlots.length > 0 && (
                    <p>
                      <strong>
                        Oversized single{" "}
                        {splitOutput.oversizedPlots.length === 1 ? "plot" : "plots"}{" "}
                        excluded from split:
                      </strong>{" "}
                      {splitOutput.oversizedPlots.join(", ")}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Safe Fixer & Splitter Controls */}
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="min-w-0 space-y-4 rounded-sm border border-rule bg-paper/70 p-5 lg:col-span-7">
                <div>
                  <h2 className="text-sm font-semibold text-ink">
                    Deterministic Pre-Flight Fixes (Safe Only)
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                    Preserves measured 6-decimal trailing zeros. Never zero-pads
                    &lt;6-decimal pins or invents polygons. Remember Art. 9(1)(d):
                    pair each plot with its harvest date or production window before
                    filing.
                  </p>
                </div>

                {/* Group 1: SAFE NORMALIZATION */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-1.5">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                      SAFE NORMALIZATION
                    </span>
                    <span className="font-mono text-[10px] text-ink-muted">
                      Always strips BOM, crs, Z &amp; bare wrappers
                    </span>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {[
                      ["stripIgnoredKeys", "Strip extra non-TRACES properties"],
                      [
                        "castAreaStrings",
                        'Cast string Area ("3.5" / "3,5") → number',
                      ],
                      ["uppercaseCountry", "Uppercase ProducerCountry ISO-2"],
                      ["closeRings", "Close unclosed polygon rings (6-dec)"],
                      ["dedupe6Dec", "Dedupe 6-dec & wrap-around vertices"],
                      ["fixWinding", "Enforce RFC 7946 CCW outer winding"],
                    ].map(([key, label]) => {
                      const k = key as keyof FixOptions;
                      return (
                        <label
                          key={key}
                          className="flex items-start gap-2.5 rounded-sm border border-rule bg-sheet p-2.5 text-xs text-ink transition-colors hover:border-rule-strong cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={fixOptions[k]}
                            onChange={(e) =>
                              setFixOptions((prev) => ({
                                ...prev,
                                [k]: e.target.checked,
                              }))
                            }
                            className="mt-0.5 h-3.5 w-3.5 accent-accent"
                          />
                          <span>{label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Group 2: MANUAL CONFIRMATION (Locked in Demo) */}
                <div className="space-y-2">
                  <div className="border-b border-status-fix-border pb-1.5">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-status-fix">
                      MANUAL CONFIRMATION
                    </span>
                  </div>
                  <DemoLockedRegion
                    compact
                    title="Manual Coordinate Remediation"
                    description="Per-plot coordinate swap approvals unlock on your deployed portal."
                    ctaHref="#demo-teardown"
                    ctaLabel="Free 3-Min Teardown"
                  >
                    <label className="flex items-start gap-2.5 rounded-sm border border-status-fix-border bg-status-fix-bg p-3 text-xs font-medium text-ink">
                      <input
                        type="checkbox"
                        defaultChecked={false}
                        className="mt-0.5 h-4 w-4 accent-status-fix"
                      />
                      <span>
                        Confirm{" "}
                        <code className="font-mono text-status-fix">
                          [lat, lon] → [lon, lat]
                        </code>{" "}
                        swap per flagged plot (|lat| &gt; 90, e.g. PLOT-09)
                      </span>
                    </label>
                  </DemoLockedRegion>
                </div>
              </div>

              {/* Splitter & Downloads (Watermarked Right Card) */}
              <div
                id="export"
                className="relative min-w-0 scroll-mt-24 space-y-4 overflow-hidden rounded-sm border border-rule bg-sheet p-5 lg:col-span-5"
              >
                <DemoWatermarkOverlay label="DEMO" sublabel="CRONVIS PREVIEW" />

                <div>
                  <h2 className="text-sm font-semibold text-ink">
                    2026/1565 Child DDS Splitter &amp; Exports
                  </h2>
                  <p className="mt-1 text-xs text-ink-secondary">
                    Clusters by producer without ever bisecting a single plot.
                  </p>
                </div>

                {/* Stacked Raw UTF-8 + Base64 (+33%) Payload Gauge */}
                <div className="space-y-1.5 rounded-sm border border-rule-subtle bg-paper/70 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 font-mono text-[10px] text-ink-secondary">
                    <span className="font-semibold text-ink">
                      Exportable (passing): {formatBytes(exportablePassingBytes)} raw
                    </span>
                    <span>
                      +33% Base64: {formatBytes(exportableBase64Bytes)}
                    </span>
                  </div>
                  <div
                    className="relative flex h-3 w-full overflow-hidden rounded-sm border border-rule bg-recessed"
                    role="img"
                    aria-label={`Exportable payload ${formatBytes(exportablePassingBytes)} raw UTF-8, approximately ${formatBytes(exportableBase64Bytes)} Base64, against 18 MiB API and 25 MiB UI limits`}
                  >
                    {rawGaugePct > 0 && (
                      <div
                        className={`h-full transition-all motion-reduce:transition-none ${
                          exportableOver25Mb
                            ? "bg-status-block"
                            : exportableOver18Mb
                              ? "bg-status-fix"
                              : "bg-accent"
                        }`}
                        style={{ width: `${rawGaugePct}%` }}
                      />
                    )}
                    {base64OverheadPct > 0 && (
                      <div
                        className="h-full bg-brass-light transition-all motion-reduce:transition-none"
                        style={{ width: `${base64OverheadPct}%` }}
                      />
                    )}
                    {/* 18 MiB API tick (72% of 25 MiB) */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-[72%] w-px bg-ink ring-1 ring-sheet/60"
                    />
                  </div>
                  <div className="relative flex items-center justify-between font-mono text-[10px] text-ink-muted">
                    <span>0</span>
                    <span className="absolute left-[72%] -translate-x-full whitespace-nowrap pr-1 font-semibold text-ink">
                      18 MiB API
                    </span>
                    <span>25 MiB UI</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-rule-subtle pt-1.5 font-mono text-[10px] text-ink-muted">
                    <span className="inline-flex items-center gap-1">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-sm bg-accent"
                      />
                      Raw UTF-8
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-sm bg-brass-light"
                      />
                      Base64 (+33%)
                    </span>
                    <span>Raw input: {formatBytes(rawBytes)}</span>
                  </div>
                  <p className="font-mono text-[10px] text-ink-muted">
                    Cap: 18 MiB (≈24 MiB Base64 / 25 MiB limit)
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tabular-nums">
                    <span
                      className={
                        validation.summary.over1000PerLine
                          ? "font-semibold text-status-block"
                          : "text-ink-secondary"
                      }
                    >
                      {validation.summary.totalPlots.toLocaleString("en-IE")} /
                      1,000/line
                    </span>
                    <span
                      className={
                        validation.summary.over10000PerDds
                          ? "font-semibold text-status-block"
                          : "text-ink-secondary"
                      }
                    >
                      {validation.summary.totalPlots.toLocaleString("en-IE")} /
                      10,000/DDS
                    </span>
                  </div>
                </div>

                {/* Locked Region: Split limit selector, compact toggle, file list & exports */}
                <DemoLockedRegion
                  title="Child-DDS Batch Splitter & Exports"
                  description="Multi-part <=18 MiB ZIP splits, rejection CSVs, and unwatermarked summaries unlock on your firm's portal."
                  ctaHref={`/scope/?mods=eudr${scopeFirmSuffix}`}
                  ctaLabel="Scope Full EUDR Portal"
                >
                  <div className="space-y-3.5">
                    <div className="grid gap-2 sm:grid-cols-2">
                      <label className="space-y-1 text-xs sm:col-span-2">
                        <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                          Split limit
                        </span>
                        <select
                          defaultValue="demo3"
                          className="w-full rounded-sm border border-rule-strong bg-paper px-3 py-2 text-xs font-medium text-ink"
                        >
                          <option value="demo3">
                            Demo: 3 plots/file (preview multi-part)
                          </option>
                          <option value="api18">
                            ≤18 MiB raw / 1,000 plots (SOAP Base64 API-safe)
                          </option>
                          <option value="ui25">
                            ≤25 MiB / 1,000 plots (TRACES UI max)
                          </option>
                        </select>
                      </label>
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs text-ink-secondary">
                      <input
                        type="checkbox"
                        defaultChecked={false}
                        className="h-3.5 w-3.5 accent-accent"
                      />
                      <span>Compact minified GeoJSON (~25% smaller payload)</span>
                    </label>

                    <div className="rounded-sm border border-rule bg-paper/70 p-3 font-mono text-[11px] text-ink-secondary">
                      {splitOutput.children.length === 0 ? (
                        <p>No passing plots ready for clean export.</p>
                      ) : (
                        <ul className="space-y-1">
                          {splitOutput.children.map((child) => (
                            <li
                              key={child.filename}
                              className="flex items-center justify-between gap-2"
                            >
                              <span className="truncate font-medium text-ink">
                                {child.filename}
                              </span>
                              <span className="shrink-0 tabular-nums text-ink-muted">
                                {child.featureCount.toLocaleString("en-IE")}{" "}
                                {child.featureCount === 1 ? "plot" : "plots"} ·{" "}
                                {formatBytes(child.bytes)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        disabled
                        className="inline-flex items-center justify-center gap-2 rounded-sm bg-ink px-4 py-2.5 text-xs font-semibold text-white opacity-70"
                      >
                        <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          Download Clean Batch (.zip ·{" "}
                          {splitOutput.children.length.toLocaleString("en-IE")}{" "}
                          {splitOutput.children.length === 1 ? "file" : "files"})
                        </span>
                      </button>
                      <button
                        type="button"
                        disabled
                        className="inline-flex items-center justify-center gap-2 rounded-sm border border-rule-strong bg-sheet px-4 py-2 text-xs font-semibold text-ink opacity-70"
                      >
                        <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          Download Rejection CSV (
                          {problemPlots.length.toLocaleString("en-IE")})
                        </span>
                      </button>
                      <button
                        type="button"
                        disabled
                        className="inline-flex items-center justify-center gap-2 rounded-sm border border-rule bg-sheet px-4 py-2 text-xs font-semibold text-ink-secondary opacity-70"
                      >
                        <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Print 1-Page Summary</span>
                      </button>
                    </div>
                  </div>
                </DemoLockedRegion>
              </div>
            </div>

            {/* Geometry & Diff Inspector Drawer */}
            {inspectedPair && (
              <EudrGeometryInspector
                beforePlot={inspectedPair.beforePlot}
                afterResult={inspectedPair.afterResult}
                onClose={() => setInspectedPlotId(null)}
              />
            )}

            {/* Plot Results: Filter Tabs + Responsive Mobile Cards + Sticky Desktop Table */}
            <div className="min-w-0 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  className="inline-flex flex-wrap gap-0.5 rounded-sm border border-rule bg-paper p-0.5"
                  role="group"
                  aria-label="Filter plots by status"
                >
                  {(
                    [
                      [
                        "all",
                        `All (${validation.summary.totalPlots.toLocaleString("en-IE")})`,
                      ],
                      [
                        "blocked",
                        `Blocked (${validation.summary.blockedCount.toLocaleString("en-IE")})`,
                      ],
                      [
                        "fixable",
                        `Fixable (${validation.summary.fixableCount.toLocaleString("en-IE")})`,
                      ],
                      [
                        "passing",
                        `Passing (${validation.summary.passingCount.toLocaleString("en-IE")})`,
                      ],
                    ] as const
                  ).map(([tab, label]) => (
                    <button
                      key={tab}
                      type="button"
                      aria-pressed={filterTab === tab}
                      onClick={() => setFilterTab(tab)}
                      className={`rounded-sm px-3 py-1.5 font-mono text-xs font-medium tabular-nums transition-colors motion-reduce:transition-none cursor-pointer ${
                        filterTab === tab
                          ? "bg-ink text-white"
                          : "text-ink-secondary hover:text-ink"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <span className="font-mono text-[11px] text-ink-muted">
                  Click any row&apos;s Inspect button to preview SVG geometry &amp;
                  diff
                </span>
              </div>

              {filteredResults.length === 0 ? (
                <div className="rounded-sm border border-dashed border-rule-strong bg-paper/70 p-8 text-center">
                  <p className="text-sm font-semibold text-ink">
                    {validation.summary.totalPlots === 0
                      ? "No geolocation batch loaded"
                      : "No plots match this filter"}
                  </p>
                  <p className="mt-1 text-xs text-ink-secondary">
                    {validation.summary.totalPlots === 0
                      ? "Drop a .geojson/.kml/.csv file above or load our 9-plot synthetic sample."
                      : "Switch back to All plots to inspect the full batch."}
                  </p>
                  <div className="mt-4 flex justify-center gap-2">
                    {validation.summary.totalPlots === 0 ? (
                      <button
                        type="button"
                        onClick={() => handleLoadSample("geojson")}
                        className="rounded-sm bg-ink px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-ink-hover cursor-pointer"
                      >
                        Demo batch (9 plots)
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setFilterTab("all")}
                        className="rounded-sm border border-rule-strong bg-sheet px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-paper cursor-pointer"
                      >
                        Show All Plots
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  {/* Mobile Stacked Cards */}
                  <div className="space-y-3 md:hidden">
                    {filteredResults.map((res) => {
                      const riskTier = getCountryRiskTier(res.plot.producerCountry);
                      return (
                        <div
                          key={res.plot.id}
                          className="space-y-3 rounded-sm border border-rule bg-sheet p-4"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <PlotThumbSvg result={res} />
                              <div className="min-w-0">
                                <p className="truncate font-mono text-xs font-semibold text-ink">
                                  {res.plot.id} · {res.plot.rawGeometryType}
                                </p>
                                <p className="truncate text-xs font-medium text-ink-secondary">
                                  {res.plot.producerName || "(Missing ProducerName)"}
                                </p>
                                <p className="truncate font-mono text-[11px] text-ink-muted">
                                  {res.plot.producerCountry || "-"} ·{" "}
                                  {getCountryRiskLabel(riskTier)}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setInspectedPlotId(res.plot.id)}
                              className="inline-flex shrink-0 items-center gap-1 rounded-sm border border-rule-strong bg-paper px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-recessed cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Inspect</span>
                            </button>
                          </div>

                          {res.issues.length === 0 ? (
                            <p className="font-mono text-[11px] text-status-pass">
                              Schema &amp; 6-dec format check OK
                            </p>
                          ) : (
                            <ul className="space-y-1">
                              {res.issues.map((issue, i) => (
                                <li
                                  key={`${issue.code}-${i}`}
                                  className={`rounded-sm border px-2 py-1 text-[11px] leading-snug ${
                                    issue.severity === "blocked"
                                      ? "border-status-block-border bg-status-block-bg text-status-block"
                                      : issue.severity === "error"
                                        ? "border-status-fix-border bg-status-fix-bg text-status-fix"
                                        : "border-rule bg-paper text-ink-secondary"
                                  }`}
                                >
                                  <span className="font-mono font-semibold">
                                    [{issue.code}]
                                  </span>{" "}
                                  {issue.message}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop Sticky-Header Table */}
                  <div
                    tabIndex={0}
                    role="region"
                    aria-label="Validated EUDR plots table"
                    className="cv-table-scroll hidden max-h-[540px] overflow-auto rounded-sm border border-rule md:block"
                  >
                    <table className="w-full text-left text-xs">
                      <thead className="sticky top-0 z-10 border-b border-rule bg-recessed font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted">
                        <tr>
                          <th scope="col" className="px-4 py-2.5 font-semibold">Shape / Plot</th>
                          <th scope="col" className="px-4 py-2.5 font-semibold">
                            Producer / 2025/1093 Risk
                          </th>
                          <th scope="col" className="px-4 py-2.5 font-semibold">Geometry</th>
                          <th scope="col" className="px-4 py-2.5 font-semibold">Status</th>
                          <th scope="col" className="px-4 py-2.5 font-semibold">Diagnostics</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-rule-subtle bg-sheet">
                        {filteredResults.map((res) => {
                          const riskTier = getCountryRiskTier(
                            res.plot.producerCountry,
                          );
                          return (
                            <tr
                              key={res.plot.id}
                              className="align-top transition-colors hover:bg-paper/60"
                            >
                              <td className="px-4 py-3">
                                <div className="flex items-start gap-3">
                                  <PlotThumbSvg result={res} />
                                  <div className="space-y-1">
                                    <div className="font-mono font-semibold text-ink">
                                      {res.plot.id}
                                    </div>
                                    <div className="text-[11px] text-ink-muted">
                                      {res.plot.productionPlace ||
                                        "(No ProductionPlace)"}
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => setInspectedPlotId(res.plot.id)}
                                      className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-accent hover:text-accent-hover hover:underline cursor-pointer"
                                    >
                                      <Eye className="h-3 w-3" aria-hidden="true" />
                                      <span>Inspect &amp; diff</span>
                                    </button>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-ink-secondary">
                                <div className="font-medium text-ink">
                                  {res.plot.producerName || "(Missing ProducerName)"}
                                </div>
                                <div className="mt-1 flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                                  <span className="text-ink-muted">
                                    {res.plot.producerCountry || "-"}
                                  </span>
                                  <span
                                    className={`rounded-sm border px-1.5 py-0.5 text-[10px] font-semibold ${
                                      riskTier === "HIGH"
                                        ? "border-status-block-border bg-status-block-bg text-status-block"
                                        : riskTier === "STANDARD"
                                          ? "border-status-fix-border bg-status-fix-bg text-status-fix"
                                          : riskTier === "LOW"
                                            ? "border-status-pass-border bg-status-pass-bg text-status-pass"
                                            : "border-rule bg-recessed text-ink-secondary"
                                    }`}
                                  >
                                    {getCountryRiskLabel(riskTier)}
                                  </span>
                                </div>
                                <div className="mt-1 font-mono text-[11px] tabular-nums text-ink-muted">
                                  Area:{" "}
                                  {res.plot.areaNum !== null
                                    ? `${res.plot.areaNum} ha`
                                    : res.plot.hadInvalidArea
                                      ? "invalid"
                                      : "omitted"}
                                  {res.computedAreaHa !== null
                                    ? ` (calc ~${res.computedAreaHa.toFixed(1)} ha)`
                                    : ""}
                                </div>
                              </td>
                              <td className="px-4 py-3 font-mono text-ink-secondary">
                                <div className="text-ink">
                                  {res.plot.rawGeometryType}
                                </div>
                                <div className="text-[11px] tabular-nums text-ink-muted">
                                  {res.vertexCount.toLocaleString("en-IE")}{" "}
                                  {res.vertexCount === 1 ? "pt" : "pts"}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                {res.status === "passing" ? (
                                  <span className="inline-flex items-center gap-1 rounded-sm border border-status-pass-border bg-status-pass-bg px-2 py-0.5 font-mono text-[11px] font-semibold text-status-pass">
                                    <CheckCircle2
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                    Passing
                                  </span>
                                ) : res.status === "fixable" ? (
                                  <span className="inline-flex items-center gap-1 rounded-sm border border-status-fix-border bg-status-fix-bg px-2 py-0.5 font-mono text-[11px] font-semibold text-status-fix">
                                    <AlertTriangle
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                    Fixable
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 rounded-sm border border-status-block-border bg-status-block-bg px-2 py-0.5 font-mono text-[11px] font-semibold text-status-block">
                                    <Ban className="h-3 w-3" aria-hidden="true" />
                                    Blocked
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                {res.issues.length === 0 ? (
                                  <span className="font-mono text-[11px] text-status-pass">
                                    Schema &amp; 6-dec format check OK
                                  </span>
                                ) : (
                                  <ul className="space-y-1">
                                    {res.issues.map((issue, i) => (
                                      <li
                                        key={`${issue.code}-${i}`}
                                        className={`rounded-sm border px-2 py-1 text-[11px] leading-snug ${
                                          issue.severity === "blocked"
                                            ? "border-status-block-border bg-status-block-bg text-status-block"
                                            : issue.severity === "error"
                                              ? "border-status-fix-border bg-status-fix-bg text-status-fix"
                                              : "border-rule bg-paper text-ink-secondary"
                                        }`}
                                      >
                                        <span className="font-mono font-semibold">
                                          [{issue.code}]
                                        </span>{" "}
                                        {issue.message}
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>

            {/* Per-Supplier Fix Email + SOAP V4 & TARIC */}
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="min-w-0 space-y-3 rounded-sm border border-rule bg-paper/70 p-5 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-ink">
                      Per-Supplier Fix-Request Email (Zero Cross-Supplier Leak)
                    </h2>
                    <p className="text-[11px] text-ink-muted">
                      Scoped to one producer at a time so suppliers never see rival
                      farms.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled
                    className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-sm border border-rule bg-recessed px-3 py-1.5 font-mono text-[11px] font-medium text-ink-muted opacity-85"
                  >
                    <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>Copy Supplier Fix Email</span>
                  </button>
                </div>

                {problemProducers.length > 0 && (
                  <select
                    value={activeProducerFilter}
                    onChange={(e) => setProducerEmailFilter(e.target.value)}
                    aria-label="Select supplier for fix-request email"
                    className="w-full rounded-sm border border-rule-strong bg-sheet px-3 py-1.5 text-xs font-medium text-ink"
                  >
                    {problemProducers.map((prod) => (
                      <option key={prod} value={prod}>
                        Supplier: {prod}
                      </option>
                    ))}
                    {problemProducers.length > 1 && (
                      <option value="__ALL_INTERNAL__">
                        Internal Summary Only (All{" "}
                        {problemProducers.length.toLocaleString("en-IE")} Suppliers)
                      </option>
                    )}
                  </select>
                )}

                <pre className="overflow-x-auto whitespace-pre-wrap rounded-sm border border-rule bg-sheet p-3.5 font-mono text-[11px] leading-relaxed text-ink">
                  {rejectionEmailHeader}
                </pre>

                <DemoLockedRegion
                  compact
                  title="Automated Fix Emails & SOAP V4 XML"
                  description="Full per-supplier fix emails and TRACES NT groupReference envelopes unlock on deployed portals."
                  ctaHref="#demo-teardown"
                  ctaLabel="Request Full Teardown"
                >
                  <div className="space-y-3">
                    {rejectionEmailBody && (
                      <pre className="max-h-40 overflow-hidden whitespace-pre-wrap rounded-sm border border-rule bg-sheet p-3.5 font-mono text-[11px] leading-relaxed text-ink">
                        {rejectionEmailBody}
                      </pre>
                    )}

                    <div className="space-y-1.5 border-t border-rule pt-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-mono text-[11px] font-semibold text-ink">
                            TRACES NT SOAP V4 groupReference Payload (2026/1565)
                          </p>
                          <p className="break-all font-mono text-[10px] text-brass">
                            Illustrative envelope; confirm against live{" "}
                            EUDRDueDiligenceStatementServiceV4?wsdl
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled
                          className="inline-flex shrink-0 cursor-not-allowed items-center gap-1.5 rounded-sm border border-rule bg-recessed px-2.5 py-1 font-mono text-[11px] font-medium text-ink-muted opacity-85"
                        >
                          <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>Copy XML</span>
                        </button>
                      </div>
                      <pre className="overflow-hidden rounded-sm border border-obsidian-rule bg-obsidian p-3 font-mono text-[10px] leading-relaxed text-obsidian-ink">
                        {soapGroupSnippet}
                      </pre>
                    </div>
                  </div>
                </DemoLockedRegion>
              </div>

              <div className="min-w-0 rounded-sm border border-rule bg-sheet p-5 lg:col-span-5">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-rule pb-2">
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                      Public EU Customs Reference
                    </p>
                    <h2 className="mt-0.5 text-sm font-semibold text-ink">
                      TARIC EUDR Document Codes (All 11)
                    </h2>
                  </div>
                  <Link
                    href="/eudr/taric-checker/"
                    className="font-mono text-[11px] font-semibold text-accent hover:text-accent-hover hover:underline"
                  >
                    Code Checker &rarr;
                  </Link>
                </div>
                <div
                  tabIndex={0}
                  role="region"
                  aria-label="TARIC EUDR document codes"
                  className="cv-table-scroll mt-2 max-h-72 overflow-y-auto"
                >
                  <table className="w-full text-left text-xs">
                    <thead className="sr-only">
                      <tr>
                        <th scope="col">TARIC Code</th>
                        <th scope="col">Description</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-rule-subtle">
                      {TARIC_CODES.map(([code, desc]) => (
                        <tr key={code}>
                          <th
                            scope="row"
                            className="w-16 py-1.5 pr-3 text-left font-mono font-semibold"
                          >
                            <Link
                              href={`/eudr/taric/${code.toLowerCase()}/`}
                              className="text-accent hover:text-accent-hover hover:underline"
                            >
                              {code}
                            </Link>
                          </th>
                          <td className="py-1.5 text-ink-secondary">{desc}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-2.5 border-t border-rule-subtle pt-2 text-[11px] text-ink-muted">
                  Statutory public EU codes (confirm final applicability with
                  national customs authorities).
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-rule bg-sheet px-4 py-3 text-xs text-ink-secondary">
              <div className="min-w-0">
                <p className="font-semibold text-ink">
                  Share aggregate checks only (zero GPS or plot IDs)
                </p>
                <p className="mt-0.5 text-[11px] text-ink-muted">
                  Copies counts and statutory issue flags only so our team can
                  review your file type without receiving supplier coordinates.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard
                    ?.writeText(diagnosticSummary)
                    .then(() => {
                      setActionMessage(
                        "Copied zero-data diagnostic summary (counts and flags only).",
                      );
                    })
                    .catch(() => {
                      setActionMessage(
                        "Clipboard unavailable; summary pre-filled in the teardown drawer below.",
                      );
                    });
                }}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-3 py-1.5 font-mono text-[11px] font-semibold text-ink transition-colors hover:bg-recessed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Zero-Data Diagnostic Summary</span>
              </button>
            </div>

            <div className="flex items-start gap-2.5 rounded-sm border border-status-fix-border bg-status-fix-bg/70 p-4 text-xs text-ink-secondary">
              <ShieldAlert
                className="mt-0.5 h-4 w-4 shrink-0 text-status-fix"
                aria-hidden="true"
              />
              <p>
                Technical format pre-flight tool only; not a legal or
                deforestation-free verification. The client firm remains responsible
                for TRACES NT filings and Art. 2(40) legality.
              </p>
            </div>
          </div>
        </div>

        {/* Zero-Data Teardown Drawer */}
        <DemoTeardownDrawer
          id="demo-teardown"
          module="eudr"
          firmName={cleanFirmParam || undefined}
          diagnosticSummary={diagnosticSummary}
        />

        {/* Bottom CTA */}
        <div className="flex flex-col items-start justify-between gap-4 rounded-md border border-obsidian-rule bg-obsidian p-6 text-obsidian-ink sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-brass-light">
              Self-Hosted Source Ownership
            </p>
            <h2 className="mt-1 font-display text-xl font-medium text-obsidian-ink">
              Deploy this workbench branded on your firm&apos;s domain.
            </h2>
            <p className="mt-1 text-sm text-obsidian-muted">
              Delivered in 5 business days for €
              {siteConfig.pricing.portal.toLocaleString("en-IE")} once
              (introductory rate; std {siteConfig.pricing.portalStandardRange})
              with 100% source ownership, or test one anonymized supplier file
              in a free 15-minute sample-file review first.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href={`/scope/?tier=portal&mods=eudr${scopeFirmSuffix}`}
              className="inline-flex items-center gap-2 rounded-sm border border-obsidian-rule bg-obsidian-raised px-4 py-2.5 text-xs font-semibold text-obsidian-ink transition-colors hover:border-obsidian-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
            >
              <span>Estimate Portal Scope</span>
            </Link>
            <Link
              href="#demo-teardown"
              className="inline-flex items-center gap-2 rounded-sm bg-sheet px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
            >
              <span>Free 3-Min File Teardown</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      <div className="no-print">
        <RegulatorySourcesDrawer domain="eudr" />
      </div>

      <EudrSummaryPrintSheet
        brandName={displayBrand}
        domainLabel={displayDomain}
        fileName={fileName}
        typeMode={typeMode}
        totalPlots={validation.summary.totalPlots}
        passingCount={validation.summary.passingCount}
        fixableCount={validation.summary.fixableCount}
        blockedCount={validation.summary.blockedCount}
        exportableBytes={exportablePassingBytes}
        rawBytes={rawBytes}
        hasMixedLowRisk={hasMixedLowRisk}
        riskCounts={riskCounts}
        childFiles={splitOutput.children}
        problemRows={problemRows}
      />
    </div>
  );
}
