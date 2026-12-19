import type { RawCoord } from "@/lib/eudr/types";

export type CountryRiskTier = "HIGH" | "STANDARD" | "LOW" | "UNKNOWN";

const HIGH_RISK = new Set(["BY", "MM", "KP", "RU"]);

const STANDARD_RISK_MAJOR = new Set([
  "ID",
  "MY",
  "BR",
  "CO",
  "PE",
  "EC",
  "CI",
  "ET",
]);

const LOW_RISK_VERIFIED = new Set([
  "TH",
  "VN",
  "IN",
  "CN",
  "GH",
  "AT",
  "BE",
  "BG",
  "HR",
  "CY",
  "CZ",
  "DK",
  "EE",
  "FI",
  "FR",
  "DE",
  "GR",
  "HU",
  "IE",
  "IT",
  "LV",
  "LT",
  "LU",
  "MT",
  "NL",
  "PL",
  "PT",
  "RO",
  "SK",
  "SI",
  "ES",
  "SE",
  "US",
  "GB",
  "CA",
  "JP",
  "AU",
  "CH",
  "NO",
]);

export function getCountryRiskTier(iso2: string): CountryRiskTier {
  const code = iso2.trim().toUpperCase();
  if (!code) return "UNKNOWN";
  if (HIGH_RISK.has(code)) return "HIGH";
  if (STANDARD_RISK_MAJOR.has(code)) return "STANDARD";
  if (LOW_RISK_VERIFIED.has(code)) return "LOW";
  return "UNKNOWN";
}

export function getCountryRiskLabel(tier: CountryRiskTier): string {
  switch (tier) {
    case "HIGH":
      return "High Risk (9% operators & quantity)";
    case "STANDARD":
      return "Standard Risk (3% checks)";
    case "LOW":
      return "Low Risk (1% · Art. 13)";
    default:
      return "Check 2025/1093 Annex";
  }
}

/**
 * Generous country bounding boxes [minLon, minLat, maxLon, maxLat] for major
 * EUDR origins and EU hubs to catch swapped [lat, lon] even when <= 90 deg.
 */
const COUNTRY_BBOXES: Record<string, [number, number, number, number]> = {
  TH: [97.0, 5.4, 106.0, 20.6],
  VN: [102.0, 8.2, 110.0, 23.6],
  ID: [94.8, -11.2, 141.2, 6.2],
  MY: [99.4, 0.7, 119.5, 7.5],
  BR: [-74.2, -34.0, -34.5, 5.5],
  CO: [-79.2, -4.5, -66.7, 12.8],
  PE: [-81.5, -18.5, -68.5, 0.1],
  EC: [-81.2, -5.2, -75.0, 1.6],
  GH: [-3.4, 4.6, 1.3, 11.3],
  CI: [-8.7, 4.2, -2.4, 10.8],
  ET: [32.9, 3.3, 48.1, 15.0],
  IN: [68.0, 6.6, 97.6, 35.7],
  CN: [73.4, 18.0, 135.2, 53.7],
  PG: [140.8, -11.7, 156.0, -1.0],
  CM: [8.3, 1.5, 16.3, 13.2],
  NG: [2.6, 4.1, 14.8, 14.0],
  GT: [-92.4, 13.6, -88.1, 17.9],
  HN: [-89.5, 12.9, -83.0, 16.6],
  MX: [-117.3, 14.4, -86.5, 32.8],
  DE: [5.7, 47.2, 15.2, 55.2],
  FR: [-5.3, 41.2, 9.8, 51.2],
  NL: [3.2, 50.7, 7.3, 53.7],
  GB: [-8.7, 49.8, 1.9, 61.0],
  FI: [19.4, 59.7, 31.7, 70.2],
  US: [-179.2, 18.8, -66.8, 71.5],
};

export function isOutsideCountryBbox(
  iso2: string,
  coords: RawCoord[],
): boolean {
  const box = COUNTRY_BBOXES[iso2.trim().toUpperCase()];
  if (!box || coords.length === 0) return false;
  const [minLon, minLat, maxLon, maxLat] = box;
  return coords.some(
    (c) => c.lon < minLon || c.lon > maxLon || c.lat < minLat || c.lat > maxLat,
  );
}
