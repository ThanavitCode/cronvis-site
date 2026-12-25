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
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Info,
  Lock,
  Plus,
  RotateCcw,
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
  buildWhiteLabelQuery,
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
import { PpwrAnnexPreview } from "@/components/PpwrAnnexPreview";
import { RegulatorySourcesDrawer } from "@/components/RegulatorySourcesDrawer";
import { PPWR_PRESETS } from "@/lib/ppwr/presets";
import {
  PPWR_LEGISLATION_OPTIONS,
  PPWR_STANDARDS_OPTIONS,
  type BomComponent,
  type DestinationMs,
  type PackagingLevel,
  type PackagingMaterial,
  type PfasMethod,
  type PpwrFormState,
  type PpwrRole,
  type ProductContactCategory,
} from "@/lib/ppwr/types";

type RightTab = "checks" | "draft" | "export";

const RIGHT_TAB_ORDER: readonly RightTab[] = ["checks", "draft", "export"];

const INPUT_CLS =
  "w-full rounded-sm border border-rule-strong bg-sheet px-2.5 py-1.5 text-xs text-ink placeholder:text-ink-muted transition-colors motion-reduce:transition-none focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30";

const INPUT_MONO_CLS =
  "w-full rounded-sm border border-rule-strong bg-sheet px-2.5 py-1.5 font-mono text-xs text-ink placeholder:text-ink-muted transition-colors motion-reduce:transition-none focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30";

const SELECT_CLS =
  "w-full rounded-sm border border-rule-strong bg-sheet px-2.5 py-1.5 text-xs text-ink transition-colors motion-reduce:transition-none focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30";

const INPUT_PREVIEW_DISABLED_CLS =
  "w-full cursor-not-allowed rounded-sm border border-rule bg-paper/80 px-2.5 py-1.5 text-xs text-ink-secondary opacity-85";

const INPUT_MONO_PREVIEW_DISABLED_CLS =
  "w-full cursor-not-allowed rounded-sm border border-rule bg-paper/80 px-2.5 py-1.5 font-mono text-xs text-ink-secondary opacity-85";

const SELECT_PREVIEW_DISABLED_CLS =
  "w-full cursor-not-allowed rounded-sm border border-rule bg-paper/80 px-2.5 py-1.5 text-xs text-ink-secondary opacity-85";

function formatMass(grams: number): string {
  const safe = Number.isFinite(grams) ? Math.max(0, grams) : 0;
  return safe.toLocaleString("en-IE", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}

function escapeCsv(val: string): string {
  const safe = /^[=+\-@\t\r]/.test(val) ? `'${val}` : val;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function isRealValue(val: string): boolean {
  const trimmed = val.trim();
  if (!trimmed) return false;
  if (/^\[.*\]$/.test(trimmed)) return false;
  return true;
}

interface PpwrUrlParamsState {
  brand: string;
  color: string;
  cleanPreview: boolean;
  tab: string;
}

const EMPTY_PPWR_URL_PARAMS: PpwrUrlParamsState = {
  brand: "",
  color: "",
  cleanPreview: false,
  tab: "",
};

function PpwrUrlParamSync({
  onSync,
}: {
  onSync: (params: PpwrUrlParamsState) => void;
}) {
  const searchParams = useSearchParams();
  const brand = sanitizeBrandName(searchParams.get("brand"));
  const color =
    sanitizeHexColor(searchParams.get("color")) ||
    parseLegacyPresetColor(searchParams.get("preset"));
  const cleanPreview = searchParams.get("preview") === "clean";
  const tab = (searchParams.get("tab") ?? "").trim().toLowerCase();

  useEffect(() => {
    onSync({ brand, color, cleanPreview, tab });
  }, [brand, color, cleanPreview, tab, onSync]);

  return null;
}

export function PpwrPackApp() {
  const [urlParams, setUrlParams] = useState<PpwrUrlParamsState>(
    EMPTY_PPWR_URL_PARAMS,
  );
  const appliedTabRef = useRef<string>("");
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

  const wlQuery = buildWhiteLabelQuery(customBrand, customColor);
  const eudrHref = wlQuery
    ? `/demos/eudr-preflight/?${wlQuery}`
    : "/demos/eudr-preflight/";
  const cleanFirmParam = sanitizeBrandName(customBrand);
  const scopeFirmSuffix = cleanFirmParam
    ? `&firm=${encodeURIComponent(cleanFirmParam)}`
    : "";

  const [logoDataUrl, setLogoDataUrl] = useState<string>("");

  const [form, setForm] = useState<PpwrFormState>(PPWR_PRESETS[0].state);
  const [activePresetId, setActivePresetId] = useState<string>(PPWR_PRESETS[0].id);
  const [isModified, setIsModified] = useState<boolean>(false);
  const [rightTab, setRightTab] = useState<RightTab>("checks");
  const [toastMessage, setToastMessage] = useState<string>("");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleUrlSync = useCallback((next: PpwrUrlParamsState) => {
    setUrlParams((prev) =>
      prev.brand === next.brand &&
      prev.color === next.color &&
      prev.cleanPreview === next.cleanPreview &&
      prev.tab === next.tab
        ? prev
        : next,
    );
    if (
      (next.tab === "draft" || next.tab === "export" || next.tab === "checks") &&
      next.tab !== appliedTabRef.current
    ) {
      appliedTabRef.current = next.tab;
      setRightTab(next.tab);
    }
  }, []);

  const displayBrand = customBrand.trim() || DEFAULT_WHITE_LABEL.brandName;
  const displayDomain = deriveBrandDomain(
    customBrand,
    DEFAULT_WHITE_LABEL.domainLabel,
  );
  const effectiveHeaderBg = customColor || DEFAULT_WHITE_LABEL.headerBg;
  const hasCustomHeaderColor =
    Boolean(customColor) && customColor !== DEFAULT_WHITE_LABEL.headerBg;
  const headerText = getContrastText(effectiveHeaderBg);
  const isLightHeader = headerText === "#171614";
  const headerSubtextColor = isLightHeader
    ? "rgba(23, 22, 20, 0.85)"
    : "rgba(241, 239, 233, 0.9)";
  const headerPillBg = isLightHeader
    ? "rgba(23, 22, 20, 0.08)"
    : "rgba(255, 255, 255, 0.12)";
  const headerPillBorder = isLightHeader
    ? "rgba(23, 22, 20, 0.32)"
    : "rgba(255, 255, 255, 0.3)";
  const initialsBg = hasCustomHeaderColor
    ? isLightHeader
      ? "#171614"
      : "#FFFFFF"
    : DEFAULT_WHITE_LABEL.accentBg;
  const initialsText = hasCustomHeaderColor
    ? isLightHeader
      ? "#FCFBF8"
      : "#171614"
    : getContrastText(DEFAULT_WHITE_LABEL.accentBg);
  const initials = getBrandInitials(displayBrand);

  const isArt15Manufacturer =
    form.role === "own-brand" || form.role === "generic-stock-direct";

  function patchForm(patch: Partial<PpwrFormState>) {
    setIsModified(true);
    setForm((prev) => ({ ...prev, ...patch }));
  }

  const derived = useMemo(() => {
    const totalMassGrams = form.components.reduce(
      (sum, c) => sum + (Number.isFinite(c.massGrams) ? Math.max(0, c.massGrams) : 0),
      0,
    );

    const hasEudrWoodOrVirginPaper =
      form.shippedEmptyToEu &&
      form.components.some(
        (c) =>
          c.material === "wood-4415" || c.material === "virgin-paper-48",
      );

    const hasRecycled100OnlyPaper =
      form.shippedEmptyToEu &&
      !hasEudrWoodOrVirginPaper &&
      form.components.some((c) => c.material === "recycled-paper-100");

    const hasFoodContactPaper =
      form.contactCategory === "food-contact" &&
      form.components.some(
        (c) =>
          c.material === "virgin-paper-48" || c.material === "recycled-paper-100",
      );

    const hmNumeric = Number(form.heavyMetalsSumMgKg);
    const hmExceedsCap =
      form.heavyMetalsDerogation === "none" &&
      form.heavyMetalsSumMgKg.trim() !== "" &&
      Number.isFinite(hmNumeric) &&
      hmNumeric > 100;

    const tfNumeric = Number(form.totalFluorineMgKg);
    const tfOver50 =
      form.pfasMethod === "tf-over-50" ||
      (form.totalFluorineMgKg.trim() !== "" &&
        Number.isFinite(tfNumeric) &&
        tfNumeric > 50);

    const art14Incomplete =
      form.art14Claim.trim().length > 0 && form.art14Scope === "none";

    const retentionYears = form.reusable ? 10 : 5;

    const languageRule = !isArt15Manufacturer
      ? `Art. 16 Supplier Track: Deliver technical pack in a language easily understood by the EU manufacturer (${form.manufacturerName || "buyer"}; Art. 39(2) governs the buyer's DoC).`
      : form.destinationMs === "DE"
        ? "DE (§ 62 VerpackDG): English or German accepted on file; German translation required within 10 calendar days on authority request."
        : form.destinationMs === "SE"
          ? "SE (SFS 2022:1274): Swedish or English accepted."
          : form.destinationMs === "FI"
            ? "FI (unverified local default): Finnish and/or Swedish expected (confirm local placement/making-available rules)."
            : form.destinationMs === "FR"
              ? "FR (unverified local default): French DoC expected; Triman & Info-tri sorting labels remain mandatory (distinct from Art. 12(9))."
              : form.destinationMs === "IT"
                ? "IT (unverified local default): Italian DoC expected; D.Lgs. 116/2020 (Art. 219(5) Dec 97/129/EC coding) remains mandatory until Art. 12(1) EU labels take effect."
                : form.destinationMs === "NL"
                  ? "NL (unverified local default): Dutch (English often accepted B2B until ILT requests Dutch within 10 calendar days)."
                  : form.destinationMs === "OTHER"
                    ? "Other EU MS: Provide DoC in the official language(s) required by the Member State where made available (Art. 39(2))."
                    : `${form.destinationMs} (unverified local default): Local Member State language expected.`;

    const missingFields: { id: string; label: string; locked?: boolean }[] = [];
    if (!isRealValue(form.skuId)) missingFields.push({ id: "ppwr-sku", label: "SKU ID" });
    if (!isRealValue(form.packagingFamily)) {
      missingFields.push({ id: "ppwr-family", label: "Packaging family" });
    }
    if (!isRealValue(form.manufacturerName) || !isRealValue(form.manufacturerAddress)) {
      missingFields.push({ id: "ppwr-mfg-name", label: "Manufacturer details" });
    }
    if (!isArt15Manufacturer && !isRealValue(form.supplierName)) {
      missingFields.push({ id: "ppwr-sup-name", label: "OEM supplier name" });
    }
    if (!form.d2cDistanceSeller && !isRealValue(form.importerName)) {
      missingFields.push({ id: "ppwr-imp-name", label: "EU importer name" });
    }
    if (form.components.length === 0) {
      missingFields.push({ id: "ppwr-bom", label: "BOM layer" });
    }
    if (!isRealValue(form.heavyMetalsReportRef)) {
      missingFields.push({
        id: "ppwr-hm-ref",
        label: "Heavy metals ref",
        locked: true,
      });
    }
    if (
      form.contactCategory === "food-contact" &&
      (form.pfasMethod === "none" || !isRealValue(form.pfasReportRef))
    ) {
      missingFields.push({
        id: "ppwr-pfas-ref",
        label: "Food-contact PFAS ref",
        locked: true,
      });
    }
    if (isArt15Manufacturer && !isRealValue(form.signerName)) {
      missingFields.push({
        id: "ppwr-signer-name",
        label: "Authorized officer name",
        locked: true,
      });
    }

    const totalChecks =
      5 +
      (!isArt15Manufacturer ? 1 : 0) +
      (!form.d2cDistanceSeller ? 1 : 0) +
      (form.contactCategory === "food-contact" ? 1 : 0) +
      (isArt15Manufacturer ? 1 : 0);
    const completedCount = Math.max(0, totalChecks - missingFields.length);
    const completionPct = Math.round((completedCount / totalChecks) * 100);

    return {
      totalMassGrams,
      hasEudrWoodOrVirginPaper,
      hasRecycled100OnlyPaper,
      hasFoodContactPaper,
      hmExceedsCap,
      tfOver50,
      art14Incomplete,
      retentionYears,
      languageRule,
      missingFields,
      completedCount,
      totalChecks,
      completionPct,
    };
  }, [form, isArt15Manufacturer]);

  const ppwrDiagnosticSummary = useMemo(() => {
    const flags = [
      derived.hasEudrWoodOrVirginPaper ? "eudr_empty_packaging_overlap" : "",
      derived.hmExceedsCap ? "heavy_metals_over_100" : "",
      derived.tfOver50 ? "total_fluorine_over_50" : "",
      derived.art14Incomplete ? "art14_incomplete" : "",
      form.d2cDistanceSeller ? "d2c_epr_ar_required" : "",
    ].filter(Boolean);
    return [
      `PPWR zero-data summary: role=${isArt15Manufacturer ? "art15" : "art16"}`,
      `level=${form.packagingLevel}`,
      `contact=${form.contactCategory}`,
      `destination=${form.destinationMs}`,
      `components=${form.components.length}`,
      `checks=${derived.completedCount}/${derived.totalChecks}`,
      `retention_yr=${derived.retentionYears}`,
      `flags=${flags.length > 0 ? flags.join(",") : "none"}`,
    ].join(" | ");
  }, [derived, form.packagingLevel, form.contactCategory, form.destinationMs, form.components.length, form.d2cDistanceSeller, isArt15Manufacturer]);

  const jsonPreviewText = useMemo(() => {
    const exportedData = {
      ...form,
      annexViiRef: form.annexViiRef,
      eprRegId: form.eprRegId,
      art45ArContact: form.d2cDistanceSeller ? form.art45ArContact : "",
      ...(isArt15Manufacturer
        ? {}
        : {
            docNumber: "",
            issuePlace: "",
            issueDate: "",
            signerName: "",
            signerTitle: "",
          }),
      ...(form.d2cDistanceSeller
        ? {
            importerName: "",
            importerAddress: "",
            importerEmail: "",
          }
        : {}),
    };

    const payload = {
      statusBanner: "DRAFT INPUT PACK: NOT A COMPLIANCE VERDICT",
      generatedBy: `${displayBrand} (Client-Side Browser Export)`,
      legalNotice: `No CE marking is affixed pursuant to Regulation (EU) 2025/40. Retention: ${derived.retentionYears} years; produce within 10 calendar days on authority request.`,
      track: isArt15Manufacturer
        ? "Track A: Art. 15 Manufacturer (Annex VII + Unsigned Annex VIII Draft)"
        : "Track B: Art. 16 Supplier Pack (No Factory-Signed DoC)",
      eudrEmptyWoodPaperAlert: derived.hasEudrWoodOrVirginPaper,
      totalEmptyWeightGrams: Number(derived.totalMassGrams.toFixed(2)),
      data: exportedData,
    };
    return JSON.stringify(payload, null, 2);
  }, [form, isArt15Manufacturer, displayBrand, derived]);

  const csvPreviewText = useMemo(() => {
    const header = [
      "StatusBanner",
      "SKU_ID",
      "DocNumber",
      "PackagingFamily",
      "PackagingLevel",
      "Track",
      "Destination_MS",
      "Contact_Category",
      "Reusable_10yr",
      "D2C_EPR_AR",
      "Manufacturer",
      "OEM_Supplier",
      "EU_Importer",
      "Dimensions_mm",
      "Batch_Traceability",
      "Shipped_Empty_EU",
      "EUDR_Empty_WoodPaper_Alert",
      "Component_Name",
      "Material",
      "Mass_g",
      "Ink_Adhesive",
      "HM_Ref",
      "HM_Sum_mg_kg",
      "HM_Derogation",
      "PFAS_Method",
      "TF_mg_kg",
      "PFAS_Ref",
      "PCR_Pct",
      "PCR_CertRef",
      "Art14_Claim",
      "Art14_Scope",
      "Printed_GreenDot_Flag",
      "Legislation",
      "Standards",
      "Retention_Years",
      "AnnexVII_Ref",
      "Manufacturer_Address",
      "Supplier_Address",
      "Importer_Address",
      "Art17_AR_Note",
      "National_EPR_Reg_ID",
      "D2C_Art45_AR_Contact",
    ];
    const track = isArt15Manufacturer ? "Art. 15 Manufacturer" : "Art. 16 Supplier";
    const rows = (
      form.components.length
        ? form.components
        : [
            {
              id: "empty",
              name: "",
              material: "mono-pe-pp" as PackagingMaterial,
              massGrams: 0,
              inkOrAdhesive: "",
            },
          ]
    ).map((comp) => [
      "DRAFT INPUT PACK: NOT A COMPLIANCE VERDICT",
      form.skuId,
      isArt15Manufacturer ? form.docNumber : "",
      form.packagingFamily,
      form.packagingLevel,
      track,
      form.destinationMs,
      form.contactCategory,
      form.reusable ? "YES" : "NO",
      form.d2cDistanceSeller ? "YES" : "NO",
      `${form.manufacturerName} (${form.manufacturerEmail})`,
      isArt15Manufacturer ? "" : `${form.supplierName} (${form.supplierEmail})`,
      form.d2cDistanceSeller ? "" : `${form.importerName} (${form.importerEmail})`,
      form.dimensionsMm,
      form.batchTraceFormat,
      form.shippedEmptyToEu ? "YES" : "NO",
      derived.hasEudrWoodOrVirginPaper ? "IN_EUDR_SCOPE" : "NO",
      comp.name,
      comp.material,
      String(comp.massGrams),
      comp.inkOrAdhesive,
      form.heavyMetalsReportRef,
      form.heavyMetalsSumMgKg,
      form.heavyMetalsDerogation,
      form.pfasMethod,
      form.totalFluorineMgKg,
      form.pfasReportRef,
      form.pcrPercent,
      form.pcrCertRef,
      form.art14Claim,
      form.art14Scope,
      form.hasPrintedGreenDot ? "REMOVE_OR_QR_BY_12_FEB_2027" : "NO",
      form.selectedLegislation.join("; "),
      form.selectedStandards.join("; "),
      String(derived.retentionYears),
      form.annexViiRef,
      form.manufacturerAddress,
      isArt15Manufacturer ? "" : form.supplierAddress,
      form.d2cDistanceSeller ? "" : form.importerAddress,
      form.art17ArNote,
      form.eprRegId,
      form.d2cDistanceSeller ? form.art45ArContact : "",
    ]);
    return (
      "\uFEFF" +
      [header, ...rows]
        .map((r) => r.map((cell) => escapeCsv(cell)).join(","))
        .join("\r\n")
    );
  }, [form, isArt15Manufacturer, derived]);

  function loadPreset(id: string) {
    const found = PPWR_PRESETS.find((p) => p.id === id);
    if (!found) return;
    setForm(found.state);
    setActivePresetId(found.id);
    setIsModified(false);
    setToastMessage(`Loaded scenario: ${found.label}`);
  }

  function updateComponent(id: string, patch: Partial<BomComponent>) {
    setIsModified(true);
    setForm((prev) => ({
      ...prev,
      components: prev.components.map((c) =>
        c.id === id ? { ...c, ...patch } : c,
      ),
    }));
  }

  function addComponent() {
    setIsModified(true);
    setForm((prev) => ({
      ...prev,
      components: [
        ...prev.components,
        {
          id: `c-${Date.now()}`,
          name: "Secondary label / closure",
          material: "mono-pe-pp",
          massGrams: 1.5,
          inkOrAdhesive: "Acrylic adhesive",
        },
      ],
    }));
  }

  function removeComponent(id: string) {
    setIsModified(true);
    setForm((prev) => ({
      ...prev,
      components: prev.components.filter((c) => c.id !== id),
    }));
  }

  function toggleArrayField(
    field: "selectedLegislation" | "selectedStandards",
    val: string,
  ) {
    setIsModified(true);
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].includes(val)
        ? prev[field].filter((item) => item !== val)
        : [...prev[field], val],
    }));
  }

  function handleRightTabKeyDown(
    e: KeyboardEvent<HTMLButtonElement>,
    idx: number,
  ) {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") {
      nextIdx = (idx + 1) % RIGHT_TAB_ORDER.length;
    } else if (e.key === "ArrowLeft") {
      nextIdx = (idx - 1 + RIGHT_TAB_ORDER.length) % RIGHT_TAB_ORDER.length;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = RIGHT_TAB_ORDER.length - 1;
    }
    if (nextIdx !== null) {
      e.preventDefault();
      setRightTab(RIGHT_TAB_ORDER[nextIdx]);
      tabRefs.current[nextIdx]?.focus();
    }
  }

  function jumpToField(id: string) {
    const el = document.getElementById(id);
    if (el) {
      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "center",
      });
      el.focus({ preventScroll: true });
    }
  }

  const trackSlug = isArt15Manufacturer ? "annexVIII-draft" : "art16-pack";

  const truncatedJsonPreview = useMemo(() => {
    const lines = jsonPreviewText.split("\n");
    if (lines.length <= 15) return jsonPreviewText;
    return `${lines.slice(0, 15).join("\n")}\n  "data": { /* ... truncated in demo preview ... */ }\n}`;
  }, [jsonPreviewText]);

  const truncatedCsvPreview = useMemo(() => {
    const lines = csvPreviewText.replace(/^\uFEFF/, "").split("\r\n");
    return lines
      .slice(0, 3)
      .map((line) => (line.length > 165 ? `${line.slice(0, 165)}, ...` : line))
      .join("\n");
  }, [csvPreviewText]);

  return (
    <div className="space-y-6 print:space-y-0">
      <Suspense fallback={null}>
        <PpwrUrlParamSync onSync={handleUrlSync} />
      </Suspense>
      <SpecimenAndPreviewBar
        module="ppwr"
        defaultBrand={customBrand}
        defaultColor={customColor}
      />

      {/* Docked White-Label Bar + Portal Frame */}
      <div>
        <div className="no-print [&>*:first-child]:rounded-t-md [&>*:first-child]:rounded-b-none [&>*:first-child]:border-b-0 [&>*:first-child]:shadow-none">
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
            routePath="/demos/ppwr-pack/"
            cleanPreview={cleanPreview}
          />
        </div>

        {/* Main Portal Frame (overflow-x-clip keeps sticky working!) */}
        <div className="overflow-x-clip rounded-t-none rounded-b-md border border-rule bg-sheet print:rounded-none print:border-0 print:bg-transparent">
          {/* Branded Portal Header (auto-contrast for light & dark customColor) */}
          <div
            className="no-print flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 sm:px-6"
            style={{
              backgroundColor: effectiveHeaderBg,
              color: headerText,
              borderBottomColor: headerPillBorder,
            }}
          >
            <div className="flex min-w-0 items-center gap-3">
              {logoDataUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={logoDataUrl}
                  alt={`${displayBrand} logo`}
                  className="h-8 w-8 shrink-0 rounded-sm border bg-white object-contain p-0.5"
                  style={{ borderColor: headerPillBorder }}
                />
              ) : (
                <span
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border font-mono text-xs font-bold"
                  style={{
                    backgroundColor: initialsBg,
                    color: initialsText,
                    borderColor: headerPillBorder,
                  }}
                >
                  {initials}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold" style={{ color: headerText }}>
                  {displayBrand}
                </p>
                <p
                  className="truncate font-mono text-[11px]"
                  style={{ color: headerSubtextColor }}
                >
                  {displayDomain} · PPWR Art. 16 &amp; Annex VIII Intake
                </p>
              </div>
            </div>
            <div
              className="inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 font-mono text-[10.5px] font-medium"
              style={{
                backgroundColor: headerPillBg,
                borderColor: headerPillBorder,
                color: headerText,
              }}
            >
              <span
                className="cv-live-dot shrink-0"
                style={{
                  backgroundColor: isLightHeader ? "#145339" : "#34D399",
                }}
                aria-hidden="true"
              />
              <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>Client-side only · Zero upload</span>
            </div>
          </div>

          {/* Docked Scenario Toolbar */}
          <div className="no-print flex flex-wrap items-center justify-between gap-2.5 border-b border-rule bg-paper/75 px-4 py-2 sm:px-6 xl:flex-nowrap">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5 xl:flex-nowrap">
              <span className="mr-1 shrink-0 font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                Scenario:
              </span>
              {PPWR_PRESETS.map((p) => {
                const active = activePresetId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    title={p.label}
                    aria-pressed={active}
                    onClick={() => loadPreset(p.id)}
                    className={`whitespace-nowrap rounded-sm border px-2.5 py-1 text-[11px] transition-colors motion-reduce:transition-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 ${
                      active
                        ? "border-accent bg-accent-soft font-semibold text-accent"
                        : "border-rule bg-sheet font-medium text-ink-secondary hover:border-rule-strong hover:text-ink"
                    }`}
                  >
                    {p.shortLabel}
                  </button>
                );
              })}
              {isModified && (
                <span className="shrink-0 whitespace-nowrap rounded-sm border border-status-fix-border bg-status-fix-bg px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-status-fix">
                  Modified
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => loadPreset(activePresetId)}
              aria-label="Reset current scenario"
              title="Reset current scenario"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm px-2 py-1 text-xs font-medium text-ink-secondary transition-colors hover:bg-recessed hover:text-ink cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>

          {toastMessage && (
            <div className="no-print border-b border-rule-subtle bg-status-pass-bg/60 px-4 py-1.5 sm:px-6">
              <p className="font-mono text-[11px] text-status-pass" role="status">
                {toastMessage}
              </p>
            </div>
          )}

          {/* I1 <10 min Readiness Scorecard Banner */}
          <div className="no-print flex flex-col gap-3 border-b border-rule bg-accent-soft/45 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-0.5 text-xs">
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.09em] text-accent">
                PPWR Readiness Scorecard · 12 Feb 2027 Cliff
              </p>
              <p className="text-ink">
                <strong className="font-semibold">
                  Art. 12(9):{" "}
                  {form.hasPrintedGreenDot
                    ? "Action Due (Green Dot)"
                    : "Clear"}
                </strong>{" "}
                ·{" "}
                <strong className="font-semibold">
                  PFAS Art. 5(5):{" "}
                  {form.contactCategory === "food-contact"
                    ? "Cap Active"
                    : "N/A"}
                </strong>{" "}
                ·{" "}
                <strong className="font-semibold tabular-nums">
                  Annex VIII: {derived.completedCount}/{derived.totalChecks} (
                  {derived.completionPct}%)
                </strong>
              </p>
              <p className="text-[11px] text-ink-muted">
                24h PPWR Rescue (€1,490, up to 10 SKUs) credits 100% toward
                Dual/Fast-Track/Std within 30d (capped at €950 on €1,490 Intro
                Single).
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <Link
                href="/ppwr/art-12-9-checker/"
                className="inline-flex items-center gap-1.5 rounded-sm border border-accent/45 bg-sheet px-3 py-1.5 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-sheet focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span>Art. 12(9) &amp; QR Checker</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </Link>
              <Link
                href="/#book"
                className="inline-flex items-center gap-1.5 rounded-sm bg-ink px-3 py-1.5 text-xs font-semibold text-sheet transition-colors hover:bg-ink-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span>24h PPWR Rescue (€1,490)</span>
              </Link>
              <Link
                href={`/scope/?mods=ppwr${scopeFirmSuffix}`}
                className="inline-flex items-center gap-1.5 rounded-sm border border-rule-strong bg-sheet px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-recessed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span>5-Day Portal (€1,490)</span>
              </Link>
            </div>
          </div>

          <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-12 lg:items-start lg:gap-8 print:block print:p-0">
            {/* Left Form: Hairline 01–04 Left-Gutter Sections (Hidden on Print) */}
            <div className="no-print min-w-0 divide-y divide-rule lg:col-span-6">
              {/* 01. Role, ID & Entities */}
              <section className="grid gap-3 pb-6 pt-1 md:grid-cols-[2.25rem_minmax(0,1fr)] md:gap-x-4">
                <div className="flex items-baseline gap-2.5 md:block">
                  <span
                    aria-hidden="true"
                    className="font-mono text-xs font-semibold tabular-nums tracking-[0.08em] text-brass"
                  >
                    01
                  </span>
                  <h2 className="text-sm font-semibold text-ink md:hidden">
                    Legal Role, Packaging ID &amp; Economic Operators
                  </h2>
                </div>
                <div className="min-w-0 space-y-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="hidden text-sm font-semibold text-ink md:block">
                      Legal Role, Packaging ID &amp; Economic Operators
                    </h2>
                    <span className="font-mono text-[10px] text-ink-muted">
                      1 file per SKU/family · Not centrally filed (Art. 39(5))
                    </span>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 sm:items-end">
                    <label className="flex min-w-0 flex-col gap-1 text-xs">
                      <span className="font-medium text-ink-secondary">
                        Packaging / SKU ID
                      </span>
                      <input
                        id="ppwr-sku"
                        type="text"
                        value={form.skuId}
                        onChange={(e) => patchForm({ skuId: e.target.value })}
                        className={INPUT_MONO_CLS}
                      />
                    </label>

                    <label className="flex min-w-0 flex-col gap-1 text-xs">
                      <span className="font-medium text-ink-secondary">
                        Packaging Family Description
                      </span>
                      <input
                        id="ppwr-family"
                        type="text"
                        value={form.packagingFamily}
                        onChange={(e) =>
                          patchForm({ packagingFamily: e.target.value })
                        }
                        className={INPUT_CLS}
                      />
                    </label>

                    <label className="flex min-w-0 flex-col gap-1 text-xs">
                      <span className="font-medium text-ink-secondary">
                        Packaging Role (Art. 3(1)(13) / Art. 16)
                      </span>
                      <select
                        value={form.role}
                        onChange={(e) =>
                          patchForm({ role: e.target.value as PpwrRole })
                        }
                        className={SELECT_CLS}
                      >
                        <option value="own-brand">
                          Own-Brand Exporter (Art. 15 Mfg)
                        </option>
                        <option value="generic-stock-direct">
                          Generic Stock Shipped Direct to EU (Art. 15 Mfg)
                        </option>
                        <option value="oem-private-label">
                          Private-Label / OEM Factory (Art. 16 Supplier)
                        </option>
                        <option value="custom-converter">
                          Custom Packaging Converter (Art. 16 Supplier)
                        </option>
                      </select>
                    </label>

                    <label className="flex min-w-0 flex-col gap-1 text-xs">
                      <span className="font-medium text-ink-secondary">
                        Packaging Level
                      </span>
                      <select
                        value={form.packagingLevel}
                        onChange={(e) =>
                          patchForm({
                            packagingLevel: e.target.value as PackagingLevel,
                          })
                        }
                        className={SELECT_CLS}
                      >
                        <option value="sales">Sales (Primary)</option>
                        <option value="grouped">
                          Grouped (Secondary; 50% void cap 2030 · Art. 24)
                        </option>
                        <option value="transport">
                          Transport (Tertiary; Art. 12(1) exempt; 50% void cap 2030 · Art. 24)
                        </option>
                        <option value="e-commerce">
                          E-Commerce (50% void cap 2030 · Art. 24)
                        </option>
                      </select>
                    </label>

                    <label className="flex min-w-0 flex-col gap-1 text-xs">
                      <span className="font-medium text-ink-secondary">
                        Product Contact Class
                      </span>
                      <select
                        value={form.contactCategory}
                        onChange={(e) =>
                          patchForm({
                            contactCategory: e.target
                              .value as ProductContactCategory,
                          })
                        }
                        className={SELECT_CLS}
                      >
                        <option value="food-contact">Food-contact packaging</option>
                        <option value="cosmetics">
                          Cosmetics packaging (non-ingestible)
                        </option>
                        <option value="general">General / non-contact</option>
                      </select>
                    </label>

                    <label className="flex min-w-0 flex-col gap-1 text-xs">
                      <span className="font-medium text-ink-secondary">
                        Primary EU Destination
                      </span>
                      <select
                        value={form.destinationMs}
                        onChange={(e) =>
                          patchForm({
                            destinationMs: e.target.value as DestinationMs,
                          })
                        }
                        className={SELECT_CLS}
                      >
                        <option value="DE">Germany (DE)</option>
                        <option value="SE">Sweden (SE)</option>
                        <option value="FI">Finland (FI)</option>
                        <option value="FR">France (FR)</option>
                        <option value="NL">Netherlands (NL)</option>
                        <option value="IT">Italy (IT)</option>
                        <option value="ES">Spain (ES)</option>
                        <option value="PL">Poland (PL)</option>
                        <option value="OTHER">Other EU Member State</option>
                      </select>
                    </label>

                    <label className="flex min-w-0 flex-col gap-1 text-xs">
                      <span className="font-medium text-ink-secondary">
                        Dimensions (mm)
                      </span>
                      <input
                        type="text"
                        value={form.dimensionsMm}
                        onChange={(e) =>
                          patchForm({ dimensionsMm: e.target.value })
                        }
                        className={INPUT_MONO_CLS}
                      />
                    </label>

                    <label className="flex min-w-0 flex-col gap-1 text-xs">
                      <span className="font-medium text-ink-secondary">
                        Batch / Lot Traceability (Art. 15(5))
                      </span>
                      <input
                        type="text"
                        value={form.batchTraceFormat}
                        onChange={(e) =>
                          patchForm({ batchTraceFormat: e.target.value })
                        }
                        className={INPUT_CLS}
                      />
                    </label>

                    <label className="flex min-w-0 flex-col gap-1 text-xs">
                      <span className="font-medium text-ink-secondary">
                        Annex VII Tech File Ref (TF-...)
                      </span>
                      <input
                        id="ppwr-annex-vii-ref"
                        type="text"
                        value={form.annexViiRef}
                        onChange={(e) =>
                          patchForm({ annexViiRef: e.target.value })
                        }
                        placeholder="e.g. TF-SKU-2026-01 (v1.0)"
                        className={INPUT_MONO_CLS}
                      />
                    </label>

                    <label className="flex min-w-0 flex-col gap-1 text-xs">
                      <span className="font-medium text-ink-secondary">
                        National EPR Registration ID (optional)
                      </span>
                      <input
                        id="ppwr-epr-reg-id"
                        type="text"
                        value={form.eprRegId}
                        onChange={(e) => patchForm({ eprRegId: e.target.value })}
                        placeholder="e.g. LUCID-DE-... / FR UIN"
                        className={INPUT_MONO_CLS}
                      />
                    </label>
                  </div>

                  {/* Economic Operators */}
                  <div className="space-y-2.5 border-t border-rule-subtle pt-3.5">
                    <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.07em] text-ink-muted">
                      Manufacturer (Art. 15) · Importer (Art. 18)
                      {!isArt15Manufacturer ? " · Supplier (Art. 16)" : ""}
                    </p>

                    <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
                      <input
                        id="ppwr-mfg-name"
                        type="text"
                        value={form.manufacturerName}
                        onChange={(e) =>
                          patchForm({ manufacturerName: e.target.value })
                        }
                        placeholder="Legal manufacturer name"
                        aria-label="Manufacturer name"
                        className={INPUT_CLS}
                      />
                      <input
                        type="text"
                        value={form.manufacturerAddress}
                        onChange={(e) =>
                          patchForm({ manufacturerAddress: e.target.value })
                        }
                        placeholder="Manufacturer postal address"
                        aria-label="Manufacturer address"
                        className={INPUT_CLS}
                      />
                      <input
                        type="email"
                        value={form.manufacturerEmail}
                        onChange={(e) =>
                          patchForm({ manufacturerEmail: e.target.value })
                        }
                        placeholder="Manufacturer email"
                        aria-label="Manufacturer email"
                        className={`${INPUT_CLS} lg:col-span-2 xl:col-span-1`}
                      />
                    </div>

                    {!isArt15Manufacturer && (
                      <div className="grid gap-2 border-l-2 border-accent pl-2.5 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
                        <input
                          id="ppwr-sup-name"
                          type="text"
                          value={form.supplierName}
                          onChange={(e) =>
                            patchForm({ supplierName: e.target.value })
                          }
                          placeholder="Art. 16 OEM supplier name"
                          aria-label="OEM supplier name"
                          className={INPUT_CLS}
                        />
                        <input
                          type="text"
                          value={form.supplierAddress}
                          onChange={(e) =>
                            patchForm({ supplierAddress: e.target.value })
                          }
                          placeholder="OEM supplier address"
                          aria-label="OEM supplier address"
                          className={INPUT_CLS}
                        />
                        <input
                          type="email"
                          value={form.supplierEmail}
                          onChange={(e) =>
                            patchForm({ supplierEmail: e.target.value })
                          }
                          placeholder="OEM supplier email"
                          aria-label="OEM supplier email"
                          className={`${INPUT_CLS} lg:col-span-2 xl:col-span-1`}
                        />
                      </div>
                    )}

                    {!form.d2cDistanceSeller ? (
                      <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
                        <input
                          id="ppwr-imp-name"
                          type="text"
                          value={form.importerName}
                          onChange={(e) =>
                            patchForm({ importerName: e.target.value })
                          }
                          placeholder="EU importer legal name"
                          aria-label="EU importer name"
                          className={INPUT_CLS}
                        />
                        <input
                          type="text"
                          value={form.importerAddress}
                          onChange={(e) =>
                            patchForm({ importerAddress: e.target.value })
                          }
                          placeholder="EU importer postal address"
                          aria-label="EU importer address"
                          className={INPUT_CLS}
                        />
                        <input
                          type="email"
                          value={form.importerEmail}
                          onChange={(e) =>
                            patchForm({ importerEmail: e.target.value })
                          }
                          placeholder="EU importer electronic contact"
                          aria-label="EU importer email"
                          className={`${INPUT_CLS} lg:col-span-2 xl:col-span-1`}
                        />
                      </div>
                    ) : (
                      <label className="block space-y-1 border-l-2 border-accent pl-2.5 text-xs">
                        <span className="font-medium text-ink-secondary">
                          Art. 45(3) D2C EPR AR Contact
                        </span>
                        <input
                          id="ppwr-art45-ar"
                          type="text"
                          value={form.art45ArContact}
                          onChange={(e) =>
                            patchForm({ art45ArContact: e.target.value })
                          }
                          placeholder="Per-Member-State EPR Authorised Rep name, address & email"
                          className={INPUT_CLS}
                        />
                      </label>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-xs">
                    <label className="inline-flex items-center gap-2 text-ink cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.shippedEmptyToEu}
                        onChange={(e) =>
                          patchForm({ shippedEmptyToEu: e.target.checked })
                        }
                        className="h-4 w-4 rounded-sm accent-ink"
                      />
                      <span>Shipped empty direct to EU</span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-ink cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.reusable}
                        onChange={(e) =>
                          patchForm({ reusable: e.target.checked })
                        }
                        className="h-4 w-4 rounded-sm accent-ink"
                      />
                      <span>Reusable packaging (10-yr retention)</span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-ink cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.d2cDistanceSeller}
                        onChange={(e) =>
                          patchForm({ d2cDistanceSeller: e.target.checked })
                        }
                        className="h-4 w-4 rounded-sm accent-ink"
                      />
                      <span>Direct non-EU D2C seller (Art. 45(3) EPR AR)</span>
                    </label>
                  </div>
                </div>
              </section>

              {/* 02. BOM Layers */}
              <section
                id="ppwr-bom"
                className="grid gap-3 py-6 md:grid-cols-[2.25rem_minmax(0,1fr)] md:gap-x-4"
              >
                <div className="flex items-baseline gap-2.5 md:block">
                  <span
                    aria-hidden="true"
                    className="font-mono text-xs font-semibold tabular-nums tracking-[0.08em] text-brass"
                  >
                    02
                  </span>
                  <h2 className="text-sm font-semibold text-ink md:hidden">
                    Layer-by-Layer Materials
                  </h2>
                </div>
                <div className="min-w-0 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h2 className="hidden text-sm font-semibold text-ink md:block">
                        Layer-by-Layer Materials
                      </h2>
                      <span className="font-mono text-[11px] font-medium tabular-nums text-ink-muted">
                        Total: {formatMass(derived.totalMassGrams)} g
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={addComponent}
                      className="inline-flex items-center gap-1 rounded-sm border border-rule-strong bg-paper px-2.5 py-1 text-xs font-semibold text-ink transition-colors hover:bg-recessed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add layer</span>
                    </button>
                  </div>

                  <div className="divide-y divide-rule-subtle border-t border-b border-rule">
                    {form.components.length === 0 ? (
                      <p className="py-4 text-center font-mono text-xs text-ink-muted">
                        No packaging layers added yet.
                      </p>
                    ) : (
                      form.components.map((comp) => (
                        <div
                          key={comp.id}
                          className="grid gap-2 py-3 sm:grid-cols-12"
                        >
                          <input
                            type="text"
                            value={comp.name}
                            onChange={(e) =>
                              updateComponent(comp.id, { name: e.target.value })
                            }
                            placeholder="Layer / component name"
                            aria-label="Component name"
                            className={`${INPUT_CLS} sm:col-span-5`}
                          />
                          <select
                            value={comp.material}
                            onChange={(e) =>
                              updateComponent(comp.id, {
                                material: e.target.value as PackagingMaterial,
                              })
                            }
                            aria-label="Component material"
                            className={`${SELECT_CLS} sm:col-span-4`}
                          >
                            <option value="mono-pe-pp">Mono PE / PP</option>
                            <option value="pet">PET</option>
                            <option value="multilayer-plastic">
                              Multilayer plastic
                            </option>
                            <option value="glass">Glass</option>
                            <option value="metal-alu">Metal / Aluminium</option>
                            <option value="virgin-paper-48">
                              Virgin/mixed paper (Ch. 48)
                            </option>
                            <option value="wood-4415">
                              Wood packaging (CN 4415)
                            </option>
                            <option value="recycled-paper-100">
                              100% recycled paper/fiber
                            </option>
                          </select>
                          <div className="flex items-center gap-1.5 sm:col-span-3">
                            <input
                              type="number"
                              min="0"
                              step="0.1"
                              inputMode="decimal"
                              value={comp.massGrams}
                              onChange={(e) =>
                                updateComponent(comp.id, {
                                  massGrams: Math.max(
                                    0,
                                    Number(e.target.value) || 0,
                                  ),
                                })
                              }
                              aria-label="Mass in grams"
                              className={`${INPUT_MONO_CLS} tabular-nums`}
                            />
                            <span className="font-mono text-[11px] text-ink-muted">
                              g
                            </span>
                            <button
                              type="button"
                              onClick={() => removeComponent(comp.id)}
                              aria-label="Remove layer"
                              className="rounded-sm p-1 text-ink-muted transition-colors hover:bg-status-block-bg hover:text-status-block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          <input
                            type="text"
                            value={comp.inkOrAdhesive}
                            onChange={(e) =>
                              updateComponent(comp.id, {
                                inkOrAdhesive: e.target.value,
                              })
                            }
                            placeholder="Inks, adhesives, coatings (Art. 5(4) applies across all components)"
                            aria-label="Component inks or adhesives"
                            className="w-full rounded-sm border border-rule bg-paper/60 px-2.5 py-1.5 text-[11px] text-ink placeholder:text-ink-muted transition-colors focus-visible:border-accent focus-visible:bg-sheet focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 sm:col-span-12"
                          />
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </section>

              {/* 03. Substance, Circularity, Art. 14 & Art. 12(9) */}
              <section className="grid gap-3 py-6 md:grid-cols-[2.25rem_minmax(0,1fr)] md:gap-x-4">
                <div className="flex items-baseline gap-2.5 md:block">
                  <span
                    aria-hidden="true"
                    className="font-mono text-xs font-semibold tabular-nums tracking-[0.08em] text-brass"
                  >
                    03
                  </span>
                  <h2 className="text-sm font-semibold text-ink md:hidden">
                    Substance Test Refs, Circularity, Art. 14 &amp; Art. 12(9)
                  </h2>
                </div>
                <div className="min-w-0 space-y-4">
                  <h2 className="hidden text-sm font-semibold text-ink md:block">
                    Substance Test Refs, Circularity, Art. 14 Claims &amp; Art.
                    12(9)
                  </h2>

                  {/* Read-only teaser row: Heavy Metals (Art. 5(4)) */}
                  <div className="space-y-2.5 rounded-sm border border-rule-subtle bg-paper/45 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.07em] text-ink-muted">
                        Art. 5(4) Heavy Metals (≤100 mg/kg)
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-sm border border-rule bg-sheet px-2 py-0.5 font-mono text-[9.5px] font-medium text-ink-muted">
                        <Lock className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                        <span>Read-only demo preview</span>
                      </span>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-12">
                      <label className="space-y-1 text-xs sm:col-span-5">
                        <span className="font-medium text-ink-secondary">
                          Heavy Metals Lab Ref (Pb+Cd+Hg+Cr(VI))
                        </span>
                        <input
                          id="ppwr-hm-ref"
                          type="text"
                          value={form.heavyMetalsReportRef}
                          disabled
                          readOnly
                          className={INPUT_PREVIEW_DISABLED_CLS}
                        />
                      </label>

                      <label className="space-y-1 text-xs sm:col-span-3">
                        <span className="font-medium text-ink-secondary">
                          Measured Sum (mg/kg)
                        </span>
                        <input
                          type="number"
                          min="0"
                          step="0.1"
                          inputMode="decimal"
                          value={form.heavyMetalsSumMgKg}
                          disabled
                          readOnly
                          placeholder="e.g. 12.4"
                          className={`${INPUT_MONO_PREVIEW_DISABLED_CLS} tabular-nums`}
                        />
                      </label>

                      <label className="space-y-1 text-xs sm:col-span-4">
                        <span className="font-medium text-ink-secondary">
                          Derogation (Art. 70(3))
                        </span>
                        <select
                          value={form.heavyMetalsDerogation}
                          disabled
                          className={SELECT_PREVIEW_DISABLED_CLS}
                        >
                          <option value="none">None (≤100 mg/kg cap)</option>
                          <option value="glass-2001-171">
                            Dec 2001/171/EC (Recycled glass &gt;100 mg/kg)
                          </option>
                          <option value="crates-2009-292">
                            Dec 2009/292/EC (Closed-loop plastic crates/pallets)
                          </option>
                        </select>
                      </label>
                    </div>
                  </div>

                  {/* Locked Region: PFAS Art. 5(5), Circularity, Art. 14, Art. 12(9) & Annex VIII Matrices */}
                  <DemoLockedRegion
                    title="PFAS Art. 5(5), Art. 14 & Annex VIII Matrices"
                    description="Interactive chemical thresholds, Art. 12(9) artwork checks, and harmonized standards unlock on your deployed portal."
                    ctaHref={`/scope/?mods=ppwr${scopeFirmSuffix}`}
                    ctaLabel="Scope Full PPWR Portal"
                  >
                    <div className="space-y-4">
                      <div className="grid gap-3 sm:grid-cols-3">
                        <label className="space-y-1 text-xs sm:col-span-2">
                          <span className="font-medium text-ink-secondary">
                            PFAS / Fluorine Method (Art. 5(5) + OJ C/2026/3084)
                          </span>
                          <select
                            value={form.pfasMethod}
                            onChange={(e) =>
                              patchForm({ pfasMethod: e.target.value as PfasMethod })
                            }
                            className={SELECT_CLS}
                          >
                            <option value="none">Not applicable / not supplied</option>
                            <option value="tf-cic-under-50">
                              Step 1: Total Fluorine &lt;50 mg/kg C-IC (non-binding screen)
                            </option>
                            <option value="tf-over-50">
                              Total Fluorine &gt;50 mg/kg (requires REACH-actor PFAS vs non-PFAS proof)
                            </option>
                            <option value="pyrolysis-gcms-step2">
                              Step 2: Pyrolysis-GC/MS (&lt;50 mg organic F/kg screen)
                            </option>
                            <option value="targeted-lcms-en17681">
                              Step 3: Targeted PFAS LC-MS/MS (adapted EN 17681-1:2025)
                            </option>
                            <option value="dtop-and-tf">
                              Direct TOP + Total Fluorine (checks 25/250 ppb &amp; 50 ppm; record results)
                            </option>
                            <option value="supplier-non-use">
                              Supplier non-use declaration (non-food / supporting)
                            </option>
                          </select>
                        </label>

                        <label className="space-y-1 text-xs sm:col-span-2">
                          <span className="font-medium text-ink-secondary">
                            PFAS / Lab Report Reference
                          </span>
                          <input
                            id="ppwr-pfas-ref"
                            type="text"
                            value={form.pfasReportRef}
                            onChange={(e) =>
                              patchForm({ pfasReportRef: e.target.value })
                            }
                            className={INPUT_CLS}
                          />
                        </label>

                        <label className="space-y-1 text-xs">
                          <span className="font-medium text-ink-secondary">
                            Total Fluorine (mg/kg)
                          </span>
                          <input
                            type="number"
                            min="0"
                            step="0.1"
                            inputMode="decimal"
                            value={form.totalFluorineMgKg}
                            onChange={(e) =>
                              patchForm({ totalFluorineMgKg: e.target.value })
                            }
                            placeholder="e.g. 8.2"
                            className={`${INPUT_MONO_CLS} tabular-nums`}
                          />
                        </label>

                        <div className="flex items-start gap-2 rounded-sm border-l-2 border-accent bg-accent-soft/60 px-3 py-2 text-[11px] leading-relaxed text-ink sm:col-span-3">
                          <Info
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                            aria-hidden="true"
                          />
                          <p>
                            <strong className="font-semibold text-ink">
                              Why &ldquo;no PFAS added&rdquo; claims can still fail
                              testing:
                            </strong>{" "}
                            Polymer processing aids (PPAs), surface fluorination,
                            mold-release sprays, and recycled PCR feedstocks can
                            trigger ≥25/250 ppb or TF &gt;50 mg/kg.
                          </p>
                        </div>

                        {/* Circularity & Art. 14 */}
                        <label className="space-y-1 text-xs">
                          <span className="font-medium text-ink-secondary">
                            Plastic PCR % (2030 Art. 7)
                          </span>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={form.pcrPercent}
                            onChange={(e) =>
                              patchForm({ pcrPercent: e.target.value })
                            }
                            className={`${INPUT_MONO_CLS} tabular-nums`}
                          />
                        </label>

                        <label className="space-y-1 text-xs sm:col-span-2">
                          <span className="font-medium text-ink-secondary">
                            PCR Certificate / Mass-Balance Reference
                          </span>
                          <input
                            type="text"
                            value={form.pcrCertRef}
                            onChange={(e) =>
                              patchForm({ pcrCertRef: e.target.value })
                            }
                            placeholder="e.g. ISCC-PLUS-2026-..."
                            className={INPUT_CLS}
                          />
                        </label>

                        <label className="space-y-1 text-xs sm:col-span-2">
                          <span className="font-medium text-ink-secondary">
                            Art. 14 Environmental Claim (optional; must exceed legal
                            mins)
                          </span>
                          <input
                            type="text"
                            value={form.art14Claim}
                            onChange={(e) =>
                              patchForm({ art14Claim: e.target.value })
                            }
                            placeholder="Leave blank if no environmental claim on pack"
                            className={INPUT_CLS}
                          />
                        </label>

                        <label className="space-y-1 text-xs">
                          <span className="font-medium text-ink-secondary">
                            Art. 14 Claim Scope
                          </span>
                          <select
                            value={form.art14Scope}
                            onChange={(e) =>
                              patchForm({
                                art14Scope: e.target.value as
                                  | "none"
                                  | "unit"
                                  | "part"
                                  | "all",
                              })
                            }
                            className={SELECT_CLS}
                          >
                            <option value="none">No claim</option>
                            <option value="unit">Specific packaging unit</option>
                            <option value="part">Part / component only</option>
                            <option value="all">All packaging</option>
                          </select>
                        </label>
                      </div>

                      <label className="flex items-start gap-2.5 rounded-sm border border-status-fix-border bg-status-fix-bg px-3 py-2.5 text-xs font-medium text-status-fix">
                        <input
                          type="checkbox"
                          checked={form.hasPrintedGreenDot}
                          onChange={(e) =>
                            patchForm({ hasPrintedGreenDot: e.target.checked })
                          }
                          className="mt-0.5 h-4 w-4 rounded-sm accent-ink"
                        />
                        <span>
                          Artwork currently prints a standalone voluntary EPR symbol
                          (e.g. Green Dot)
                        </span>
                      </label>

                      {/* Split Pt 5 Legislation vs Pt 6 Standards */}
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                            Legislation (Annex VIII Pt 5)
                          </p>
                          <div className="space-y-1.5">
                            {PPWR_LEGISLATION_OPTIONS.map((leg) => {
                              const checked = form.selectedLegislation.includes(leg);
                              return (
                                <label
                                  key={leg}
                                  className={`flex items-start gap-2 rounded-sm border p-2 text-[11px] leading-snug ${
                                    checked
                                      ? "border-accent/45 bg-accent-soft/50 text-ink"
                                      : "border-rule bg-paper/45 text-ink-secondary"
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() =>
                                      toggleArrayField("selectedLegislation", leg)
                                    }
                                    className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-sm accent-ink"
                                  />
                                  <span>{leg}</span>
                                </label>
                              );
                            })}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                            Standards &amp; Specs (Annex VIII Pt 6)
                          </p>
                          <div className="space-y-1.5">
                            {PPWR_STANDARDS_OPTIONS.map((std) => {
                              const checked = form.selectedStandards.includes(std);
                              return (
                                <label
                                  key={std}
                                  className={`flex items-start gap-2 rounded-sm border p-2 text-[11px] leading-snug ${
                                    checked
                                      ? "border-accent/45 bg-accent-soft/50 text-ink"
                                      : "border-rule bg-paper/45 text-ink-secondary"
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() =>
                                      toggleArrayField("selectedStandards", std)
                                    }
                                    className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-sm accent-ink"
                                  />
                                  <span>{std}</span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </DemoLockedRegion>
                </div>
              </section>

              {/* 04. Annex VIII Draft Signature Block */}
              <section className="grid gap-3 pb-2 pt-6 md:grid-cols-[2.25rem_minmax(0,1fr)] md:gap-x-4">
                <div className="flex items-baseline gap-2.5 md:block">
                  <span
                    aria-hidden="true"
                    className="font-mono text-xs font-semibold tabular-nums tracking-[0.08em] text-brass"
                  >
                    04
                  </span>
                  <h2 className="text-sm font-semibold text-ink md:hidden">
                    Annex VIII Metadata &amp; Draft Signatory
                  </h2>
                </div>
                <div className="min-w-0 space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="hidden text-sm font-semibold text-ink md:block">
                      Annex VIII Metadata &amp; Draft Signatory
                    </h2>
                    <span className="font-mono text-[10px] text-ink-muted">
                      Pt 7 = N/A · No CE marking
                    </span>
                  </div>
                  {isArt15Manufacturer ? (
                    <DemoLockedRegion
                      compact
                      title="Annex VIII Signatory & Metadata"
                      description="Editable DoC numbering, Art. 17 AR fields, and signatory controls unlock on your firm's portal."
                      ctaHref={`/scope/?mods=ppwr${scopeFirmSuffix}`}
                      ctaLabel="Scope Full PPWR Portal"
                    >
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="space-y-1 text-xs">
                          <span className="font-medium text-ink-secondary">
                            DoC Number
                          </span>
                          <input
                            type="text"
                            value={form.docNumber}
                            onChange={(e) =>
                              patchForm({ docNumber: e.target.value })
                            }
                            className={INPUT_MONO_CLS}
                          />
                        </label>
                        <label className="space-y-1 text-xs">
                          <span className="font-medium text-ink-secondary">
                            Art. 17 Authorised Rep (optional)
                          </span>
                          <input
                            type="text"
                            value={form.art17ArNote}
                            onChange={(e) =>
                              patchForm({ art17ArNote: e.target.value })
                            }
                            className={INPUT_CLS}
                          />
                        </label>
                        <label className="space-y-1 text-xs">
                          <span className="font-medium text-ink-secondary">
                            Place of Issue
                          </span>
                          <input
                            type="text"
                            value={form.issuePlace}
                            onChange={(e) =>
                              patchForm({ issuePlace: e.target.value })
                            }
                            className={INPUT_CLS}
                          />
                        </label>
                        <label className="space-y-1 text-xs">
                          <span className="font-medium text-ink-secondary">
                            Date of Issue
                          </span>
                          <input
                            type="date"
                            value={form.issueDate}
                            onChange={(e) =>
                              patchForm({ issueDate: e.target.value })
                            }
                            className={INPUT_MONO_CLS}
                          />
                        </label>
                        <label className="space-y-1 text-xs">
                          <span className="font-medium text-ink-secondary">
                            Authorized Officer Name (unsigned draft)
                          </span>
                          <input
                            id="ppwr-signer-name"
                            type="text"
                            value={form.signerName}
                            onChange={(e) =>
                              patchForm({ signerName: e.target.value })
                            }
                            className={INPUT_CLS}
                          />
                        </label>
                        <label className="space-y-1 text-xs">
                          <span className="font-medium text-ink-secondary">
                            Function / Title
                          </span>
                          <input
                            type="text"
                            value={form.signerTitle}
                            onChange={(e) =>
                              patchForm({ signerTitle: e.target.value })
                            }
                            className={INPUT_CLS}
                          />
                        </label>
                      </div>
                    </DemoLockedRegion>
                  ) : (
                    <div className="rounded-sm border-l-2 border-accent bg-accent-soft/60 px-3 py-2.5 text-xs leading-relaxed text-ink">
                      <strong className="font-semibold">
                        Signature block locked (Art. 16 Supplier):
                      </strong>{" "}
                      Under PPWR Art. 3(1)(13) &amp; Art. 21, your EU brand/buyer
                      is the legal manufacturer and signs the Annex VIII DoC.
                      Export outputs an Art. 16 Supplier Pack and unsigned input
                      appendix only.
                    </div>
                  )}
                </div>
              </section>
            </div>

            {/* Right Panel: Sticky Checks / DIN A4 Sheet / JSON & CSV Preview */}
            <div
              id="export"
              className="min-w-0 scroll-mt-24 space-y-4 lg:sticky lg:top-20 lg:col-span-6 lg:self-start print:static print:col-span-12"
            >
              <div className="no-print space-y-3 rounded-md border border-rule bg-paper/70 p-3.5 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {rightTab !== "draft" ? (
                    <span className="rounded-sm bg-obsidian px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.09em] text-obsidian-ink">
                      DRAFT INPUT PACK: NOT A COMPLIANCE VERDICT
                    </span>
                  ) : (
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.09em] text-brass">
                      {isArt15Manufacturer
                        ? "Track A · Art. 15 Annex VIII Sheet"
                        : "Track B · Art. 16 Supplier Pack"}
                    </span>
                  )}
                  <span className="font-mono text-xs font-semibold tabular-nums text-ink">
                    {derived.completedCount}/{derived.totalChecks} (
                    {derived.completionPct}%)
                  </span>
                </div>

                {/* Completeness Bar */}
                <div className="h-1.5 overflow-hidden rounded-none bg-rule-subtle">
                  <div
                    className={`h-full transition-all motion-reduce:transition-none ${
                      derived.completionPct === 100
                        ? "bg-status-pass"
                        : "bg-accent"
                    }`}
                    style={{ width: `${derived.completionPct}%` }}
                  />
                </div>

                {derived.missingFields.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">
                      Missing:
                    </span>
                    {derived.missingFields.map((m) =>
                      m.locked ? (
                        <span
                          key={m.id}
                          className="inline-flex items-center gap-1 rounded-sm border border-rule bg-recessed px-2 py-0.5 font-mono text-[10px] font-medium text-ink-muted"
                        >
                          <Lock className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                          <span>{m.label} (locked in demo)</span>
                        </span>
                      ) : (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => jumpToField(m.id)}
                          className="rounded-sm border border-status-fix-border bg-status-fix-bg px-2 py-0.5 font-mono text-[10px] font-medium text-status-fix transition-colors hover:bg-status-fix-border/40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        >
                          {m.label} →
                        </button>
                      ),
                    )}
                  </div>
                )}

                {/* Right Panel W3C APG Tabs */}
                <div
                  className="grid grid-cols-3 gap-0.5 rounded-sm border border-rule bg-sheet p-0.5"
                  role="tablist"
                  aria-label="PPWR preview mode"
                >
                  {(
                    [
                      ["checks", "Checks"],
                      [
                        "draft",
                        isArt15Manufacturer
                          ? "Annex VIII Draft"
                          : "Art. 16 Pack",
                      ],
                      ["export", "JSON / CSV"],
                    ] as const
                  ).map(([tab, label], idx) => {
                    const active = rightTab === tab;
                    return (
                      <button
                        key={tab}
                        ref={(el) => {
                          tabRefs.current[idx] = el;
                        }}
                        id={`ppwr-tab-${tab}`}
                        type="button"
                        role="tab"
                        tabIndex={active ? 0 : -1}
                        aria-selected={active}
                        aria-controls={`ppwr-panel-${tab}`}
                        onClick={() => setRightTab(tab)}
                        onKeyDown={(e) => handleRightTabKeyDown(e, idx)}
                        className={`rounded-sm px-2 py-1.5 text-center text-xs font-semibold transition-colors motion-reduce:transition-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset ${
                          active
                            ? "bg-ink text-white"
                            : "text-ink-secondary hover:bg-paper hover:text-ink"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Recessed Warm-Paper Physical-Sheet Tray */}
              <div className="print-sheet relative overflow-hidden rounded-md border border-rule bg-recessed/70 p-3 sm:p-4 print:rounded-none print:border-0 print:bg-transparent print:p-0">
                <DemoWatermarkOverlay label="DEMO" sublabel="CRONVIS PREVIEW" />
                {/* On screen show selected tab; on print always render full Annex VIII / Art. 16 sheet */}
                <div
                  id="ppwr-panel-checks"
                  role="tabpanel"
                  aria-labelledby="ppwr-tab-checks"
                  tabIndex={0}
                  className={
                    rightTab === "checks"
                      ? "cv-panel-enter block print:hidden"
                      : "hidden"
                  }
                >
                  <div className="space-y-3 rounded-sm border border-rule bg-sheet p-4 text-xs">
                    <div className="border-b border-rule pb-3">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-brass">
                        Active Routing Track
                      </p>
                      <p className="mt-1 font-semibold text-ink">
                        {isArt15Manufacturer
                          ? "Track A: Art. 15 Manufacturer (Annex VII + Unsigned Annex VIII Draft)"
                          : "Track B: Art. 16 Supplier Pack (No Factory-Signed DoC)"}
                      </p>
                      <p className="mt-1 leading-relaxed text-ink-secondary">
                        Retention:{" "}
                        <strong className="font-semibold text-ink">
                          {derived.retentionYears} years
                        </strong>{" "}
                        · Produce within{" "}
                        <strong className="font-semibold text-ink">
                          10 calendar days
                        </strong>{" "}
                        on authority request ·{" "}
                        <strong className="font-semibold text-ink">
                          No CE marking
                        </strong>{" "}
                        (Recital 109) · No qualified e-signature mandated (Annex
                        VIII).
                      </p>
                    </div>

                    {form.role === "generic-stock-direct" &&
                      !form.shippedEmptyToEu && (
                        <div className="rounded-sm border border-status-fix-border bg-status-fix-bg p-3 leading-relaxed text-status-fix">
                          <strong className="font-semibold">Role Check:</strong>{" "}
                          Generic unbranded stock is normally Art. 15
                          Manufacturer when shipped empty direct to EU. If filled
                          locally before export, verify Own-Brand vs OEM role.
                        </div>
                      )}

                    {derived.hmExceedsCap && (
                      <div className="flex items-start gap-2 rounded-sm border border-status-block-border bg-status-block-bg p-3 leading-relaxed text-status-block">
                        <AlertTriangle
                          className="mt-0.5 h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <p>
                          <strong className="font-semibold">
                            Art. 5(4) Heavy Metals Alert:
                          </strong>{" "}
                          Reported sum ({form.heavyMetalsSumMgKg} mg/kg) exceeds
                          the 100 mg/kg per-component cap with no derogation
                          selected.
                        </p>
                      </div>
                    )}

                    {derived.hasEudrWoodOrVirginPaper && (
                      <div className="flex items-start gap-2 rounded-sm border border-status-block-border bg-status-block-bg p-3 text-status-block">
                        <AlertTriangle
                          className="mt-0.5 h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="font-semibold">
                            EUDR Scope Triggered (Empty CN 4415 Wood / Ch. 48
                            Paper)
                          </p>
                          <p className="mt-0.5 leading-relaxed">
                            Empty wood or non-100%-recycled paper/board shipped
                            directly to the EU is in EUDR scope (EU importer
                            needs DDS + GeoJSON). 100% recycled waste is exempt
                            via TARIC <code className="font-mono">Y133</code>.
                          </p>
                          <Link
                            href={eudrHref}
                            className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-status-block underline decoration-status-block/45 underline-offset-4 hover:decoration-status-block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                          >
                            Validate GeoJSON in EUDR Demo →
                          </Link>
                        </div>
                      </div>
                    )}

                    {derived.hasRecycled100OnlyPaper && (
                      <div className="rounded-sm border border-status-pass-border bg-status-pass-bg p-3 leading-relaxed text-status-pass">
                        <strong className="font-semibold">
                          TARIC Y133 Note:
                        </strong>{" "}
                        Empty paper/fiber is exempt from EUDR{" "}
                        <em>only if 100% exclusively</em> end-of-lifecycle
                        recycled waste (mixed virgin+recycled stays in scope).
                      </div>
                    )}

                    {form.contactCategory === "food-contact" ? (
                      <div className="rounded-sm border-l-2 border-accent bg-accent-soft/60 px-3 py-2.5 text-ink">
                        <p className="font-semibold text-ink">
                          Art. 5(5) Food-Contact PFAS Active (12 Aug 2026)
                        </p>
                        <p className="mt-0.5 leading-relaxed text-ink-secondary">
                          Caps: &lt;25 ppb single, &lt;250 ppb sum incl.
                          precursor degradation, &lt;50 ppm total PFAS. Total
                          Fluorine &lt;50 mg/kg is a non-binding Step-1 screen
                          (OJ C/2026/3084), not legal proof against 25/250 ppb.
                        </p>
                        {derived.tfOver50 && (
                          <p className="mt-1.5 rounded-sm border border-status-fix-border bg-status-fix-bg px-2 py-1 font-medium text-status-fix">
                            TF &gt; 50 mg/kg: REACH manufacturer/importer/downstream
                            user must hold proof upon request of PFAS vs non-PFAS
                            fluorine content.
                          </p>
                        )}
                        {derived.hasFoodContactPaper && (
                          <p className="mt-1 text-accent">
                            <strong className="font-semibold">
                              Paper FCM:
                            </strong>{" "}
                            Also verify REACH PFHxA Reg. (EU) 2024/2462 (live 10
                            Oct 2026).
                          </p>
                        )}
                      </div>
                    ) : form.contactCategory === "cosmetics" ? (
                      <div className="rounded-sm border-l-2 border-accent bg-accent-soft/60 px-3 py-2.5 text-ink">
                        <p className="font-semibold text-ink">
                          Cosmetics Rule: No Art. 5(5) Food-Contact PFAS Cap
                        </p>
                        <p className="mt-0.5 leading-relaxed text-ink-secondary">
                          Art. 5(5) excludes non-ingestible cosmetics packaging.
                          Check{" "}
                          <strong className="font-semibold text-ink">
                            REACH PFHxA Reg. (EU) 2024/2462
                          </strong>{" "}
                          (10 Oct 2026 for cosmetic formulas/paper FCM) &amp;
                          Reg. (EC) 1223/2009.
                        </p>
                      </div>
                    ) : null}

                    {derived.art14Incomplete && (
                      <div className="rounded-sm border border-status-fix-border bg-status-fix-bg p-3 leading-relaxed text-status-fix">
                        <strong className="font-semibold">
                          Art. 14 Claim Warning:
                        </strong>{" "}
                        Environmental claims are permitted only for performance
                        exceeding legal minimums and must specify unit, part, or
                        all packaging (with Annex VII proof).
                      </div>
                    )}

                    {form.hasPrintedGreenDot && (
                      <div className="flex items-start gap-2 rounded-sm border border-status-fix-border bg-status-fix-bg p-3 text-status-fix">
                        <AlertTriangle
                          className="mt-0.5 h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="font-semibold">
                            Art. 12(9) Artwork Action (12 Feb 2027)
                          </p>
                          <p className="mt-0.5 leading-relaxed">
                            Standalone printed voluntary EPR symbols (e.g. Green
                            Dot) end on new packs placed after 12 Feb 2027
                            (pre-12 Feb 2027 stock sells through). Delete the
                            optional mark (zero cost) or move to a single open
                            digital carrier (Art. 12(5)); Green Dot/DigiDot
                            requires a valid PRO license.
                          </p>
                          <Link
                            href="/ppwr/art-12-9-checker/"
                            className="mt-1.5 inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-status-fix underline decoration-status-fix/45 underline-offset-4 hover:decoration-status-fix"
                          >
                            Run Art. 12(9) Conflict &amp; GS1 QR Checker →
                          </Link>
                        </div>
                      </div>
                    )}

                    {form.d2cDistanceSeller && (
                      <div className="flex items-start gap-2 rounded-sm border-l-2 border-accent bg-accent-soft/60 px-3 py-2.5 text-ink">
                        <Info
                          className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                          aria-hidden="true"
                        />
                        <p className="leading-relaxed">
                          <strong className="font-semibold">
                            D2C EPR Producer:
                          </strong>{" "}
                          Non-EU distance sellers must appoint a per-Member-State
                          Art. 45(3) EPR Authorised Representative.
                        </p>
                      </div>
                    )}

                    <DemoLockedRegion
                      compact
                      title="Country-Specific Rule Matrix"
                      description="Member-State language mandates and traceability workflows unlock on your deployed portal."
                      ctaHref="#demo-teardown"
                      ctaLabel="Free 3-Min Teardown"
                    >
                      <div className="space-y-1.5 border-t border-rule pt-3 text-ink-secondary">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink">
                          Language, Traceability &amp; Corrective Action
                        </p>
                        <p className="leading-relaxed text-ink">
                          {derived.languageRule}
                        </p>
                        <p className="text-[11px] leading-relaxed">
                          <strong className="font-semibold text-ink">
                            Art. 15(6)/18(3):
                          </strong>{" "}
                          Print manufacturer &amp; importer contact on-pack first
                          (QR/accompanying doc fallback only if size/nature
                          prevents printing).
                        </p>
                        <p className="text-[11px] leading-relaxed">
                          <strong className="font-semibold text-ink">
                            Art. 15(8) Corrective Action:
                          </strong>{" "}
                          If packaging placed on the market is not in conformity
                          with this Regulation, manufacturers must immediately take
                          corrective measures (including withdrawal or recall where
                          appropriate) and notify authorities where a risk arises.
                        </p>
                      </div>
                    </DemoLockedRegion>

                    <div className="space-y-1.5 rounded-sm border border-rule bg-paper/70 px-3 py-2.5 text-[11px] leading-relaxed text-ink-secondary">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-brass">
                        Public Statutory Milestones (2027-2030 · Reg. (EU) 2025/40)
                      </p>
                      <p>
                        12 Feb 2027 (Art. 68 penalties &amp; Art. 12(9) artwork);
                        1 Jan 2028 (Art. 6 recyclability design acts due); Art.
                        12(1) harmonized sorting labels (24 mo post-act or 12 Aug
                        2028 latest); Art. 10(2) double-wall/false-bottom rules
                        apply 1 Jan 2030 (per OJ C/2026/3084); Art. 6 A/B/C
                        grades apply 1 Jan 2030 or 24 mo post-act (latest); Art.
                        7(1) plastic PCR (30% PET / 10% non-PET contact-sens. /
                        30% SUP / 35% other) applies 1 Jan 2030 or 3 yrs post-act
                        (latest).
                      </p>
                    </div>
                  </div>
                </div>

                <div
                  id="ppwr-panel-draft"
                  role="tabpanel"
                  aria-labelledby="ppwr-tab-draft"
                  tabIndex={0}
                  className={
                    rightTab === "draft"
                      ? "cv-panel-enter block"
                      : "hidden print:block"
                  }
                >
                  <PpwrAnnexPreview
                    form={form}
                    totalMassGrams={derived.totalMassGrams}
                    isArt15Manufacturer={isArt15Manufacturer}
                    retentionYears={derived.retentionYears}
                    languageRule={derived.languageRule}
                    brandName={displayBrand}
                    domainLabel={displayDomain}
                  />
                </div>

                <div
                  id="ppwr-panel-export"
                  role="tabpanel"
                  aria-labelledby="ppwr-tab-export"
                  tabIndex={0}
                  className={
                    rightTab === "export"
                      ? "cv-panel-enter block print:hidden"
                      : "hidden"
                  }
                >
                  <div className="space-y-3 rounded-sm border border-rule bg-sheet p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-xs font-semibold text-ink">
                        JSON Preview ({trackSlug})
                      </p>
                      <button
                        type="button"
                        disabled
                        className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-sm border border-rule bg-recessed px-2.5 py-1 font-mono text-[11px] font-medium text-ink-muted opacity-85"
                      >
                        <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>Copy Locked in Demo</span>
                      </button>
                    </div>
                    <div className="relative h-48 overflow-hidden rounded-sm border border-rule bg-paper">
                      <pre className="select-none p-3 font-mono text-[10px] leading-relaxed text-ink">
                        {truncatedJsonPreview}
                      </pre>
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-[54%] items-end justify-center bg-gradient-to-t from-paper via-paper/95 to-paper/20 px-3 pb-3 pt-6 backdrop-blur-[2px]">
                        <span className="inline-flex items-center gap-1.5 rounded-sm border border-rule-strong/60 bg-sheet/95 px-2.5 py-1 font-mono text-[10px] font-medium text-ink-secondary shadow-xs">
                          <Lock className="h-3 w-3 shrink-0 text-brass" aria-hidden="true" />
                          <span>
                            Demo schema truncated: full 42-column schema unlocks on your portal
                          </span>
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-xs font-semibold text-ink">
                        Flat CSV Preview (42 cols · Formula-Safe)
                      </p>
                      <button
                        type="button"
                        disabled
                        className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-sm border border-rule bg-recessed px-2.5 py-1 font-mono text-[11px] font-medium text-ink-muted opacity-85"
                      >
                        <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>Copy Locked in Demo</span>
                      </button>
                    </div>
                    <div className="relative h-36 overflow-hidden rounded-sm border border-rule bg-paper">
                      <pre className="select-none p-3 font-mono text-[10px] leading-relaxed text-ink">
                        {truncatedCsvPreview}
                      </pre>
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-[56%] items-end justify-center bg-gradient-to-t from-paper via-paper/95 to-paper/20 px-3 pb-3 pt-6 backdrop-blur-[2px]">
                        <span className="inline-flex items-center gap-1.5 rounded-sm border border-rule-strong/60 bg-sheet/95 px-2.5 py-1 font-mono text-[10px] font-medium text-ink-secondary shadow-xs">
                          <Lock className="h-3 w-3 shrink-0 text-brass" aria-hidden="true" />
                          <span>
                            Demo schema truncated: full 42-column schema unlocks on your portal
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Export Buttons (Locked in Demo Preview) */}
              <div className="no-print space-y-2.5 rounded-md border border-rule bg-sheet p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                    Export Structured Buyer-Portal Inputs
                  </p>
                  <span className="inline-flex items-center gap-1 rounded-sm border border-rule bg-paper px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-brass">
                    <Lock className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                    <span>Demo Locked</span>
                  </span>
                </div>
                <button
                  type="button"
                  disabled
                  className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-sm border border-rule bg-recessed/75 px-4 py-2.5 text-xs font-semibold text-ink-muted opacity-85"
                >
                  <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Download JSON (Locked in Demo)</span>
                </button>
                <div className="grid gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled
                    className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-sm border border-rule bg-recessed/75 px-3 py-2 text-xs font-semibold text-ink-muted opacity-85"
                  >
                    <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Download Flat CSV</span>
                  </button>
                  <button
                    type="button"
                    disabled
                    className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-sm border border-rule bg-recessed/75 px-3 py-2 text-xs font-semibold text-ink-muted opacity-85"
                  >
                    <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Print / Save PDF</span>
                  </button>
                </div>
                <p className="text-[11px] leading-relaxed text-ink-secondary">
                  Full JSON, 42-column CSV, and unwatermarked A4 PDF exports
                  unlock on your deployed portal.
                </p>
                <div className="grid gap-2 border-t border-rule pt-2.5 sm:grid-cols-2">
                  <Link
                    href={`/scope/?mods=ppwr${scopeFirmSuffix}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-ink px-3.5 py-2 text-xs font-semibold text-sheet transition-colors hover:bg-ink-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                  >
                    <span>Scope Your PPWR Portal</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/#book"
                    className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-recessed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <span>Free 15-Min File Review</span>
                  </Link>
                </div>
                <p className="pt-0.5 text-[11px] leading-relaxed text-ink-muted">
                  Outputs are unverified supplier input drafts; your advisory
                  firm or the EU manufacturer verifies and signs final Annex
                  VII/VIII files.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Public EU Member-State DoC Language Reference Table (Unblurred, Art. 39(2)) */}
      <section
        aria-labelledby="ppwr-public-lang-heading"
        className="no-print rounded-md border border-rule bg-sheet p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-rule pb-3">
          <div>
            <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-brass">
              Public Statutory Reference · Reg. (EU) 2025/40 Art. 39(2)
            </p>
            <h2
              id="ppwr-public-lang-heading"
              className="mt-0.5 font-display text-lg font-medium text-ink"
            >
              EU Member-State DoC Language Expectations
            </h2>
          </div>
          <span className="font-mono text-[10.5px] text-ink-muted">
            Always verify with destination authority
          </span>
        </div>
        <div
          tabIndex={0}
          role="region"
          aria-label="EU Member-State PPWR Declaration of Conformity language rules"
          className="cv-table-scroll mt-3 rounded-sm border border-rule-subtle"
        >
          <table className="w-full min-w-[540px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-rule bg-recessed/70 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-secondary">
                <th scope="col" className="px-4 py-2.5 font-semibold">Member State</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Official Language(s)</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Art. 39(2) Practical Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule-subtle">
              {[
                ["Germany (DE)", "German", "Mandatory German text when made available in Germany."],
                ["France (FR)", "French", "Mandatory French text (aligned with Toubon Law expectations)."],
                ["Netherlands (NL)", "Dutch", "Dutch required; confirm if authorities accept English for technical annexes."],
                ["Belgium (BE)", "Dutch / French / German", "Match the official language(s) of the region(s) where marketed."],
                ["Spain (ES)", "Spanish", "Castilian Spanish mandatory for national market availability."],
                ["Italy (IT)", "Italian", "Mandatory Italian text for EU DoC requested by authorities."],
                ["Poland (PL)", "Polish", "Mandatory Polish translation for national surveillance requests."],
                ["Finland (FI)", "Finnish / Swedish", "Provide Finnish (and Swedish where required for bilingual sale)."],
                ["Sweden (SE)", "Swedish", "Swedish expected for national market availability."],
                ["Other EU MS", "Local official language(s)", "Supply in language(s) specified by each Member State under Art. 39(2)."],
              ].map(([ms, lang, note]) => (
                <tr key={ms} className="hover:bg-paper/60">
                  <th scope="row" className="px-4 py-2.5 text-left font-medium text-ink">
                    {ms}
                  </th>
                  <td className="px-4 py-2.5 font-mono text-[11px] text-accent">{lang}</td>
                  <td className="px-4 py-2.5 text-ink-secondary">{note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="no-print">
        <RegulatorySourcesDrawer domain="ppwr" />
      </div>

      {/* Zero-Data Teardown Drawer */}
      <DemoTeardownDrawer
        id="demo-teardown"
        module="ppwr"
        firmName={cleanFirmParam || undefined}
        diagnosticSummary={ppwrDiagnosticSummary}
      />

      {/* Bottom CTA */}
      <div className="no-print flex flex-col items-start justify-between gap-4 rounded-md border border-rule bg-sheet p-6 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.1em] text-brass">
            Bespoke Deployment · 100% Source-Code Ownership
          </p>
          <h2 className="mt-1 font-display text-xl font-normal tracking-[-0.01em] text-ink">
            Want this Art. 16 intake portal tailored to your EU buyer schemas?
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Deployed under your firm&apos;s domain in 5 business days for €
            {siteConfig.pricing.portal.toLocaleString("en-IE")} once
            (introductory rate; std {siteConfig.pricing.portalStandardRange})
            with 100% source ownership, or test one anonymized packaging spec
            in a free 15-minute sample-file review first.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href={eudrHref}
            className="inline-flex items-center gap-2 rounded-sm border border-rule-strong bg-paper px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-recessed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            <CheckCircle2
              className="h-4 w-4 text-status-pass"
              aria-hidden="true"
            />
            <span>See EUDR Demo</span>
          </Link>
          <Link
            href={`/scope/?tier=portal&mods=ppwr${scopeFirmSuffix}`}
            className="inline-flex items-center gap-2 rounded-sm border border-rule-strong bg-sheet px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            <span>Estimate Portal Scope</span>
          </Link>
          <Link
            href="#demo-teardown"
            className="inline-flex items-center gap-2 rounded-sm bg-ink px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-ink-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
          >
            <span>Free 3-Min File Teardown</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
