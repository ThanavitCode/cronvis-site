import {
  DEFAULT_WHITE_LABEL,
  sanitizeBrandName,
  sanitizeHexColor,
} from "./whitelabel";

export const WHITE_LABEL_STORAGE_KEY = "cronvis:whitelabel:v1";
export const WHITE_LABEL_EVENT = "cronvis:whitelabel-change";

export interface StoredWhiteLabel {
  brand: string;
  color: string;
}

const EMPTY_WHITE_LABEL: StoredWhiteLabel = { brand: "", color: "" };

export function subscribeStoredWhiteLabel(
  onStoreChange: () => void,
): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  const handleCustom = () => onStoreChange();
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === WHITE_LABEL_STORAGE_KEY) {
      onStoreChange();
    }
  };
  window.addEventListener(WHITE_LABEL_EVENT, handleCustom);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener(WHITE_LABEL_EVENT, handleCustom);
    window.removeEventListener("storage", handleStorage);
  };
}

export function getStoredWhiteLabelRaw(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.sessionStorage.getItem(WHITE_LABEL_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function getServerWhiteLabelRaw(): string {
  return "";
}

export function parseStoredWhiteLabel(raw: string): StoredWhiteLabel {
  if (!raw) return EMPTY_WHITE_LABEL;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) {
      return EMPTY_WHITE_LABEL;
    }
    const record = parsed as Record<string, unknown>;
    const brand = sanitizeBrandName(
      typeof record.brand === "string" ? record.brand : null,
    );
    const hex = sanitizeHexColor(
      typeof record.color === "string" ? record.color : null,
    );
    const color = hex === DEFAULT_WHITE_LABEL.headerBg ? "" : hex;
    return { brand, color };
  } catch {
    return EMPTY_WHITE_LABEL;
  }
}

export function writeStoredWhiteLabel(brand: string, color: string): void {
  if (typeof window === "undefined") return;
  try {
    const cleanBrand = sanitizeBrandName(brand);
    const rawHex = sanitizeHexColor(color);
    const cleanColor = rawHex === DEFAULT_WHITE_LABEL.headerBg ? "" : rawHex;
    const prev = window.sessionStorage.getItem(WHITE_LABEL_STORAGE_KEY) ?? "";
    if (!cleanBrand && !cleanColor) {
      if (prev === "") return;
      window.sessionStorage.removeItem(WHITE_LABEL_STORAGE_KEY);
    } else {
      const next = JSON.stringify({ brand: cleanBrand, color: cleanColor });
      if (prev === next) return;
      window.sessionStorage.setItem(WHITE_LABEL_STORAGE_KEY, next);
    }
    window.dispatchEvent(new Event(WHITE_LABEL_EVENT));
  } catch {
    // Ignore storage quota / privacy-mode errors
  }
}

export function buildWhiteLabelQuery(brand: string, color: string): string {
  const params = new URLSearchParams();
  const cleanBrand = sanitizeBrandName(brand);
  if (cleanBrand.length > 0) {
    params.set("brand", cleanBrand);
  }
  const cleanHex = sanitizeHexColor(color);
  if (cleanHex && cleanHex !== DEFAULT_WHITE_LABEL.headerBg) {
    params.set("color", cleanHex.slice(1));
  }
  return params.toString();
}
