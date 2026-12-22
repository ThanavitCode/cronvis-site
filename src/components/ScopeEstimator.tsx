"use client";

import {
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
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Download,
  ExternalLink,
  Lock,
  Mail,
  Printer,
  RotateCcw,
  Send,
} from "lucide-react";
import { hasPlaceholderEmail, siteConfig } from "@/config/site";
import { sanitizeBrandName, sanitizeHexColor } from "@/config/whitelabel";
import {
  buildWhiteLabelQuery,
  getServerWhiteLabelRaw,
  getStoredWhiteLabelRaw,
  parseStoredWhiteLabel,
  subscribeStoredWhiteLabel,
  writeStoredWhiteLabel,
} from "@/config/whitelabel-storage";
import {
  CALENDAR_TIME_SLOTS,
  DEFAULT_SERVER_DATE,
  DEFAULT_SERVER_MIN_DATE,
  buildCalendarInviteLinks,
  getClientNextWeekday,
  getClientTodayIso,
  getSlotTimes,
  isEuDst,
  subscribeNoop,
} from "@/lib/calendar-links";
import {
  hasAdClickAttribution,
  type DirectEmailResult,
} from "@/lib/direct-email";
import { CopyButton } from "@/components/CopyButton";

const fmt = (n: number) => n.toLocaleString("en-IE");
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const BUYER_TYPES = [
  { id: "consultancy", label: "Boutique EUDR / PPWR Consultancy" },
  { id: "broker", label: "Customs Broker / Freight Forwarder" },
  { id: "ar", label: "EU EPR Authorised Representative" },
  { id: "importer", label: "EU Importer / Commodity Trader" },
] as const;

type BuyerId = (typeof BUYER_TYPES)[number]["id"];

const MODULES = [
  {
    id: "eudr",
    label: "EUDR GeoJSON Pre-Flight, ≤18 MiB Splitter & Rejection Pack",
  },
  {
    id: "ppwr",
    label: "PPWR Art. 16 Supplier Pack & Unsigned Annex VIII Exporter",
  },
] as const;

const INTEGRATIONS = [
  {
    id: "shp",
    price: 350,
    label: "Shapefile (.shp.zip) & Google Earth (.kmz) file import",
    lineLabel: "Shapefile (.shp.zip) & Google Earth (.kmz) file import",
    hint: null as string | null,
    badge: null as string | null,
  },
  {
    id: "csv",
    price: 450,
    label:
      "Custom CSV/JSON mapping for LiveEO TradeAware, Kolum, osapiens, IntegrityNext, or ERP (no affiliation implied)",
    lineLabel:
      "Custom CSV/JSON mapping: LiveEO TradeAware, Kolum, osapiens, IntegrityNext, or ERP (no affiliation implied)",
    hint: "Share 1 anonymized export header from your target platform during scoping." as
      | string
      | null,
    badge: null as string | null,
  },
  {
    id: "byoc",
    price: 900,
    label:
      "Direct TRACES NT Acceptance connection (using your firm’s credentials)",
    lineLabel:
      "Direct TRACES NT Acceptance connection (using your firm’s credentials)",
    hint: null as string | null,
    badge: "Requires your private EU server (beyond static hosting)",
  },
] as const;

const OPTIONAL_LANGUAGES = [
  { id: "DE", label: "DE (German)" },
  { id: "FR", label: "FR (French)" },
  { id: "NL", label: "NL (Dutch)" },
] as const;

type OptionalLangId = (typeof OPTIONAL_LANGUAGES)[number]["id"];
type DeployId = "static" | "eu-db";
type WindowId = "jan" | "feb" | "q1q2";

const DEPLOYMENTS: { id: DeployId; label: string; detail: string }[] = [
  {
    id: "static",
    label: "100% browser-only portal (zero server upload)",
    detail:
      "Your EU static host or Cloudflare Pages (€0–€5/mo, commercial OK), or Vercel Pro (~€20/mo; Hobby non-commercial)",
  },
  {
    id: "eu-db",
    label: "Multi-workspace EU web app with team logins & database",
    detail:
      "Team accounts, client workspaces, database, and 5-year audit logs hosted strictly on your EU cloud or server",
  },
];

export function ScopeEstimator() {
  const searchParams = useSearchParams();

  const initialTier = searchParams.get("tier");
  const initialModsParam = searchParams.get("mods");
  const initialDeploy: DeployId =
    searchParams.get("deploy") === "eu-db" ? "eu-db" : "static";
  const initialModules: string[] = (() => {
    if (initialTier === "dual") return ["eudr", "ppwr"];
    if (initialModsParam === "none") return [];
    if (initialModsParam) {
      const valid = initialModsParam
        .split(",")
        .filter((m) => m === "eudr" || m === "ppwr");
      return Array.from(new Set(valid));
    }
    return ["eudr"];
  })();

  const [buyerId, setBuyerId] = useState<BuyerId>(() => {
    const raw = searchParams.get("buyer");
    return BUYER_TYPES.some((b) => b.id === raw)
      ? (raw as BuyerId)
      : "consultancy";
  });

  const [selectedModules, setSelectedModules] = useState<string[]>(
    () => initialModules,
  );

  const [selectedIntegrations, setSelectedIntegrations] = useState<string[]>(
    () => {
      const rawInt = searchParams.get("int");
      const valid = rawInt
        ? rawInt
            .split(",")
            .filter((i) => i === "shp" || i === "csv" || i === "byoc")
        : [];
      if (initialTier === "dual") {
        return Array.from(new Set(["shp", "csv", ...valid]));
      }
      return Array.from(new Set(valid));
    },
  );

  const [deploymentId, setDeploymentId] = useState<DeployId>(
    () => initialDeploy,
  );

  const [timeline, setTimeline] = useState<WindowId>(() => {
    const raw = searchParams.get("win");
    if (raw === "feb") return "feb";
    if (raw === "q1q2" || raw === "q1") return "q1q2";
    return "jan";
  });

  const storedWhiteLabelRaw = useSyncExternalStore(
    subscribeStoredWhiteLabel,
    getStoredWhiteLabelRaw,
    getServerWhiteLabelRaw,
  );
  const parsedWhiteLabel = useMemo(
    () => parseStoredWhiteLabel(storedWhiteLabelRaw),
    [storedWhiteLabelRaw],
  );
  const urlFirm = sanitizeBrandName(
    searchParams.get("firm") ?? searchParams.get("brand"),
  );
  const urlColor = sanitizeHexColor(searchParams.get("color"));
  const [firmOverride, setFirmOverride] = useState<string | null>(null);
  const firmName =
    firmOverride !== null ? firmOverride : urlFirm || parsedWhiteLabel.brand;
  const effectiveColor = urlColor || parsedWhiteLabel.color;

  useEffect(() => {
    if (!urlFirm && !urlColor) return;
    const current = parseStoredWhiteLabel(getStoredWhiteLabelRaw());
    writeStoredWhiteLabel(urlFirm || current.brand, urlColor || current.color);
  }, [urlFirm, urlColor]);

  const [workEmail, setWorkEmail] = useState<string>("");
  const [usedQuickEmail, setUsedQuickEmail] = useState<boolean>(false);
  const [emailError, setEmailError] = useState<string>("");
  const [selectedLanguages, setSelectedLanguages] = useState<OptionalLangId[]>(
    [],
  );
  const [firmWebsite, setFirmWebsite] = useState<string>("");
  const [notes, setNotes] = useState<string>("");

  // Step 07: Optional 15-Minute Review Slot
  const defaultDate = useSyncExternalStore(
    subscribeNoop,
    getClientNextWeekday,
    () => DEFAULT_SERVER_DATE,
  );
  const clientToday = useSyncExternalStore(
    subscribeNoop,
    getClientTodayIso,
    () => DEFAULT_SERVER_MIN_DATE,
  );
  const hasAdClick = useSyncExternalStore(
    subscribeNoop,
    hasAdClickAttribution,
    () => false,
  );
  const [adConsent, setAdConsent] = useState<boolean>(false);
  const [includeSlot, setIncludeSlot] = useState<boolean>(false);
  const [dateOverride, setDateOverride] = useState<string>("");
  const [slotCet, setSlotCet] = useState<string>(CALENDAR_TIME_SLOTS[1].cet);
  const [icsDownloaded, setIcsDownloaded] = useState<boolean>(false);

  // Direct email submission status
  const [sending, setSending] = useState<boolean>(false);
  const [sendStatus, setSendStatus] = useState<{
    tone: "ok" | "error";
    message: string;
  } | null>(null);

  const stepEmailRef = useRef<HTMLInputElement | null>(null);
  const quickEmailRef = useRef<HTMLInputElement | null>(null);
  const icsTimerRef = useRef<number | null>(null);
  const mountedRef = useRef<boolean>(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (icsTimerRef.current !== null) {
        window.clearTimeout(icsTimerRef.current);
      }
    };
  }, []);

  const origin = useSyncExternalStore(
    subscribeNoop,
    () => window.location.origin,
    () => siteConfig.domain.replace(/\/$/, ""),
  );

  function toggleModule(id: string) {
    const next = selectedModules.includes(id)
      ? selectedModules.filter((x) => x !== id)
      : [...selectedModules, id];
    setSelectedModules(next);
    if (next.length === 0) {
      setSelectedIntegrations([]);
    }
  }

  function toggleIntegration(id: string) {
    if (selectedModules.length === 0) return;
    setSelectedIntegrations((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function toggleLanguage(id: OptionalLangId) {
    setSelectedLanguages((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function handleReset() {
    setBuyerId("consultancy");
    setSelectedModules(["eudr"]);
    setSelectedIntegrations([]);
    setDeploymentId("static");
    setTimeline("jan");
    setFirmOverride("");
    writeStoredWhiteLabel("", parsedWhiteLabel.color);
    setWorkEmail("");
    setUsedQuickEmail(false);
    setEmailError("");
    setSelectedLanguages([]);
    setFirmWebsite("");
    setNotes("");
    setIncludeSlot(false);
    setAdConsent(false);
    setDateOverride("");
    setSlotCet(CALENDAR_TIME_SLOTS[1].cet);
    setSendStatus(null);
  }

  const buyerLabel =
    BUYER_TYPES.find((b) => b.id === buyerId)?.label ?? BUYER_TYPES[0].label;
  const deploymentObj =
    DEPLOYMENTS.find((d) => d.id === deploymentId) ?? DEPLOYMENTS[0];
  const timelineLabel =
    timeline === "feb"
      ? "Feb 2027"
      : timeline === "q1q2"
        ? "Q1-Q2 2027"
        : "Jan 2027 (Urgent)";
  const isMultiWorkspace = deploymentId === "eu-db";
  const hasModules = selectedModules.length > 0;
  const effectiveIntegrations = useMemo(
    () => (hasModules ? selectedIntegrations : []),
    [hasModules, selectedIntegrations],
  );
  const hasByoc = effectiveIntegrations.includes("byoc");
  const emailIsPlaceholder = hasPlaceholderEmail();

  const clientLanguagesLabel = useMemo(() => {
    const ordered = OPTIONAL_LANGUAGES.map((l) => l.id).filter((id) =>
      selectedLanguages.includes(id),
    );
    return ordered.length > 0 ? `EN, ${ordered.join(", ")}` : "EN";
  }, [selectedLanguages]);

  const selectedDate = dateOverride || defaultDate;

  const slotInfo = useMemo(() => {
    const [yStr, mStr, dStr] = selectedDate.split("-");
    const dst = isEuDst(
      Number(yStr) || 2026,
      Number(mStr) || 12,
      Number(dStr) || 21,
    );
    const tzAbbr: "CET" | "CEST" = dst ? "CEST" : "CET";
    const fiTzAbbr: "EET" | "EEST" = dst ? "EEST" : "EET";
    const times = getSlotTimes(slotCet, dst);
    const cetHour = times.cet.slice(0, 2);
    const fiHour = times.fi.slice(0, 2);
    const thHour = times.th.slice(0, 2);
    const fullLabel = `${selectedDate} · ${cetHour}:00–${cetHour}:15 ${tzAbbr} / ${fiHour}:00–${fiHour}:15 ${fiTzAbbr} (FI) / ${thHour}:00–${thHour}:15 ICT (TH)`;
    return { dst, tzAbbr, fiTzAbbr, times, fullLabel };
  }, [selectedDate, slotCet]);

  const preferredSlotLabel = includeSlot ? slotInfo.fullLabel : "";

  function applyQuickPreset(
    preset: "single" | "dual" | "app" | "review",
  ): void {
    setSendStatus(null);
    if (preset === "single") {
      setDeploymentId("static");
      setSelectedModules(["eudr"]);
      setSelectedIntegrations([]);
    } else if (preset === "dual") {
      setDeploymentId("static");
      setSelectedModules(["eudr", "ppwr"]);
      setSelectedIntegrations(["shp", "csv"]);
    } else if (preset === "app") {
      setDeploymentId("eu-db");
      setSelectedModules(["eudr", "ppwr"]);
      setSelectedIntegrations([]);
    } else {
      setDeploymentId("static");
      setSelectedModules([]);
      setSelectedIntegrations([]);
    }
  }

  const activePreset =
    deploymentId === "eu-db"
      ? "app"
      : selectedModules.length === 0
        ? "review"
        : selectedModules.length === 1 && effectiveIntegrations.length === 0
          ? "single"
          : selectedModules.length === 2 &&
              effectiveIntegrations.length === 2 &&
              effectiveIntegrations.includes("shp") &&
              effectiveIntegrations.includes("csv")
            ? "dual"
            : null;

  const estimate = useMemo(() => {
    const { pricing } = siteConfig;

    const lineItems: { label: string; amount: number }[] = [];
    let uncappedSubtotal = 0;
    let total = 0;
    let bundleSavings = 0;
    let tierName = "";
    let turnaround = "";
    let rationale = "";

    if (isMultiWorkspace) {
      tierName = "Custom Multi-Workspace EU Web App";
      uncappedSubtotal = pricing.customApp;
      total = pricing.customApp;
      lineItems.push({
        label:
          "EU-hosted team logins, multi-client workspaces, database & 5-year audit logs",
        amount: pricing.customApp,
      });
      if (selectedModules.length > 0) {
        lineItems.push({
          label: `Includes ${selectedModules.map((m) => m.toUpperCase()).join(" + ")} workflow UI`,
          amount: 0,
        });
      }
      for (const intDef of INTEGRATIONS) {
        if (effectiveIntegrations.includes(intDef.id)) {
          lineItems.push({
            label: `Includes ${intDef.lineLabel} (subject to SOW review)`,
            amount: 0,
          });
        }
      }
      turnaround = "3–4 weeks";
      rationale =
        "Multi-client accounts and persistent EU storage run strictly on your firm’s private EU server or cloud under your governance.";
    } else if (!hasModules) {
      tierName = "Free 15-Min Sample-File Review (€0)";
      uncappedSubtotal = 0;
      total = 0;
      lineItems.push({
        label:
          "Free 15-Min Sample-File Review (1 anonymized GeoJSON/Shapefile or PPWR SKU)",
        amount: 0,
      });
      turnaround = "15-min call or 3-min walkthrough video";
      rationale =
        "Share one anonymized supplier file (.geojson, .kml, .csv, .shp.zip, or a PPWR SKU spec) for a Free 15-Min Sample-File Review, or select at least 1 core module above to scope a fixed-price self-hosted portal.";
    } else {
      let staticSubtotal = 0;
      lineItems.push({
        label: `1st Core Module (${selectedModules[0].toUpperCase()} Introductory rate; Std ${pricing.portalStandardRange})`,
        amount: pricing.portal,
      });
      staticSubtotal += pricing.portal;

      if (selectedModules.length === 2) {
        lineItems.push({
          label: `2nd Core Module (${selectedModules[1].toUpperCase()} bundle add-on)`,
          amount: 950,
        });
        staticSubtotal += 950;
      }

      for (const intDef of INTEGRATIONS) {
        if (effectiveIntegrations.includes(intDef.id)) {
          lineItems.push({
            label: intDef.lineLabel,
            amount: intDef.price,
          });
          if (intDef.id !== "byoc") {
            staticSubtotal += intDef.price;
          }
        }
      }

      const byocTotal = hasByoc ? 900 : 0;
      uncappedSubtotal = staticSubtotal + byocTotal;
      const cappedStatic = Math.min(staticSubtotal, pricing.dualModule);
      bundleSavings = staticSubtotal - cappedStatic;
      total = cappedStatic + byocTotal;

      if (bundleSavings > 0 && hasByoc) {
        tierName = "Dual-Module Sovereign Portal + Direct TRACES Connection";
      } else if (bundleSavings > 0) {
        tierName = "Dual-Module Sovereign Portal (Capped Static Bundle)";
      } else if (
        selectedModules.length === 2 &&
        effectiveIntegrations.length === 0
      ) {
        tierName = "Dual-Module Base Portal";
      } else if (
        selectedModules.length === 2 ||
        effectiveIntegrations.length > 0
      ) {
        tierName = "Custom Dual / Integration Portal Sprint";
      } else {
        tierName = "Single-Module Portal";
      }

      turnaround =
        selectedModules.length === 2 || effectiveIntegrations.length > 0
          ? "7–10 business days"
          : "5 business days";

      rationale =
        bundleSavings > 0 && hasByoc
          ? `Your static modules & format add-ons hit the €${fmt(pricing.dualModule)} bundle cap (saving €${fmt(bundleSavings)}), plus €${fmt(byocTotal)} for the direct TRACES NT Acceptance connection billed separately.`
          : bundleSavings > 0
            ? `Your static modules & format add-ons hit the €${fmt(pricing.dualModule)} bundle cap, saving €${fmt(bundleSavings)} versus unbundled line items.`
            : hasByoc
              ? `Single-tenant portal with the +€${fmt(byocTotal)} direct TRACES NT Acceptance connection billed outside the €${fmt(pricing.dualModule)} static cap (requires your private EU server).`
              : selectedModules.length === 2 &&
                  effectiveIntegrations.length === 0
                ? `Dual-Module Base (€${fmt(total)} before format add-ons; full Dual-Module Sovereign Bundle caps at €${fmt(pricing.dualModule)} with Shapefile/KMZ + Custom CSV/JSON mapping).`
                : selectedModules.length === 1 &&
                    effectiveIntegrations.length === 0
                  ? "One browser-only module deployed on your domain with zero database or ongoing license fees."
                  : "Itemized single-tenant portal priced transparently by module and integration.";
    }

    const isFullBuild = hasModules || isMultiWorkspace;
    const bugWindowDays = isFullBuild ? 30 : 0;

    let paymentSchedule: { label: string; barSteps: [string, string, string] };
    if (!isFullBuild) {
      paymentSchedule = {
        label:
          "€0: No invoice, SOW, or commitment required for the Free 15-Min Sample-File Review.",
        barSteps: [
          "Share 1 Anon File",
          "15-Min Live Review",
          "Fixed SOW (Optional)",
        ],
      };
    } else {
      paymentSchedule = {
        label: `Single 100% upfront EUR invoice via Wise bank transfer only (€${fmt(total)}, includes 30-calendar-day bug-fix window)`,
        barSteps: [
          `Upfront Wise (€${fmt(total)})`,
          "Staging Review",
          "Ownership + 30d",
        ],
      };
    }

    const amortized24Mo = isFullBuild ? Math.max(1, Math.round(total / 24)) : 0;

    const integrationLabels = INTEGRATIONS.filter((i) =>
      effectiveIntegrations.includes(i.id),
    ).map((i) =>
      isMultiWorkspace
        ? `${i.label} (Incl. in €${fmt(pricing.customApp)} base, subject to SOW)`
        : `${i.label} (+€${fmt(i.price)})`,
    );

    const briefLines = [
      "Cronvis Portal Scope Brief (Excl. VAT)",
      `Firm profile: ${buyerLabel}`,
      firmName.trim() ? `Firm name: ${firmName.trim()}` : null,
      workEmail.trim() ? `Work email: ${workEmail.trim()}` : null,
      firmWebsite.trim() ? `Website / domain: ${firmWebsite.trim()}` : null,
      `Client UI languages: ${clientLanguagesLabel}`,
      `Modules: ${
        hasModules
          ? selectedModules.join(" + ").toUpperCase()
          : isMultiWorkspace
            ? "Custom multi-workspace (confirm modules at scoping)"
            : "None selected: Free 15-Min Sample-File Review (€0)"
      }`,
      `Integrations: ${
        integrationLabels.length
          ? integrationLabels.join("; ")
          : isFullBuild
            ? "None (browser-only exports)"
            : "None (sample-file technical review)"
      }`,
      `Deployment: ${deploymentObj.label}`,
      `Target window: ${timelineLabel}`,
      preferredSlotLabel
        ? `Preferred 15-min review slot: ${preferredSlotLabel}`
        : null,
      isFullBuild ? `Itemized subtotal: €${fmt(uncappedSubtotal)}` : null,
      bundleSavings > 0
        ? `Static bundle cap applied: €${fmt(pricing.dualModule)} (saved €${fmt(bundleSavings)})`
        : null,
      isFullBuild
        ? `Estimated total: €${fmt(total)} excl. VAT · ${tierName} (${turnaround})`
        : `Estimated total: €0 · ${tierName} (${turnaround})`,
      `Payment schedule: ${paymentSchedule.label}`,
      `Bug-fix window: ${
        isFullBuild
          ? `${bugWindowDays} calendar days (5-business-day defect cure period; 14-calendar-day deemed acceptance on staging)`
          : "N/A (Free 15-Min Sample-File Review)"
      }`,
      notes.trim()
        ? `Notes: ${notes.trim()}`
        : "Notes: [share logo / schema fields]",
    ].filter((l): l is string => l !== null);

    const brief = briefLines.join("\n");
    const mailtoHref = emailIsPlaceholder
      ? ""
      : `mailto:${siteConfig.email}?subject=${encodeURIComponent(
          isFullBuild
            ? `Portal Scope Brief: ${tierName} (€${fmt(total)})`
            : "Free 15-Min Sample-File Review: Cronvis",
        )}&body=${encodeURIComponent(brief.slice(0, 1750))}`;

    return {
      tierName,
      lineItems,
      uncappedSubtotal,
      total,
      bundleSavings,
      isFullBuild,
      bugWindowDays,
      paymentSchedule,
      turnaround,
      rationale,
      amortized24Mo,
      brief,
      mailtoHref,
    };
  }, [
    buyerLabel,
    clientLanguagesLabel,
    deploymentObj.label,
    effectiveIntegrations,
    emailIsPlaceholder,
    firmName,
    firmWebsite,
    hasByoc,
    hasModules,
    isMultiWorkspace,
    notes,
    preferredSlotLabel,
    selectedModules,
    timelineLabel,
    workEmail,
  ]);

  const calendarInvite = useMemo(() => {
    const cleanFirm = firmName.trim();
    const title = cleanFirm
      ? `Cronvis 15-Min Review: ${cleanFirm} (${estimate.tierName})`
      : `Cronvis 15-Min Review: ${estimate.tierName}`;
    const details = [
      `Estimated total: ${estimate.isFullBuild ? `€${fmt(estimate.total)} excl. VAT` : "€0 (Free 15-Min Sample-File Review)"}`,
      `Tier: ${estimate.tierName} (${estimate.turnaround})`,
      `Host: ${siteConfig.brandName} Team (${siteConfig.email})`,
      "",
      estimate.brief,
    ].join("\n");

    return {
      title,
      details,
      ...buildCalendarInviteLinks({
        dateStr: selectedDate,
        timeCet: slotCet,
        title,
        details,
        organizerEmail: siteConfig.email,
      }),
    };
  }, [
    estimate.brief,
    estimate.isFullBuild,
    estimate.tierName,
    estimate.total,
    estimate.turnaround,
    firmName,
    selectedDate,
    slotCet,
  ]);

  const shareUrl = useMemo(() => {
    const params = new URLSearchParams();
    params.set("buyer", buyerId);
    params.set(
      "mods",
      selectedModules.length > 0 ? selectedModules.join(",") : "none",
    );
    if (effectiveIntegrations.length > 0) {
      params.set("int", effectiveIntegrations.join(","));
    }
    if (deploymentId !== "static") {
      params.set("deploy", deploymentId);
    }
    if (timeline !== "jan") {
      params.set("win", timeline);
    }
    const cleanFirm = firmName.trim().slice(0, 40);
    if (cleanFirm) {
      params.set("firm", cleanFirm);
    }
    return `${origin}/scope/?${params.toString()}`;
  }, [
    buyerId,
    deploymentId,
    effectiveIntegrations,
    firmName,
    origin,
    selectedModules,
    timeline,
  ]);

  const previewHref = useMemo(() => {
    const targetRoute =
      selectedModules.length === 1 && selectedModules[0] === "ppwr"
        ? "/demos/ppwr-pack/"
        : "/demos/eudr-preflight/";
    const qs = buildWhiteLabelQuery(firmName, effectiveColor);
    return qs ? `${targetRoute}?${qs}` : targetRoute;
  }, [effectiveColor, firmName, selectedModules]);

  async function handleDownloadIcs() {
    const { downloadBookingIcs } = await import("@/lib/booking-ics");
    downloadBookingIcs({
      utcStart: calendarInvite.utcStart,
      utcEnd: calendarInvite.utcEnd,
      summary: calendarInvite.title,
      description: calendarInvite.details,
      organizerEmail: siteConfig.email,
      organizerName: `${siteConfig.brandName} Team`,
      filename: "cronvis-scope-review.ics",
    });

    if (!mountedRef.current) return;
    if (icsTimerRef.current !== null) {
      window.clearTimeout(icsTimerRef.current);
    }
    setIcsDownloaded(true);
    icsTimerRef.current = window.setTimeout(() => {
      if (mountedRef.current) {
        setIcsDownloaded(false);
      }
      icsTimerRef.current = null;
    }, 2500);
  }

  async function handleSendScopeBrief() {
    const trimmedEmail = workEmail.trim();
    if (!trimmedEmail || !EMAIL_RE.test(trimmedEmail)) {
      setEmailError(
        "Please enter a valid work email address so our team can reply directly.",
      );
      setSendStatus(null);
      if (quickEmailRef.current) {
        quickEmailRef.current.focus();
      } else {
        stepEmailRef.current?.focus();
      }
      return;
    }

    setEmailError("");
    setSendStatus(null);
    setSending(true);

    try {
      const { submitDirectEmail } = await import("@/lib/direct-email");
      const subject = estimate.isFullBuild
        ? `Cronvis Scope Brief: ${firmName.trim() || buyerLabel} (${estimate.tierName} · €${fmt(estimate.total)})`
        : `Cronvis Free 15-Min Sample-File Review: ${firmName.trim() || buyerLabel}`;

      const result: DirectEmailResult = await submitDirectEmail({
        endpoint: siteConfig.formEndpoint,
        formType: "scope",
        subject,
        replyTo: trimmedEmail,
        adUserDataConsent: adConsent ? "Granted" : "Denied",
        fields: {
          firm_name: firmName.trim() || "Not provided",
          work_email: trimmedEmail,
          buyer_profile: buyerLabel,
          tier: estimate.tierName,
          estimated_total_eur: estimate.isFullBuild
            ? `€${fmt(estimate.total)} excl. VAT`
            : "€0 (Free 15-Min Sample-File Review)",
          turnaround: estimate.turnaround,
          client_languages: clientLanguagesLabel,
          preferred_slot:
            preferredSlotLabel || "None selected (async estimate)",
          share_url: shareUrl,
          scope_brief: estimate.brief,
        },
      });

      if (!mountedRef.current) return;
      if (result.ok) {
        setSendStatus({
          tone: "ok",
          message:
            "Scope brief sent to the Cronvis team. Expect a direct reply within 1 business day (Finland EET/EEST & Thailand ICT hours).",
        });
      } else {
        setSendStatus({
          tone: "error",
          message: result.message,
        });
      }
    } catch {
      if (!mountedRef.current) return;
      setSendStatus({
        tone: "error",
        message:
          "Could not send directly right now. Use Open in Email App or Copy brief below.",
      });
    } finally {
      if (mountedRef.current) {
        setSending(false);
      }
    }
  }

  const showQuickEmailField = !workEmail.trim() || usedQuickEmail;

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-start print:block">
      {/* Compact Inline Mobile Summary Pill (never fixed at bottom, zero CookieNotice overlap) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-sm border border-obsidian-rule bg-obsidian px-4 py-2.5 text-obsidian-ink lg:hidden">
        <div className="min-w-0">
          <p className="truncate font-mono text-[10px] uppercase tracking-wider text-brass-light">
            {estimate.tierName}
          </p>
          <p className="font-mono text-sm font-semibold tabular-nums text-obsidian-ink">
            €{fmt(estimate.total)}{" "}
            <span className="text-[11px] font-normal text-obsidian-muted">
              excl. VAT · {estimate.turnaround}
            </span>
          </p>
        </div>
        <a
          href="#scope-send-form"
          className="inline-flex shrink-0 items-center gap-1 rounded-sm bg-sheet px-3 py-1.5 font-mono text-[11px] font-semibold text-ink transition-colors hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link"
        >
          <span>Send brief</span>
          <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>

      {/* Left Interactive Builder */}
      <div className="no-print min-w-0 overflow-hidden rounded-md border border-rule bg-sheet lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule bg-paper px-5 py-3.5 sm:px-7">
          <div className="inline-flex items-center gap-2 rounded-sm border border-rule bg-sheet px-2.5 py-1 font-mono text-[11px] font-medium text-ink-secondary">
            <Lock className="h-3 w-3 text-accent" aria-hidden="true" />
            <span>Prepared locally until you click Send</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href={previewHref}
              className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-hover hover:underline"
            >
              <span>Preview in your brand</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-1.5 py-1 text-xs font-medium text-ink-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Quick Preset Strip */}
        <div className="flex flex-wrap items-center gap-2 border-b border-rule bg-paper/55 px-5 py-3 sm:px-7">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
            Quick Preset:
          </span>
          {(
            [
              {
                id: "single",
                label: `Single-Module (€${fmt(siteConfig.pricing.portal)})`,
              },
              {
                id: "dual",
                label: `Dual-Module Sovereign (€${fmt(siteConfig.pricing.dualModule)})`,
              },
              {
                id: "app",
                label: `Multi-Workspace (€${fmt(siteConfig.pricing.customApp)})`,
              },
              { id: "review", label: "Free 15-Min Review (€0)" },
            ] as const
          ).map((p) => {
            const active = activePreset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={active}
                onClick={() => applyQuickPreset(p.id)}
                className={`cursor-pointer rounded-sm border px-2.5 py-1 font-mono text-[11px] transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  active
                    ? "border-ink bg-ink font-semibold text-sheet"
                    : "border-rule bg-sheet text-ink-secondary hover:border-rule-strong hover:text-ink"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <div className="divide-y divide-rule px-5 sm:px-7">
          {/* Step 01: Firm profile */}
          <div className="py-7 first:pt-6 sm:py-8">
            <fieldset className="m-0 border-0 p-0">
              <legend className="mb-4 flex w-full flex-wrap items-baseline gap-x-2.5 gap-y-1 text-sm font-semibold text-ink">
                <span className="font-mono text-[11px] font-semibold tabular-nums text-brass">
                  01
                </span>
                <span>Firm profile</span>
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {BUYER_TYPES.map((item) => {
                  const active = buyerId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setBuyerId(item.id)}
                      className={`cursor-pointer rounded-sm border px-3 py-2.5 text-left text-xs font-medium transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                        active
                          ? "border-ink bg-ink text-sheet"
                          : "border-rule bg-paper text-ink-secondary hover:bg-recessed"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          {/* Step 02: Core modules */}
          <div className="py-7 first:pt-6 sm:py-8">
            <fieldset className="m-0 border-0 p-0">
              <legend className="mb-4 flex w-full flex-wrap items-baseline gap-x-2.5 gap-y-1 text-sm font-semibold text-ink">
                <span className="font-mono text-[11px] font-semibold tabular-nums text-brass">
                  02
                </span>
                <span>
                  Core regulatory modules{" "}
                  <span className="font-mono text-[11px] font-normal text-ink-muted">
                    (1st €{fmt(siteConfig.pricing.portal)} · 2nd +€950)
                  </span>
                </span>
              </legend>
              <div className="space-y-2">
                {MODULES.map((m) => {
                  const checked = selectedModules.includes(m.id);
                  return (
                    <label
                      key={m.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-sm border p-3 text-xs transition-colors motion-reduce:transition-none ${
                        checked
                          ? "border-ink bg-accent-soft/55 font-medium text-ink"
                          : "border-rule bg-sheet text-ink-secondary hover:bg-paper"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleModule(m.id)}
                        className="mt-0.5 h-4 w-4 accent-accent"
                      />
                      <span>{m.label}</span>
                    </label>
                  );
                })}
              </div>
              <p className="mt-2.5 text-xs text-ink-muted">
                Includes custom client branding + optional EN / DE / FR / NL
                client-facing UI at no extra cost.
              </p>
              {!hasModules && !isMultiWorkspace && (
                <div className="mt-3 rounded-sm border border-rule-strong bg-paper px-3.5 py-2.5 text-xs leading-relaxed text-ink-secondary">
                  Select at least 1 core module (EUDR or PPWR) to scope a fixed
                  portal build, or start with a Free 15-Min Sample-File Review
                  (€0).
                </div>
              )}
            </fieldset>
          </div>

          {/* Step 03: Optional formats & integrations */}
          <div className="py-7 first:pt-6 sm:py-8">
            <fieldset className="m-0 border-0 p-0">
              <legend className="mb-4 flex w-full flex-wrap items-baseline gap-x-2.5 gap-y-1 text-sm font-semibold text-ink">
                <span className="font-mono text-[11px] font-semibold tabular-nums text-brass">
                  03
                </span>
                <span>
                  Optional formats &amp; integrations{" "}
                  <span className="font-mono text-[11px] font-normal text-ink-muted">
                    (static modules &amp; format add-ons capped at €
                    {fmt(siteConfig.pricing.dualModule)}; direct TRACES +€900
                    billed separately)
                  </span>
                </span>
              </legend>
              <div className="space-y-2">
                {INTEGRATIONS.map((item) => {
                  const checked = effectiveIntegrations.includes(item.id);
                  const disabled = !hasModules;
                  return (
                    <label
                      key={item.id}
                      className={`flex items-start justify-between gap-3 rounded-sm border p-3 text-xs transition-colors motion-reduce:transition-none ${
                        disabled
                          ? "cursor-not-allowed border-rule-subtle bg-paper text-ink-muted opacity-70"
                          : checked
                            ? "cursor-pointer border-ink bg-accent-soft/55 font-medium text-ink"
                            : "cursor-pointer border-rule bg-sheet text-ink-secondary hover:bg-paper"
                      }`}
                    >
                      <span className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={disabled}
                          onChange={() => toggleIntegration(item.id)}
                          className="mt-0.5 h-4 w-4 accent-accent disabled:opacity-50"
                        />
                        <span className="space-y-1">
                          <span className="block">{item.label}</span>
                          {item.hint && (
                            <span className="block text-[11px] font-normal text-ink-muted">
                              {item.hint}
                            </span>
                          )}
                          {item.badge && (
                            <span className="inline-flex items-center gap-1 rounded-sm border border-status-fix-border bg-status-fix-bg px-2 py-0.5 font-mono text-[10px] font-semibold text-status-fix">
                              <AlertTriangle
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                              {item.badge}
                            </span>
                          )}
                        </span>
                      </span>
                      <span className="shrink-0 font-mono text-[11px] font-semibold tabular-nums text-ink">
                        {isMultiWorkspace ? "Incl." : `+€${fmt(item.price)}`}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </div>

          {/* Step 04: Deployment model */}
          <div className="py-7 first:pt-6 sm:py-8">
            <fieldset className="m-0 border-0 p-0">
              <legend className="mb-4 flex w-full flex-wrap items-baseline gap-x-2.5 gap-y-1 text-sm font-semibold text-ink">
                <span className="font-mono text-[11px] font-semibold tabular-nums text-brass">
                  04
                </span>
                <span>Deployment model</span>
              </legend>
              <div className="space-y-2">
                {DEPLOYMENTS.map((option) => {
                  const active = deploymentId === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setDeploymentId(option.id)}
                      className={`block w-full cursor-pointer rounded-sm border px-3 py-2.5 text-left text-xs transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                        active
                          ? "border-ink bg-accent-soft/55 text-ink"
                          : "border-rule bg-sheet text-ink-secondary hover:bg-paper"
                      }`}
                    >
                      <span className="block font-semibold text-ink">
                        {option.label}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-ink-muted">
                        {option.detail}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          {/* Step 05: Target launch window */}
          <div className="py-7 first:pt-6 sm:py-8">
            <fieldset className="m-0 border-0 p-0">
              <legend className="mb-4 flex w-full flex-wrap items-baseline gap-x-2.5 gap-y-1 text-sm font-semibold text-ink">
                <span className="font-mono text-[11px] font-semibold tabular-nums text-brass">
                  05
                </span>
                <span>Target launch window</span>
              </legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {[
                  { id: "jan" as WindowId, label: "Jan 2027 (Urgent)" },
                  { id: "feb" as WindowId, label: "Feb 2027" },
                  { id: "q1q2" as WindowId, label: "Q1-Q2 2027" },
                ].map((t) => {
                  const active = timeline === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setTimeline(t.id)}
                      className={`cursor-pointer rounded-sm border px-3.5 py-2 text-center font-mono text-xs transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                        active
                          ? "border-ink bg-ink font-semibold text-sheet"
                          : "border-rule bg-paper text-ink-secondary hover:bg-recessed"
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          {/* Step 06: Firm details, work email & client UI languages */}
          <div className="py-7 first:pt-6 sm:py-8">
            <fieldset className="m-0 border-0 p-0">
              <legend className="mb-4 flex w-full flex-wrap items-baseline gap-x-2.5 gap-y-1 text-sm font-semibold text-ink">
                <span className="font-mono text-[11px] font-semibold tabular-nums text-brass">
                  06
                </span>
                <span>
                  Firm details, work email &amp; client UI languages{" "}
                  <span className="text-xs font-normal text-ink-muted">
                    (for 1-click brief send &amp; branded preview)
                  </span>
                </span>
              </legend>

              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="scope-firm-name"
                      className="mb-1 block text-[11px] font-medium text-ink-secondary"
                    >
                      Firm name
                    </label>
                    <input
                      id="scope-firm-name"
                      form="scope-send-form"
                      type="text"
                      autoComplete="organization"
                      maxLength={40}
                      value={firmName}
                      onChange={(e) => {
                        const next = e.target.value;
                        setFirmOverride(next);
                        writeStoredWhiteLabel(next, parsedWhiteLabel.color);
                      }}
                      placeholder="e.g. Your Firm GmbH"
                      className="w-full rounded-sm border border-rule-strong bg-paper px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="scope-work-email"
                      className="mb-1 block text-[11px] font-medium text-ink-secondary"
                    >
                      Your work email{" "}
                      <span className="font-mono text-[10px] text-brass">
                        (required to send)
                      </span>
                    </label>
                    <input
                      ref={stepEmailRef}
                      id="scope-work-email"
                      form="scope-send-form"
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      maxLength={120}
                      value={workEmail}
                      onChange={(e) => {
                        setWorkEmail(e.target.value);
                        setUsedQuickEmail(false);
                        if (emailError) setEmailError("");
                      }}
                      placeholder="e.g. partner@yourfirm.eu"
                      aria-invalid={emailError ? "true" : "false"}
                      aria-describedby={
                        emailError ? "scope-email-error" : undefined
                      }
                      className={`cv-field-validated w-full rounded-sm border bg-paper px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                        emailError
                          ? "border-status-block"
                          : "border-rule-strong"
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="scope-firm-website"
                    className="mb-1 block text-[11px] font-medium text-ink-secondary"
                  >
                    Target subdomain or website (optional)
                  </label>
                  <input
                    id="scope-firm-website"
                    form="scope-send-form"
                    type="text"
                    autoComplete="url"
                    inputMode="url"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    maxLength={80}
                    value={firmWebsite}
                    onChange={(e) => setFirmWebsite(e.target.value)}
                    placeholder="e.g. portal.yourfirm.eu"
                    className="w-full rounded-sm border border-rule-strong bg-paper px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  />
                </div>

                {/* Client UI Languages */}
                <div className="space-y-2">
                  <p className="text-[11px] font-medium text-ink-secondary">
                    Client-facing UI languages{" "}
                    <span className="font-mono text-[10px] text-ink-muted">
                      (€0 extra · from client-reviewed copy)
                    </span>
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-sm border border-ink bg-ink px-2.5 py-1.5 font-mono text-[11px] font-semibold text-sheet">
                      <Check className="h-3 w-3" aria-hidden="true" />
                      <span>EN (Included)</span>
                    </span>
                    {OPTIONAL_LANGUAGES.map((lang) => {
                      const active = selectedLanguages.includes(lang.id);
                      return (
                        <button
                          key={lang.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleLanguage(lang.id)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-sm border px-2.5 py-1.5 font-mono text-[11px] transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                            active
                              ? "border-ink bg-accent-soft/60 font-semibold text-ink"
                              : "border-rule bg-paper text-ink-secondary hover:border-rule-strong hover:text-ink"
                          }`}
                        >
                          {active && (
                            <Check
                              className="h-3 w-3 text-accent"
                              aria-hidden="true"
                            />
                          )}
                          <span>{lang.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="scope-notes"
                    className="mb-1 block text-[11px] font-medium text-ink-secondary"
                  >
                    Custom columns, ERP / portal notes, or sample file context
                  </label>
                  <textarea
                    id="scope-notes"
                    rows={2}
                    maxLength={300}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Need DE/EN toggle and custom supplier-ID column in CSV export..."
                    className="cv-autosize-textarea w-full rounded-sm border border-rule-strong bg-paper px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  />
                  <p className="mt-1.5 text-[11px] text-ink-muted">
                    Prepared locally until you click Send: never paste
                    confidential farmer coordinates or BOMs here.
                  </p>
                </div>
              </div>
            </fieldset>
          </div>

          {/* Step 07: Optional Built-In 15-Minute Review Slot */}
          <div className="py-7 first:pt-6 sm:py-8">
            <fieldset className="m-0 border-0 p-0">
              <legend className="mb-4 flex w-full flex-wrap items-baseline gap-x-2.5 gap-y-1 text-sm font-semibold text-ink">
                <span className="font-mono text-[11px] font-semibold tabular-nums text-brass">
                  07
                </span>
                <span>
                  15-minute review slot{" "}
                  <span className="text-xs font-normal text-ink-muted">
                    (EU, Finland EET/EEST &amp; Thailand ICT hours)
                  </span>
                </span>
              </legend>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-sm border border-rule bg-paper px-3.5 py-2.5 text-xs font-medium text-ink transition-colors hover:bg-recessed/70">
                <input
                  type="checkbox"
                  checked={includeSlot}
                  onChange={(e) => setIncludeSlot(e.target.checked)}
                  className="h-4 w-4 accent-accent"
                />
                <span>
                  Include a preferred 15-minute review slot (optional)
                </span>
              </label>

              {includeSlot && (
                <div className="mt-4 space-y-4 rounded-sm border border-rule bg-paper/65 p-4">
                  <div className="grid gap-3 sm:grid-cols-2 sm:items-end">
                    <div>
                      <label
                        htmlFor="scope-slot-date"
                        className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-ink-muted"
                      >
                        <Calendar
                          className="h-3 w-3 text-brass"
                          aria-hidden="true"
                        />
                        <span>Preferred Date</span>
                      </label>
                      <input
                        id="scope-slot-date"
                        type="date"
                        value={selectedDate}
                        min={clientToday}
                        onChange={(e) => setDateOverride(e.target.value)}
                        className="w-full rounded-sm border border-rule-strong bg-sheet px-3 py-2 font-mono text-xs text-ink focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      />
                    </div>
                    <div className="rounded-sm border border-rule bg-sheet px-3 py-2">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                        Selected Slot
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] font-semibold leading-snug tabular-nums text-accent">
                        {slotInfo.fullLabel}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                      <Clock
                        className="h-3 w-3 text-brass"
                        aria-hidden="true"
                      />
                      <span>
                        Choose 15-min window ({slotInfo.tzAbbr} · FI · TH)
                      </span>
                    </p>
                    <div
                      role="group"
                      aria-label="Preferred 15-minute time slot"
                      className="grid grid-cols-2 gap-1.5 sm:grid-cols-4"
                    >
                      {CALENDAR_TIME_SLOTS.map((slot) => {
                        const active = slotCet === slot.cet;
                        const times = getSlotTimes(slot.cet, slotInfo.dst);
                        return (
                          <button
                            key={slot.cet}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setSlotCet(slot.cet)}
                            className={`cursor-pointer rounded-sm border px-2 py-1.5 text-center font-mono text-[11px] tabular-nums transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                              active
                                ? "border-ink bg-ink font-semibold text-sheet"
                                : "border-rule bg-sheet text-ink-secondary hover:border-rule-strong hover:text-ink"
                            }`}
                          >
                            <span className="block">
                              {times.cet} {slotInfo.tzAbbr}
                            </span>
                            <span
                              className={`block text-[10px] ${
                                active ? "text-obsidian-muted" : "text-ink-muted"
                              }`}
                            >
                              {times.fi} FI · {times.th} TH
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-rule-subtle pt-3">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                      Add pre-filled scope invite to your calendar
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <a
                        href={calendarInvite.googleUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-between gap-2 rounded-sm border border-rule-strong bg-sheet px-3 py-2 text-xs font-semibold text-ink transition-colors hover:bg-recessed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none"
                      >
                        <span>Google Calendar</span>
                        <ExternalLink
                          className="h-3.5 w-3.5 shrink-0 text-accent"
                          aria-hidden="true"
                        />
                      </a>
                      <a
                        href={calendarInvite.outlook365Url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-between gap-2 rounded-sm border border-rule bg-sheet px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-rule-strong hover:bg-recessed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none"
                      >
                        <span>Outlook 365</span>
                        <ExternalLink
                          className="h-3.5 w-3.5 shrink-0 text-ink-muted"
                          aria-hidden="true"
                        />
                      </a>
                      <a
                        href={calendarInvite.outlookLiveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-between gap-2 rounded-sm border border-rule bg-sheet px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-rule-strong hover:bg-recessed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none"
                      >
                        <span>Outlook.com</span>
                        <ExternalLink
                          className="h-3.5 w-3.5 shrink-0 text-ink-muted"
                          aria-hidden="true"
                        />
                      </a>
                      <button
                        type="button"
                        onClick={() => void handleDownloadIcs()}
                        className="inline-flex cursor-pointer items-center justify-between gap-2 rounded-sm border border-rule bg-sheet px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-rule-strong hover:bg-recessed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none"
                      >
                        <span>
                          {icsDownloaded
                            ? "Downloaded (.ics)"
                            : "Apple / Desktop (.ics)"}
                        </span>
                        {icsDownloaded ? (
                          <Check
                            className="h-3.5 w-3.5 shrink-0 text-status-pass"
                            aria-hidden="true"
                          />
                        ) : (
                          <Download
                            className="h-3.5 w-3.5 shrink-0 text-accent"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </fieldset>
          </div>

          {/* Included vs Not Included Accordion */}
          <div className="py-6">
            <details className="group cv-details-smooth rounded-sm border border-rule bg-paper p-3.5 text-xs">
              <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-ink [&::-webkit-details-marker]:hidden">
                <span>What we include vs. exclude in every sprint</span>
                <ChevronDown
                  className="h-4 w-4 text-ink-muted transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </summary>
              <div className="mt-3 grid gap-4 border-t border-rule pt-3 text-ink-secondary sm:grid-cols-2">
                <div>
                  <p className="mb-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-status-pass">
                    Included
                  </p>
                  <ul className="list-disc space-y-1 pl-4">
                    <li>
                      100% source code &amp; brand ownership (optional EN / DE /
                      FR / NL client UI)
                    </li>
                    <li>
                      Your firm branding, presets &amp; deployment on your
                      domain
                    </li>
                    <li>
                      Free 15-Min Sample-File Review (€0) before you commit
                    </li>
                    <li>
                      30-calendar-day bug-fix warranty window post-handoff
                    </li>
                    <li>
                      Staging verification before ownership transfer
                      (14-calendar-day deemed acceptance; 5-business-day
                      material-defect cure period)
                    </li>
                  </ul>
                </div>
                <div>
                  <p className="mb-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-status-fix">
                    Excluded
                  </p>
                  <ul className="list-disc space-y-1 pl-4">
                    <li>Legal sign-off or Art. 2(40) compliance audits</li>
                    <li>TRACES NT filings under our name or EORI</li>
                    <li>Acting as PPWR Art. 17/45 Authorised Rep</li>
                  </ul>
                </div>
              </div>
            </details>
          </div>
        </div>
      </div>

      {/* Right Sticky Formatted EUR Proposal Sheet + Brief */}
      <div className="min-w-0 space-y-5 lg:sticky lg:top-20 lg:col-span-5 lg:self-start print:static print:space-y-4">
        <div
          aria-live="polite"
          className="print-sheet overflow-hidden rounded-md border border-rule bg-sheet"
        >
          {/* Obsidian Header Bar */}
          <div className="bg-obsidian px-5 py-4 text-obsidian-ink sm:px-6 print:border-b print:border-ink print:bg-obsidian print:px-5 print:py-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-brass-light">
                EUR Proposal Sheet · Excl. VAT
              </span>
              <span className="font-mono text-[11px] tabular-nums text-obsidian-muted">
                {estimate.isFullBuild
                  ? `~€${fmt(estimate.amortized24Mo)}/mo over 24 mo`
                  : "€0 · No invoice or SOW"}
              </span>
            </div>
            <h2 className="mt-2 font-display text-xl font-medium tracking-tight text-obsidian-ink">
              {estimate.tierName}
            </h2>
            <span className="mt-2 inline-block rounded-sm border border-obsidian-rule bg-obsidian-raised px-2 py-0.5 font-mono text-[10px] font-medium text-obsidian-ink">
              {estimate.turnaround}
            </span>
          </div>

          <div className="p-5 sm:p-6">
            {/* Itemized Breakdown */}
            <dl className="divide-y divide-rule-subtle border-b border-rule text-xs">
              {estimate.lineItems.map((li) => (
                <div
                  key={li.label}
                  className="flex items-start justify-between gap-3 py-2"
                >
                  <dt className="text-ink-secondary">{li.label}</dt>
                  <dd className="shrink-0 font-mono font-medium tabular-nums text-ink">
                    {li.amount > 0
                      ? `€${fmt(li.amount)}`
                      : estimate.isFullBuild
                        ? "Incl."
                        : "€0"}
                  </dd>
                </div>
              ))}
              {estimate.bundleSavings > 0 && (
                <div className="flex items-center justify-between gap-3 py-2 text-status-pass">
                  <dt className="font-medium">
                    Dual-Module €{fmt(siteConfig.pricing.dualModule)} static cap
                    savings
                  </dt>
                  <dd className="font-mono font-semibold tabular-nums">
                    -€{fmt(estimate.bundleSavings)}
                  </dd>
                </div>
              )}
              <div className="flex items-baseline justify-between gap-3 py-3">
                <dt className="font-semibold text-ink">
                  Estimated Total (excl. VAT)
                </dt>
                <dd className="font-mono text-xl font-semibold tabular-nums text-accent">
                  €{fmt(estimate.total)}
                </dd>
              </div>
            </dl>

            {!estimate.isFullBuild && (
              <div className="no-print mt-4">
                <Link
                  href="/#book"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-ink px-4 py-2.5 text-sm font-semibold text-sheet transition-colors hover:bg-ink-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 motion-reduce:transition-none"
                >
                  <span>Schedule Free File Review</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            )}

            <p className="mt-3 text-xs leading-snug text-ink-secondary">
              <span className="font-semibold text-ink">Payment schedule:</span>{" "}
              {estimate.paymentSchedule.label}
            </p>

            {/* Compact Timeline Bar */}
            <div className="mt-4">
              <div className="mb-1 grid grid-cols-3 gap-2 font-mono text-[10px] leading-tight text-ink-muted">
                <span className="text-left">
                  {estimate.paymentSchedule.barSteps[0]}
                </span>
                <span className="text-center">
                  {estimate.paymentSchedule.barSteps[1]}
                </span>
                <span className="text-right">
                  {estimate.paymentSchedule.barSteps[2]}
                </span>
              </div>
              <div className="grid h-1.5 grid-cols-3 gap-1">
                <div className="rounded-l-xs bg-ink" />
                <div className="bg-accent" />
                <div className="rounded-r-xs bg-brass" />
              </div>
            </div>

            <p className="mt-3.5 text-xs leading-relaxed text-ink-secondary">
              {estimate.rationale}
            </p>

            {(hasByoc || deploymentId === "eu-db") && (
              <div className="mt-3.5 flex items-start gap-2 rounded-sm border border-status-fix-border bg-status-fix-bg p-2.5 text-[11px] text-ink">
                <AlertTriangle
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-fix"
                  aria-hidden="true"
                />
                <span>
                  <strong className="font-semibold">Hosting note:</strong>{" "}
                  {deploymentId === "eu-db"
                    ? "Multi-workspace portals require your firm’s private EU server or cloud database (beyond static hosting)."
                    : "A direct TRACES NT Acceptance connection requires a private EU server using your firm’s own credentials (beyond static hosting)."}
                </span>
              </div>
            )}

            <ul className="mt-4 space-y-1.5 text-xs text-ink-secondary">
              <li className="flex items-start gap-2">
                <Check
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <span>
                  Includes custom client branding + optional EN / DE / FR / NL
                  client-facing UI at no extra cost.
                </span>
              </li>
              {deploymentId === "static" && !hasByoc && (
                <li className="flex items-start gap-2">
                  <Check
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                  <span>
                    Your EU static host or Cloudflare Pages (€0–€5/mo,
                    commercial OK), or Vercel Pro (~€20/mo; Hobby is
                    non-commercial).
                  </span>
                </li>
              )}
              <li className="flex items-start gap-2">
                <Check
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <span>
                  Start with a Free 15-Min Sample-File Review (€0). Build
                  timelines start once signed SOW, cleared Wise EUR bank
                  transfer, and required intake assets are received; backed by
                  our on-time staging refund commitment.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <span>
                  Consultancy Multi-Client Rollout: €0 royalties; deploy extra
                  standalone client domains for €750–€950 per additional domain.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <span>{siteConfig.vatNote}</span>
              </li>
            </ul>

            <p className="no-print mt-3 text-xs">
              <Link
                href="/sow-preview/"
                className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-accent underline decoration-rule-strong underline-offset-4 transition-colors hover:text-accent-hover hover:decoration-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span>Preview Redacted Commercial SOW &amp; Acceptance Checklist</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </Link>
            </p>

            {/* Printable Partner / CFO Approval Summary */}
            <div className="mt-4 break-inside-avoid rounded-sm border border-rule bg-paper/70 p-3 text-[11px]">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink">
                Partner / CFO Approval Summary
              </p>
              <dl className="mt-2 divide-y divide-rule-subtle leading-snug">
                <div className="py-1.5">
                  <dt className="font-mono text-[10px] text-ink-muted">
                    Total (excl. VAT)
                  </dt>
                  <dd className="text-ink-secondary">
                    {estimate.isFullBuild ? (
                      <>
                        <span className="font-semibold tabular-nums text-ink">
                          €{fmt(estimate.total)} once
                        </span>{" "}
                        (~€{fmt(estimate.amortized24Mo)}/mo over 24 mo vs.
                        €199–€599/mo illustrative SaaS benchmark)
                      </>
                    ) : (
                      <>
                        <span className="font-semibold tabular-nums text-ink">
                          €0
                        </span>{" "}
                        · Free 15-Min Sample-File Review (fixed portal builds
                        start at €{fmt(siteConfig.pricing.portal)} once)
                      </>
                    )}
                  </dd>
                </div>
                <div className="py-1.5">
                  <dt className="font-mono text-[10px] text-ink-muted">
                    Privacy &amp; ISO 27001 / SOC 2
                  </dt>
                  <dd className="text-ink-secondary">
                    {isMultiWorkspace || hasByoc
                      ? "Deploys strictly inside your EU infrastructure under your certifications; 100% source code ownership transferred to your firm (private IT/DPO NDA briefings available)."
                      : "Zero-upload browser-only portal (no vendor DPA); 100% source code ownership transferred to your firm (private IT/DPO NDA briefings available)."}
                  </dd>
                </div>
                <div className="py-1.5">
                  <dt className="font-mono text-[10px] text-ink-muted">
                    Billing &amp; safeguards
                  </dt>
                  <dd className="text-ink-secondary">
                    Free 15-Min Sample-File Review first (€0). Fixed builds
                    bill via a single 100% upfront EUR invoice via Wise EUR bank
                    transfer only, backed by our on-time staging refund
                    commitment and 5-business-day material-defect cure.
                  </dd>
                </div>
                <div className="pt-1.5">
                  <dt className="font-mono text-[10px] text-ink-muted">
                    Acceptance &amp; warranty
                  </dt>
                  <dd className="text-ink-secondary">
                    Staging review (14-calendar-day deemed acceptance) +
                    5-business-day defect cure before ownership transfer,
                    followed by a 30-calendar-day bug-fix warranty window.
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* Shareable Brief & 1-Click Direct Email Send */}
        <div className="print-sheet rounded-md border border-rule bg-sheet p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-xs font-semibold text-ink">
              Ready-to-send scope brief
            </p>
            <div className="no-print flex flex-wrap items-center gap-2">
              <CopyButton
                text={shareUrl}
                label="Copy link"
                copiedLabel="Link copied"
                variant="subtle"
              />
              <CopyButton
                text={estimate.brief}
                label="Copy brief"
                copiedLabel="Brief copied"
                variant="subtle"
              />
            </div>
          </div>

          <pre className="mt-3 overflow-x-auto whitespace-pre-wrap rounded-sm border border-rule bg-paper p-3 font-mono text-[11px] leading-relaxed text-ink-secondary">
            {estimate.brief}
          </pre>

          <form
            id="scope-send-form"
            noValidate
            aria-label="Send scope brief"
            onSubmit={(e) => {
              e.preventDefault();
              void handleSendScopeBrief();
            }}
            className="no-print mt-4 space-y-3"
          >
            {showQuickEmailField ? (
              <div>
                <label
                  htmlFor="scope-quick-work-email"
                  className="mb-1 block text-[11px] font-medium text-ink-secondary"
                >
                  Your work email{" "}
                  <span className="font-mono text-[10px] text-brass">
                    (so our team can reply within 1 business day)
                  </span>
                </label>
                <input
                  ref={quickEmailRef}
                  id="scope-quick-work-email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  maxLength={120}
                  value={workEmail}
                  onChange={(e) => {
                    setWorkEmail(e.target.value);
                    setUsedQuickEmail(true);
                    if (emailError) setEmailError("");
                  }}
                  placeholder="e.g. partner@yourfirm.eu"
                  aria-invalid={emailError ? "true" : "false"}
                  aria-describedby={
                    emailError ? "scope-email-error" : undefined
                  }
                  className={`cv-field-validated w-full rounded-sm border bg-paper px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    emailError ? "border-status-block" : "border-rule-strong"
                  }`}
                />
              </div>
            ) : (
              <p className="rounded-sm border border-rule bg-paper px-3 py-2 font-mono text-[11px] text-ink-secondary">
                Reply-to email from Step 06:{" "}
                <span className="font-semibold text-ink">
                  {workEmail.trim()}
                </span>
              </p>
            )}

            {hasAdClick && (
              <label className="flex cursor-pointer items-start gap-2 rounded-sm border border-rule bg-paper/75 px-3 py-2 text-[11px] leading-snug text-ink-secondary">
                <input
                  type="checkbox"
                  checked={adConsent}
                  onChange={(e) => setAdConsent(e.target.checked)}
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-accent"
                />
                <span>
                  Optional (Art. 6(1)(a) GDPR): allow measuring this search-ad
                  click (Ad Personalization stays Denied; zero cookies).
                </span>
              </label>
            )}

            {emailError && (
              <p
                id="scope-email-error"
                role="alert"
                className="rounded-sm border border-status-block-border bg-status-block-bg px-3 py-2 text-xs text-status-block"
              >
                {emailError}
              </p>
            )}

            <button
              type="submit"
              disabled={sending}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-ink px-4 py-2.5 text-sm font-semibold text-sheet transition-colors hover:bg-ink-hover disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 motion-reduce:transition-none"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>
                {sending
                  ? "Sending scope brief..."
                  : "Send Scope Brief to Our Team"}
              </span>
            </button>

            {sendStatus && (
              <div
                role={sendStatus.tone === "ok" ? "status" : "alert"}
                aria-live="polite"
                className={`rounded-sm border px-3 py-2.5 text-xs leading-relaxed ${
                  sendStatus.tone === "ok"
                    ? "border-status-pass-border bg-status-pass-bg text-status-pass"
                    : "border-status-block-border bg-status-block-bg text-status-block"
                }`}
              >
                {sendStatus.message}
              </div>
            )}

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {!emailIsPlaceholder && (
                <a
                  href={estimate.mailtoHref}
                  className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-rule bg-paper px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-rule-strong hover:bg-recessed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none sm:col-span-2"
                >
                  <Mail className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>Open in Email App</span>
                </a>
              )}

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-sm border border-rule bg-paper px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-rule-strong hover:bg-recessed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none"
              >
                <Printer
                  className="h-3.5 w-3.5 text-accent"
                  aria-hidden="true"
                />
                <span>Print / Save Scope PDF</span>
              </button>

              {!emailIsPlaceholder && (
                <CopyButton
                  text={siteConfig.email}
                  label="Copy Email"
                  copiedLabel="Email copied"
                  variant="subtle"
                  className="w-full justify-center"
                />
              )}
            </div>
          </form>

          <p className="mt-3 text-[11px] text-ink-muted">
            Automated estimate only: we confirm the final SOW after reviewing
            your schemas and deployment target. Replies within 1 business day
            (Finland EET/EEST · Thailand ICT, UTC+7).
          </p>
        </div>
      </div>
    </div>
  );
}
