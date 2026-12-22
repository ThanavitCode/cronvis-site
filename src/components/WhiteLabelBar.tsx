"use client";

import { useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ChevronDown, ImagePlus, Palette, RotateCcw, X } from "lucide-react";
import {
  BRAND_COLOR_SWATCHES,
  DEFAULT_WHITE_LABEL,
  sanitizeHexColor,
} from "@/config/whitelabel";
import { siteConfig } from "@/config/site";
import { CopyButton } from "@/components/CopyButton";

const MAX_LOGO_BYTES = 256 * 1024;
const ALLOWED_LOGO_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
]);

function subscribeNoop() {
  return () => {};
}

export interface WhiteLabelBarProps {
  customBrand: string;
  customColor: string;
  logoDataUrl: string;
  onCustomBrandChange: (name: string) => void;
  onCustomColorChange: (hex: string) => void;
  onLogoChange: (dataUrl: string) => void;
  routePath: string;
  cleanPreview?: boolean;
}

export function WhiteLabelBar({
  customBrand,
  customColor,
  logoDataUrl,
  onCustomBrandChange,
  onCustomColorChange,
  onLogoChange,
  routePath,
  cleanPreview = false,
}: WhiteLabelBarProps) {
  const uid = useId();
  const drawerId = `${uid}-customize`;
  const colorPickerId = `${uid}-color`;
  const logoUploadId = `${uid}-logo`;

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [logoError, setLogoError] = useState<string>("");
  const [hexDraft, setHexDraft] = useState<string | null>(null);
  const [customizeOpen, setCustomizeOpen] = useState<boolean>(false);
  const [cleanExpanded, setCleanExpanded] = useState<boolean>(false);

  const origin = useSyncExternalStore(
    subscribeNoop,
    () => window.location.origin,
    () => siteConfig.domain.replace(/\/$/, ""),
  );

  const effectiveHex = customColor || DEFAULT_WHITE_LABEL.headerBg;
  const shownHex = hexDraft ?? effectiveHex;
  const hasCustomColor = Boolean(
    customColor && customColor !== DEFAULT_WHITE_LABEL.headerBg,
  );
  const hasCustomVisual = hasCustomColor || Boolean(logoDataUrl);
  const panelVisible = customizeOpen || Boolean(logoError);

  const shareUrl = useMemo(() => {
    const params = new URLSearchParams();
    const cleanedBrand = customBrand.trim().slice(0, 40);
    if (cleanedBrand.length > 0) {
      params.set("brand", cleanedBrand);
    }
    const cleanHex = sanitizeHexColor(customColor);
    if (cleanHex && cleanHex !== DEFAULT_WHITE_LABEL.headerBg) {
      params.set("color", cleanHex.slice(1));
    }
    const qs = params.toString();
    return `${origin}${routePath}${qs ? `?${qs}` : ""}`;
  }, [origin, customBrand, customColor, routePath]);

  function handleSwatchClick(hex: string) {
    setHexDraft(null);
    onCustomColorChange(hex === DEFAULT_WHITE_LABEL.headerBg ? "" : hex);
  }

  function handleHexInput(raw: string) {
    setHexDraft(raw);
    const cleaned = sanitizeHexColor(raw);
    if (cleaned) {
      onCustomColorChange(cleaned);
    } else if (raw.trim() === "") {
      onCustomColorChange("");
    }
  }

  function handleHexBlur() {
    if (hexDraft === null) return;
    const cleaned = sanitizeHexColor(hexDraft);
    if (cleaned) {
      onCustomColorChange(cleaned);
    } else if (hexDraft.trim() === "") {
      onCustomColorChange("");
    }
    setHexDraft(null);
  }

  function handleLogoSelect(file: File | undefined) {
    setLogoError("");
    if (!file) return;
    const isSvgExt = file.name.toLowerCase().endsWith(".svg");
    if (!ALLOWED_LOGO_TYPES.has(file.type) && !isSvgExt) {
      setLogoError("Logo must be PNG, JPEG, WebP, or SVG.");
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setLogoError("Logo exceeds 256 KB limit.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (
        typeof reader.result === "string" &&
        reader.result.startsWith("data:image/")
      ) {
        onLogoChange(reader.result);
      } else {
        setLogoError("Could not read image data.");
      }
    };
    reader.onerror = () => {
      setLogoError("Failed to read local logo file.");
    };
    reader.readAsDataURL(file);
  }

  function clearLogo() {
    setLogoError("");
    onLogoChange("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  const trimmedBrand = customBrand.trim();
  if (cleanPreview && trimmedBrand.length > 0 && !cleanExpanded) {
    return (
      <div className="no-print flex flex-wrap items-center justify-between gap-2 rounded-sm border border-rule bg-sheet px-3.5 py-2 text-xs">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-xs border border-rule-strong/50"
            style={{ backgroundColor: effectiveHex }}
            aria-hidden="true"
          />
          <span className="truncate font-mono text-[11px] text-ink-secondary">
            Previewing branded portal for{" "}
            <strong className="font-semibold text-ink">{trimmedBrand}</strong>
          </span>
        </div>
        <button
          type="button"
          onClick={() => setCleanExpanded(true)}
          className="shrink-0 cursor-pointer font-mono text-[11px] font-semibold text-accent underline decoration-rule-strong underline-offset-4 transition-colors hover:text-accent-hover hover:decoration-accent motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          Customize branding
        </button>
      </div>
    );
  }

  return (
    <div className="no-print rounded-sm border border-rule bg-sheet px-3 py-2 sm:px-3.5">
      {/* Single-line docked utility bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:w-auto sm:flex-initial">
          <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
            <Palette className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>Branding</span>
          </span>

          <input
            type="text"
            maxLength={40}
            value={customBrand}
            onChange={(e) => onCustomBrandChange(e.target.value)}
            placeholder="Your firm name…"
            aria-label="Your firm name for white-label preview"
            className="w-full min-w-0 rounded-sm border border-rule bg-paper px-2.5 py-1 text-xs text-ink placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:w-44 sm:flex-none"
          />

          <div
            role="group"
            aria-label="Header brand color"
            className="inline-flex items-center gap-1.5"
          >
            {BRAND_COLOR_SWATCHES.map((swatch) => {
              const active = effectiveHex === swatch.hex;
              return (
                <button
                  key={swatch.id}
                  type="button"
                  title={`${swatch.label} (${swatch.hex})`}
                  aria-label={`Header color: ${swatch.label}`}
                  aria-pressed={active}
                  onClick={() => handleSwatchClick(swatch.hex)}
                  className={`h-5 w-5 shrink-0 cursor-pointer rounded-sm border transition-shadow motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 ${
                    active
                      ? "border-ink ring-2 ring-ink ring-offset-1 ring-offset-sheet"
                      : "border-rule-strong/60 hover:border-ink"
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                />
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
          <span className="hidden font-mono text-[10px] text-ink-muted lg:inline">
            Header &amp; print skin only; sample data unchanged
          </span>

          <button
            type="button"
            aria-expanded={panelVisible}
            aria-controls={drawerId}
            onClick={() => setCustomizeOpen((prev) => !prev)}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-sm border px-2.5 py-1 text-[11px] font-medium transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              panelVisible || hasCustomVisual
                ? "border-accent bg-accent-soft text-accent"
                : "border-rule bg-paper text-ink-secondary hover:border-rule-strong hover:text-ink"
            }`}
          >
            <span
              className="h-2.5 w-2.5 rounded-xs border border-rule-strong/50"
              style={{ backgroundColor: effectiveHex }}
              aria-hidden="true"
            />
            <span>Hex &amp; logo</span>
            <ChevronDown
              className={`h-3 w-3 transition-transform duration-150 motion-reduce:transition-none ${
                panelVisible ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          <CopyButton
            text={shareUrl}
            label="Copy link"
            copiedLabel="Link copied"
            variant="subtle"
            className="shrink-0 py-1 text-[11px]"
          />
        </div>
      </div>

      {/* Expandable hex & local logo drawer */}
      {panelVisible && (
        <div
          id={drawerId}
          className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2.5 border-t border-rule-subtle pt-2.5 text-xs"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <label
              htmlFor={colorPickerId}
              className="font-mono text-[11px] text-ink-muted"
            >
              Brand hex:
            </label>
            <input
              id={colorPickerId}
              type="color"
              value={effectiveHex}
              onChange={(e) => {
                setHexDraft(null);
                onCustomColorChange(sanitizeHexColor(e.target.value));
              }}
              aria-label="Pick brand header color"
              className="h-7 w-7 cursor-pointer rounded-sm border border-rule bg-sheet p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
            <input
              type="text"
              maxLength={7}
              value={shownHex}
              onChange={(e) => handleHexInput(e.target.value)}
              onBlur={handleHexBlur}
              placeholder="#14171A"
              aria-label="Brand hex code (#RRGGBB)"
              className="w-24 rounded-sm border border-rule bg-paper px-2 py-1 font-mono text-[11px] uppercase text-ink placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
            {hasCustomColor && (
              <button
                type="button"
                onClick={() => {
                  setHexDraft(null);
                  onCustomColorChange("");
                }}
                aria-label="Reset custom brand color"
                title="Reset color"
                className="inline-flex cursor-pointer items-center gap-1 rounded-sm border border-rule bg-sheet px-2 py-1 text-[11px] text-ink-secondary hover:border-rule-strong hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml,.png,.jpg,.jpeg,.webp,.svg"
              onChange={(e) => handleLogoSelect(e.target.files?.[0])}
              className="peer sr-only"
              id={logoUploadId}
            />
            <label
              htmlFor={logoUploadId}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-rule bg-paper px-2.5 py-1 text-[11px] font-medium text-ink hover:border-rule-strong peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-1"
            >
              <ImagePlus
                className="h-3.5 w-3.5 text-ink-muted"
                aria-hidden="true"
              />
              <span>
                {logoDataUrl ? "Change local logo" : "Upload logo (≤256 KB)"}
              </span>
            </label>

            {logoDataUrl && (
              <div className="inline-flex items-center gap-1.5 rounded-sm border border-rule bg-sheet px-2 py-0.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={logoDataUrl}
                  alt="Uploaded custom logo thumbnail"
                  className="h-5 max-w-[72px] object-contain"
                />
                <button
                  type="button"
                  onClick={clearLogo}
                  aria-label="Clear uploaded logo"
                  className="cursor-pointer rounded-xs p-0.5 text-ink-muted hover:bg-paper hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            )}

            <span className="font-mono text-[10px] text-ink-muted">
              {logoDataUrl
                ? "Local preview only (not sent in URL)"
                : "PNG/JPEG/WebP/SVG, browser-only"}
            </span>
            {logoError && (
              <span
                className="font-mono text-[11px] font-medium text-status-block"
                role="alert"
              >
                {logoError}
              </span>
            )}
          </div>

          <span className="w-full font-mono text-[10px] text-ink-muted">
            Header &amp; print skin only; sample data unchanged
          </span>
        </div>
      )}
    </div>
  );
}
