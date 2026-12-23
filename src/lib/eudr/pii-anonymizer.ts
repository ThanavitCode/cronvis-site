export interface AnonymizeGeoJsonResult {
  anonymizedJson: string;
  lookupCsv: string;
  strippedFieldCount: number;
  featureCount: number;
  supplierCount: number;
}

export interface RehydrateGeoJsonResult {
  rehydratedJson: string;
  restoredFieldCount: number;
  featureCount: number;
  unmatchedRowCount: number;
}

interface LookupRow {
  plotId: string;
  supplierId: string;
  featureIndex: number;
  propertyKey: string;
  originalValue: string;
}

const PII_NORMALIZED_KEYS = new Set([
  "producername",
  "producer",
  "farmer",
  "farmername",
  "owner",
  "ownername",
  "name",
  "email",
  "emailaddress",
  "phone",
  "phonenumber",
  "contact",
  "contactname",
  "address",
  "streetaddress",
  "taxid",
  "vatid",
]);

const SUPPLIER_IDENTITY_PRIORITY = [
  "producername",
  "producer",
  "farmer",
  "farmername",
  "owner",
  "ownername",
  "name",
  "email",
  "emailaddress",
];

function normalizeKey(key: string): string {
  return key.toLowerCase().replace(/[_\s-]+/g, "");
}

function isPiiKey(key: string): boolean {
  return PII_NORMALIZED_KEYS.has(normalizeKey(key));
}

function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function unescapeCsvCell(value: string): string {
  if (/^'[=+\-@\t\r]/.test(value)) {
    return value.slice(1);
  }
  return value;
}

function parseCsvRows(raw: string): string[][] {
  const text = raw.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\r") {
      row.push(cell);
      cell = "";
      if (row.some((c) => c.length > 0)) {
        rows.push(row);
      }
      row = [];
      if (text[i + 1] === "\n") i += 1;
    } else if (ch === "\n") {
      row.push(cell);
      cell = "";
      if (row.some((c) => c.length > 0)) {
        rows.push(row);
      }
      row = [];
    } else {
      cell += ch;
    }
  }

  row.push(cell);
  if (row.some((c) => c.length > 0)) {
    rows.push(row);
  }
  return rows;
}

function parseFeatureCollection(rawText: string): {
  root: Record<string, unknown>;
  features: Record<string, unknown>[];
} {
  const cleaned = rawText.replace(/^\uFEFF/, "").trim();
  if (!cleaned) {
    throw new Error("Input GeoJSON is empty.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error("Invalid JSON. Paste or drop a valid GeoJSON FeatureCollection.");
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Expected a GeoJSON FeatureCollection object.");
  }

  const root = parsed as Record<string, unknown>;
  if (root.type !== "FeatureCollection" || !Array.isArray(root.features)) {
    throw new Error(
      'Expected a GeoJSON object with "type": "FeatureCollection" and a "features" array.',
    );
  }

  const features = root.features.filter(
    (item): item is Record<string, unknown> =>
      Boolean(item) && typeof item === "object" && !Array.isArray(item),
  );

  return { root, features };
}

function formatOpaqueId(prefix: string, index: number): string {
  return `${prefix}-${String(index).padStart(3, "0")}`;
}

function stringifyOriginalValue(value: unknown): string {
  if (typeof value === "string") return value;
  if (value === null || value === undefined) return "";
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return JSON.stringify(value);
}

function restoreOriginalValue(rawValue: string): unknown {
  const unescaped = unescapeCsvCell(rawValue);
  if (
    (unescaped.startsWith("{") && unescaped.endsWith("}")) ||
    (unescaped.startsWith("[") && unescaped.endsWith("]"))
  ) {
    try {
      return JSON.parse(unescaped);
    } catch {
      return unescaped;
    }
  }
  return unescaped;
}

function extractSupplierSignature(
  props: Record<string, unknown>,
  featureIndex: number,
): string {
  const normalizedEntries = new Map<string, string>();
  for (const [key, value] of Object.entries(props)) {
    if (value === null || value === undefined) continue;
    const str = stringifyOriginalValue(value).trim();
    if (!str) continue;
    normalizedEntries.set(normalizeKey(key), str.toLowerCase());
  }

  for (const candidate of SUPPLIER_IDENTITY_PRIORITY) {
    const val = normalizedEntries.get(candidate);
    if (val) return `${candidate}:${val}`;
  }

  return `__plot_only_${featureIndex}`;
}

export function anonymizeGeoJson(rawText: string): AnonymizeGeoJsonResult {
  const { root, features } = parseFeatureCollection(rawText);

  const supplierMap = new Map<string, string>();
  const lookupRows: LookupRow[] = [];
  let strippedFieldCount = 0;

  const anonymizedFeatures = features.map((feature, idx) => {
    const rawProps =
      feature.properties &&
      typeof feature.properties === "object" &&
      !Array.isArray(feature.properties)
        ? (feature.properties as Record<string, unknown>)
        : {};

    const plotId = formatOpaqueId("PLOT", idx + 1);
    const sig = extractSupplierSignature(rawProps, idx);
    let supplierId = supplierMap.get(sig);
    if (!supplierId) {
      supplierId = formatOpaqueId("SUP", supplierMap.size + 1);
      supplierMap.set(sig, supplierId);
    }

    const nextProps: Record<string, unknown> = {};
    let hadProducerName = false;

    for (const [key, value] of Object.entries(rawProps)) {
      if (isPiiKey(key)) {
        const origStr = stringifyOriginalValue(value);
        if (origStr !== "") {
          lookupRows.push({
            plotId,
            supplierId,
            featureIndex: idx,
            propertyKey: key,
            originalValue: origStr,
          });
          strippedFieldCount += 1;
        }
        if (normalizeKey(key) === "producername") {
          hadProducerName = true;
        }
        continue;
      }

      // Preserve non-PII fields such as Area, ProducerCountry, ProductionPlace, and commodity codes
      nextProps[key] = value;
    }

    nextProps.PlotID = plotId;
    if (hadProducerName || nextProps.ProducerName === undefined) {
      nextProps.ProducerName = supplierId;
    }

    return {
      ...feature,
      properties: nextProps,
    };
  });

  const outputRoot: Record<string, unknown> = {
    ...root,
    type: "FeatureCollection",
    features: anonymizedFeatures,
  };

  const csvHeader = [
    "PlotID",
    "SupplierID",
    "FeatureIndex",
    "PropertyKey",
    "OriginalValue",
  ];
  const csvLines = [
    csvHeader,
    ...lookupRows.map((row) => [
      row.plotId,
      row.supplierId,
      String(row.featureIndex),
      row.propertyKey,
      row.originalValue,
    ]),
  ].map((cols) => cols.map((cell) => escapeCsvCell(cell)).join(","));

  return {
    anonymizedJson: JSON.stringify(outputRoot, null, 2),
    lookupCsv: `\uFEFF${csvLines.join("\r\n")}`,
    strippedFieldCount,
    featureCount: anonymizedFeatures.length,
    supplierCount: supplierMap.size,
  };
}

export function rehydrateGeoJson(
  anonymizedText: string,
  lookupCsvText: string,
): RehydrateGeoJsonResult {
  const { root, features } = parseFeatureCollection(anonymizedText);
  const csvRows = parseCsvRows(lookupCsvText);

  if (csvRows.length < 2) {
    throw new Error(
      "Lookup CSV must contain a header row and at least one mapping row.",
    );
  }

  const header = csvRows[0].map((h) => h.trim().toLowerCase());
  const plotCol = header.indexOf("plotid");
  const supCol = header.indexOf("supplierid");
  const idxCol = header.indexOf("featureindex");
  const keyCol = header.indexOf("propertykey");
  const valCol = header.indexOf("originalvalue");

  if (keyCol === -1 || valCol === -1 || (plotCol === -1 && supCol === -1)) {
    throw new Error(
      "Lookup CSV header must include PlotID (or SupplierID), PropertyKey, and OriginalValue.",
    );
  }

  const rows: LookupRow[] = [];
  for (let i = 1; i < csvRows.length; i += 1) {
    const cols = csvRows[i];
    const propertyKey = (cols[keyCol] ?? "").trim();
    if (!propertyKey) continue;
    const rawIdx = idxCol >= 0 ? Number(cols[idxCol]) : Number.NaN;
    rows.push({
      plotId: plotCol >= 0 ? (cols[plotCol] ?? "").trim() : "",
      supplierId: supCol >= 0 ? (cols[supCol] ?? "").trim() : "",
      featureIndex: Number.isInteger(rawIdx) && rawIdx >= 0 ? rawIdx : -1,
      propertyKey,
      originalValue: cols[valCol] ?? "",
    });
  }

  const clonedFeatures = features.map((feature) => ({
    ...feature,
    properties:
      feature.properties &&
      typeof feature.properties === "object" &&
      !Array.isArray(feature.properties)
        ? { ...(feature.properties as Record<string, unknown>) }
        : {},
  }));

  const byPlotId = new Map<string, number>();
  const bySupplierId = new Map<string, number[]>();

  clonedFeatures.forEach((feature, idx) => {
    const props = feature.properties;
    const plotIdCandidate =
      typeof props.PlotID === "string"
        ? props.PlotID.trim()
        : typeof props.plot_id === "string"
          ? props.plot_id.trim()
          : "";
    if (plotIdCandidate) {
      byPlotId.set(plotIdCandidate, idx);
    }

    const supCandidate =
      typeof props.ProducerName === "string" ? props.ProducerName.trim() : "";
    if (supCandidate && /^SUP-\d+$/i.test(supCandidate)) {
      const list = bySupplierId.get(supCandidate.toUpperCase()) ?? [];
      list.push(idx);
      bySupplierId.set(supCandidate.toUpperCase(), list);
    }
  });

  let restoredFieldCount = 0;
  let unmatchedRowCount = 0;

  for (const row of rows) {
    let targetIndices: number[] = [];

    if (row.plotId && byPlotId.has(row.plotId)) {
      targetIndices = [byPlotId.get(row.plotId)!];
    } else if (
      row.featureIndex >= 0 &&
      row.featureIndex < clonedFeatures.length &&
      (!row.plotId ||
        clonedFeatures[row.featureIndex].properties.PlotID === undefined)
    ) {
      targetIndices = [row.featureIndex];
    } else if (
      row.supplierId &&
      bySupplierId.has(row.supplierId.toUpperCase())
    ) {
      targetIndices = bySupplierId.get(row.supplierId.toUpperCase()) ?? [];
    }

    if (targetIndices.length === 0) {
      unmatchedRowCount += 1;
      continue;
    }

    const restored = restoreOriginalValue(row.originalValue);
    for (const targetIdx of targetIndices) {
      clonedFeatures[targetIdx].properties[row.propertyKey] = restored;
      restoredFieldCount += 1;
    }
  }

  for (const feature of clonedFeatures) {
    if ("PlotID" in feature.properties) {
      delete feature.properties.PlotID;
    }
  }

  const outputRoot: Record<string, unknown> = {
    ...root,
    type: "FeatureCollection",
    features: clonedFeatures,
  };

  return {
    rehydratedJson: JSON.stringify(outputRoot, null, 2),
    restoredFieldCount,
    featureCount: clonedFeatures.length,
    unmatchedRowCount,
  };
}
