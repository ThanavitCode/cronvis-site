export interface BrandColorSwatch {
  id: string;
  label: string;
  hex: string;
}

export const BRAND_COLOR_SWATCHES: readonly BrandColorSwatch[] = [
  { id: "obsidian", label: "Obsidian", hex: "#14171A" },
  { id: "prussian", label: "Prussian", hex: "#123552" },
  { id: "forest", label: "Forest", hex: "#064E3B" },
  { id: "indigo", label: "Indigo", hex: "#1E1B4B" },
];

export const DEFAULT_WHITE_LABEL = {
  brandName: "Cronvis Preview",
  domainLabel: "portal.yourfirm.eu",
  headerBg: "#14171A",
  accentBg: "#123552",
  accentText: "#D6E4F0",
  badgeLabel: "Self-Hosted Portal Preview",
} as const;

export function parseLegacyPresetColor(raw: string | null): string {
  if (raw === "nordic") return "#064E3B";
  if (raw === "rhein") return "#1E1B4B";
  return "";
}

export function sanitizeBrandName(raw: string | null): string {
  if (!raw) return "";
  return raw.replace(/[\r\n\t<>]/g, " ").trim().slice(0, 40);
}

export function sanitizeHexColor(raw: string | null): string {
  if (!raw) return "";
  const cleaned = raw.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return "";
  return `#${cleaned.toUpperCase()}`;
}

function srgbChannelToLinear(channel255: number): number {
  const c = channel255 / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function relativeLuminance(r: number, g: number, b: number): number {
  return (
    0.2126 * srgbChannelToLinear(r) +
    0.7152 * srgbChannelToLinear(g) +
    0.0722 * srgbChannelToLinear(b)
  );
}

const DARK_INK_LUMINANCE = relativeLuminance(0x17, 0x16, 0x14);

export function getContrastText(hex: string): "#FFFFFF" | "#171614" {
  const clean = sanitizeHexColor(hex);
  if (!clean) return "#FFFFFF";
  const r = parseInt(clean.slice(1, 3), 16);
  const g = parseInt(clean.slice(3, 5), 16);
  const b = parseInt(clean.slice(5, 7), 16);
  const lum = relativeLuminance(r, g, b);
  const contrastWhite = 1.05 / (lum + 0.05);
  const contrastDark = (lum + 0.05) / (DARK_INK_LUMINANCE + 0.05);
  return contrastWhite >= contrastDark ? "#FFFFFF" : "#171614";
}

export function getBrandInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((w) => /[a-zA-Z0-9]/.test(w));
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }
  return "CV";
}

export function deriveBrandDomain(customBrand: string, fallbackDomain: string): string {
  const cleaned = customBrand.trim();
  if (!cleaned) return fallbackDomain;
  const slug = cleaned
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 28);
  return slug ? `portal.${slug}.eu` : fallbackDomain;
}
