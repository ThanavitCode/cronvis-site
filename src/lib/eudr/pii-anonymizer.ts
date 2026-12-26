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

export interface AnonymizeCsvResult {
  anonymizedCsv: string;
  lookupCsv: string;
  strippedFieldCount: number;
  rowCount: number;
  supplierCount: number;
}

export interface RehydrateCsvResult {
  rehydratedCsv: string;
  restoredFieldCount: number;
  rowCount: number;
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
  "productionplace",
  "supplier",
  "suppliername",
  "company",
  "companyname",
  "farmer",
  "farmername",
  "owner",
  "ownername",
  "name",
  "firstname",
  "lastname",
  "email",
  "emailaddress",
  "phone",
  "phonenumber",
  "mobile",
  "tel",
  "telephone",
  "whatsapp",
  "contact",
  "contactname",
  "address",
  "street",
  "streetaddress",
  "taxid",
  "vatid",
  "nationalid",
  "iban",
]);

const SUPPLIER_IDENTITY_PRIORITY = [
  "producername",
  "producer",
  "supplier",
  "suppliername",
  "company",
  "companyname",
  "farmer",
  "farmername",
  "owner",
  "ownername",
  "name",
  "email",
  "emailaddress",
];

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_CANDIDATE_RE = /(?<!\d)(?:\+?\d[\d\s().-]{6,}\d)(?!\d)/g;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}(?:[T\s]\d{2}:\d{2}(?::\d{2})?)?$/;
const SAFE_NUMERIC_RE = /^-?\d+(?:\.\d+)?$/;
const INLINE_TOKEN_RE = /\[REDACTED-(?:EMAIL|PHONE)-\d{3,}\]/g;

function normalizeKey(key: string): string {
  return key.toLowerCase().replace(/[_\s-]+/g, "");
}

function isPiiKey(key: string): boolean {
  return PII_NORMALIZED_KEYS.has(normalizeKey(key));
}

function isForbiddenKey(key: string): boolean {
  return FORBIDDEN_KEYS.has(key);
}

function isLikelyPhone(candidate: string): boolean {
  const trimmed = candidate.trim();
  if (ISO_DATE_RE.test(trimmed)) return false;
  if (SAFE_NUMERIC_RE.test(trimmed) && trimmed.includes(".")) return false;
  const digits = trimmed.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15;
}

/**
 * Neutralizes spreadsheet formula injection on raw leading `\t`/`\r` or
 * trimmed-start `=`, `+`, `@`, or non-numeric `-` values.
 */
export function escapeCsvFormulaSafe(value: string): string {
  const rawUnsafe = /^[\t\r]/.test(value);
  const trimmed = value.trimStart();
  const trimUnsafe =
    trimmed.length > 0 &&
    /^[=+@-]/.test(trimmed) &&
    !(trimmed.startsWith("-") && SAFE_NUMERIC_RE.test(trimmed.trim()));
  const safe = rawUnsafe || trimUnsafe ? `'${value}` : value;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function unescapeCsvFormulaSafe(value: string): string {
  if (!value.startsWith("'")) return value;
  const rest = value.slice(1);
  const rawUnsafe = /^[\t\r]/.test(rest);
  const trimmed = rest.trimStart();
  const trimUnsafe =
    trimmed.length > 0 &&
    /^[=+@-]/.test(trimmed) &&
    !(trimmed.startsWith("-") && SAFE_NUMERIC_RE.test(trimmed.trim()));
  return rawUnsafe || trimUnsafe ? rest : value;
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
    throw new Error(
      "Invalid JSON. Paste or drop a valid GeoJSON FeatureCollection.",
    );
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
  const unescaped = unescapeCsvFormulaSafe(rawValue);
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
    if (isForbiddenKey(key) || value === null || value === undefined) continue;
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

function scrubInlinePii(
  input: string,
  state: {
    plotId: string;
    supplierId: string;
    featureIndex: number;
    lookupRows: LookupRow[];
    inlineCounter: { email: number; phone: number };
    strippedRef: { count: number };
  },
): string {
  let out = input.replace(EMAIL_RE, (match) => {
    state.inlineCounter.email += 1;
    const token = `[REDACTED-EMAIL-${String(state.inlineCounter.email).padStart(3, "0")}]`;
    state.lookupRows.push({
      plotId: state.plotId,
      supplierId: state.supplierId,
      featureIndex: state.featureIndex,
      propertyKey: token,
      originalValue: match,
    });
    state.strippedRef.count += 1;
    return token;
  });

  out = out.replace(PHONE_CANDIDATE_RE, (match) => {
    if (!isLikelyPhone(match)) return match;
    state.inlineCounter.phone += 1;
    const token = `[REDACTED-PHONE-${String(state.inlineCounter.phone).padStart(3, "0")}]`;
    state.lookupRows.push({
      plotId: state.plotId,
      supplierId: state.supplierId,
      featureIndex: state.featureIndex,
      propertyKey: token,
      originalValue: match,
    });
    state.strippedRef.count += 1;
    return token;
  });

  return out;
}

function scrubValueRecursive(
  value: unknown,
  pathPrefix: string,
  state: {
    plotId: string;
    supplierId: string;
    featureIndex: number;
    lookupRows: LookupRow[];
    inlineCounter: { email: number; phone: number };
    strippedRef: { count: number };
  },
): unknown {
  if (typeof value === "string") {
    return scrubInlinePii(value, state);
  }
  if (Array.isArray(value)) {
    return value.map((item, idx) =>
      scrubValueRecursive(item, `${pathPrefix}[${idx}]`, state),
    );
  }
  if (value && typeof value === "object") {
    const cleanObj: Record<string, unknown> = Object.create(null);
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (isForbiddenKey(k)) continue;
      const fullPath = pathPrefix ? `${pathPrefix}.${k}` : k;
      if (isPiiKey(k)) {
        const origStr = stringifyOriginalValue(v);
        if (origStr !== "") {
          state.lookupRows.push({
            plotId: state.plotId,
            supplierId: state.supplierId,
            featureIndex: state.featureIndex,
            propertyKey: fullPath,
            originalValue: origStr,
          });
          state.strippedRef.count += 1;
        }
        continue;
      }
      cleanObj[k] = scrubValueRecursive(v, fullPath, state);
    }
    return cleanObj;
  }
  return value;
}

function serializeLookupCsv(lookupRows: LookupRow[]): string {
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
  ].map((cols) => cols.map((cell) => escapeCsvFormulaSafe(cell)).join(","));
  return `\uFEFF${csvLines.join("\r\n")}`;
}

function parseLookupCsvRows(lookupCsvText: string): LookupRow[] {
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
    if (!propertyKey || isForbiddenKey(propertyKey)) continue;
    const rawIdx = idxCol >= 0 ? Number(cols[idxCol]) : Number.NaN;
    rows.push({
      plotId: plotCol >= 0 ? (cols[plotCol] ?? "").trim() : "",
      supplierId: supCol >= 0 ? (cols[supCol] ?? "").trim() : "",
      featureIndex: Number.isInteger(rawIdx) && rawIdx >= 0 ? rawIdx : -1,
      propertyKey,
      originalValue: cols[valCol] ?? "",
    });
  }
  return rows;
}

function setNestedPropertySafe(
  target: Record<string, unknown>,
  rawPath: string,
  value: unknown,
): boolean {
  const segments = rawPath.match(/[^.[\]]+/g);
  if (!segments || segments.length === 0) return false;
  if (segments.some((seg) => isForbiddenKey(seg))) return false;

  let cursor: Record<string, unknown> | unknown[] = target;
  for (let i = 0; i < segments.length - 1; i += 1) {
    const seg = segments[i];
    const nextSeg = segments[i + 1];
    const nextIsIndex = /^\d+$/.test(nextSeg);
    if (Array.isArray(cursor)) {
      const idx = Number(seg);
      if (!Number.isInteger(idx) || idx < 0) return false;
      if (cursor[idx] === undefined || typeof cursor[idx] !== "object" || cursor[idx] === null) {
        cursor[idx] = nextIsIndex ? [] : Object.create(null);
      }
      cursor = cursor[idx] as Record<string, unknown> | unknown[];
    } else {
      const existing = cursor[seg];
      if (existing === undefined || typeof existing !== "object" || existing === null) {
        cursor[seg] = nextIsIndex ? [] : Object.create(null);
      }
      cursor = cursor[seg] as Record<string, unknown> | unknown[];
    }
  }

  const leaf = segments[segments.length - 1];
  if (Array.isArray(cursor)) {
    const idx = Number(leaf);
    if (!Number.isInteger(idx) || idx < 0) return false;
    cursor[idx] = value;
  } else {
    cursor[leaf] = value;
  }
  return true;
}

function replaceTokensSinglePass(
  value: unknown,
  tokenMap: Map<string, string>,
  restoredCounter: { count: number },
): unknown {
  if (typeof value === "string") {
    return value.replace(INLINE_TOKEN_RE, (token) => {
      const hit = tokenMap.get(token);
      if (hit === undefined) return token;
      restoredCounter.count += 1;
      return hit;
    });
  }
  if (Array.isArray(value)) {
    return value.map((item) =>
      replaceTokensSinglePass(item, tokenMap, restoredCounter),
    );
  }
  if (value && typeof value === "object") {
    const next: Record<string, unknown> = Object.create(null);
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (isForbiddenKey(k)) continue;
      next[k] = replaceTokensSinglePass(v, tokenMap, restoredCounter);
    }
    return next;
  }
  return value;
}

export function anonymizeGeoJson(rawText: string): AnonymizeGeoJsonResult {
  const { root, features } = parseFeatureCollection(rawText);

  const supplierMap = new Map<string, string>();
  const lookupRows: LookupRow[] = [];
  const inlineCounter = { email: 0, phone: 0 };
  const strippedRef = { count: 0 };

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

    const state = {
      plotId,
      supplierId,
      featureIndex: idx,
      lookupRows,
      inlineCounter,
      strippedRef,
    };

    const nextProps: Record<string, unknown> = Object.create(null);
    let hadProducerName = false;

    for (const [key, value] of Object.entries(rawProps)) {
      if (isForbiddenKey(key)) continue;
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
          strippedRef.count += 1;
        }
        if (normalizeKey(key) === "producername") {
          hadProducerName = true;
        }
        continue;
      }
      nextProps[key] = scrubValueRecursive(value, key, state);
    }

    nextProps.PlotID = plotId;
    if (hadProducerName || nextProps.ProducerName === undefined) {
      nextProps.ProducerName = supplierId;
    }

    const nextFeature: Record<string, unknown> = Object.create(null);
    for (const [fk, fv] of Object.entries(feature)) {
      if (isForbiddenKey(fk) || fk === "properties") continue;
      if (fk === "name" && typeof fv === "string" && fv !== "") {
        lookupRows.push({
          plotId,
          supplierId,
          featureIndex: idx,
          propertyKey: "__feature.name",
          originalValue: fv,
        });
        strippedRef.count += 1;
        nextFeature.name = plotId;
      } else if (fk === "id" && typeof fv === "string" && fv !== "") {
        const scrubbedId = scrubInlinePii(fv, state);
        if (scrubbedId !== fv) {
          nextFeature.id = scrubbedId;
        } else if (EMAIL_RE.test(fv) || isLikelyPhone(fv)) {
          EMAIL_RE.lastIndex = 0;
          lookupRows.push({
            plotId,
            supplierId,
            featureIndex: idx,
            propertyKey: "__feature.id",
            originalValue: fv,
          });
          strippedRef.count += 1;
          nextFeature.id = plotId;
        } else {
          nextFeature.id = fv;
        }
      } else {
        nextFeature[fk] = fv;
      }
    }
    nextFeature.properties = nextProps;
    return nextFeature;
  });

  const outputRoot: Record<string, unknown> = Object.create(null);
  for (const [k, v] of Object.entries(root)) {
    if (isForbiddenKey(k) || k === "features") continue;
    outputRoot[k] = v;
  }
  outputRoot.type = "FeatureCollection";
  outputRoot.features = anonymizedFeatures;

  return {
    anonymizedJson: JSON.stringify(outputRoot, null, 2),
    lookupCsv: serializeLookupCsv(lookupRows),
    strippedFieldCount: strippedRef.count,
    featureCount: anonymizedFeatures.length,
    supplierCount: supplierMap.size,
  };
}

export function rehydrateGeoJson(
  anonymizedText: string,
  lookupCsvText: string,
): RehydrateGeoJsonResult {
  const { root, features } = parseFeatureCollection(anonymizedText);
  const rows = parseLookupCsvRows(lookupCsvText);

  const clonedFeatures = features.map((feature) => {
    const nextFeature: Record<string, unknown> = Object.create(null);
    for (const [fk, fv] of Object.entries(feature)) {
      if (isForbiddenKey(fk) || fk === "properties") continue;
      nextFeature[fk] = fv;
    }
    const nextProps: Record<string, unknown> = Object.create(null);
    if (
      feature.properties &&
      typeof feature.properties === "object" &&
      !Array.isArray(feature.properties)
    ) {
      for (const [pk, pv] of Object.entries(
        feature.properties as Record<string, unknown>,
      )) {
        if (isForbiddenKey(pk)) continue;
        nextProps[pk] = pv;
      }
    }
    nextFeature.properties = nextProps;
    return nextFeature;
  });

  const byPlotId = new Map<string, number>();
  const bySupplierId = new Map<string, number[]>();

  clonedFeatures.forEach((feature, idx) => {
    const props = feature.properties as Record<string, unknown>;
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
      const key = supCandidate.toUpperCase();
      const list = bySupplierId.get(key) ?? [];
      list.push(idx);
      bySupplierId.set(key, list);
    }
  });

  const restoredCounter = { count: 0 };
  let unmatchedRowCount = 0;
  const globalInlineTokenMap = new Map<string, string>();
  const perFeatureInlineMaps = new Map<number, Map<string, string>>();
  const directRestorations: Array<{
    targetIdx: number;
    propertyKey: string;
    restored: unknown;
  }> = [];

  for (const row of rows) {
    let targetIndices: number[] = [];

    if (row.plotId && byPlotId.has(row.plotId)) {
      targetIndices = [byPlotId.get(row.plotId)!];
    } else if (
      row.featureIndex >= 0 &&
      row.featureIndex < clonedFeatures.length &&
      (!row.plotId ||
        (clonedFeatures[row.featureIndex].properties as Record<string, unknown>)
          .PlotID === undefined)
    ) {
      targetIndices = [row.featureIndex];
    } else if (
      row.supplierId &&
      bySupplierId.has(row.supplierId.toUpperCase())
    ) {
      targetIndices = bySupplierId.get(row.supplierId.toUpperCase()) ?? [];
    }

    if (row.propertyKey.startsWith("[REDACTED-")) {
      const restoredStr = unescapeCsvFormulaSafe(row.originalValue);
      globalInlineTokenMap.set(row.propertyKey, restoredStr);
      if (targetIndices.length === 0) {
        unmatchedRowCount += 1;
      } else {
        for (const targetIdx of targetIndices) {
          const fMap =
            perFeatureInlineMaps.get(targetIdx) ?? new Map<string, string>();
          fMap.set(row.propertyKey, restoredStr);
          perFeatureInlineMaps.set(targetIdx, fMap);
        }
      }
      continue;
    }

    if (targetIndices.length === 0) {
      unmatchedRowCount += 1;
      continue;
    }

    const restored = restoreOriginalValue(row.originalValue);
    for (const targetIdx of targetIndices) {
      directRestorations.push({
        targetIdx,
        propertyKey: row.propertyKey,
        restored,
      });
    }
  }

  // Step 1: Single-pass inline token restoration on anonymized strings FIRST
  // (immune to 2nd-order expansion inside directly restored values)
  for (let i = 0; i < clonedFeatures.length; i += 1) {
    const fMap = perFeatureInlineMaps.get(i) ?? globalInlineTokenMap;
    if (fMap.size > 0) {
      clonedFeatures[i].properties = replaceTokensSinglePass(
        clonedFeatures[i].properties,
        fMap,
        restoredCounter,
      );
      if (typeof clonedFeatures[i].id === "string") {
        clonedFeatures[i].id = replaceTokensSinglePass(
          clonedFeatures[i].id,
          fMap,
          restoredCounter,
        );
      }
    }
  }

  // Step 2: Restore direct PII keys structurally afterwards
  for (const item of directRestorations) {
    const targetFeature = clonedFeatures[item.targetIdx];
    if (item.propertyKey === "__feature.name") {
      targetFeature.name = item.restored;
      restoredCounter.count += 1;
    } else if (item.propertyKey === "__feature.id") {
      targetFeature.id = item.restored;
      restoredCounter.count += 1;
    } else {
      const props = targetFeature.properties as Record<string, unknown>;
      if (setNestedPropertySafe(props, item.propertyKey, item.restored)) {
        restoredCounter.count += 1;
      } else {
        unmatchedRowCount += 1;
      }
    }
  }

  for (let i = 0; i < clonedFeatures.length; i += 1) {
    const props = clonedFeatures[i].properties as Record<string, unknown>;
    if ("PlotID" in props) {
      delete props.PlotID;
    }
  }

  const outputRoot: Record<string, unknown> = Object.create(null);
  for (const [k, v] of Object.entries(root)) {
    if (isForbiddenKey(k) || k === "features") continue;
    outputRoot[k] = v;
  }
  outputRoot.type = "FeatureCollection";
  outputRoot.features = clonedFeatures;

  return {
    rehydratedJson: JSON.stringify(outputRoot, null, 2),
    restoredFieldCount: restoredCounter.count,
    featureCount: clonedFeatures.length,
    unmatchedRowCount,
  };
}

/**
 * Formula-safe CSV cell-by-cell anonymizer.
 */
export function anonymizeCsv(rawCsv: string): AnonymizeCsvResult {
  const rows = parseCsvRows(rawCsv);
  if (rows.length < 2) {
    throw new Error("CSV must include a header row and at least one data row.");
  }

  const header = rows[0];
  const piiColIndices = new Set<number>();
  header.forEach((col, idx) => {
    if (isPiiKey(col)) piiColIndices.add(idx);
  });

  const supplierMap = new Map<string, string>();
  const lookupRows: LookupRow[] = [];
  const inlineCounter = { email: 0, phone: 0 };
  const strippedRef = { count: 0 };

  const outRows: string[][] = [header.map((h) => escapeCsvFormulaSafe(h))];

  for (let r = 1; r < rows.length; r += 1) {
    const plotId = formatOpaqueId("PLOT", r);
    const cols = rows[r];
    let supplierSig = "";
    for (const colIdx of piiColIndices) {
      const candidate = (cols[colIdx] ?? "").trim();
      if (candidate) {
        supplierSig = `${normalizeKey(header[colIdx])}:${candidate.toLowerCase()}`;
        break;
      }
    }
    let supplierId = supplierMap.get(supplierSig || `__row_${r}`);
    if (!supplierId) {
      supplierId = formatOpaqueId("SUP", supplierMap.size + 1);
      supplierMap.set(supplierSig || `__row_${r}`, supplierId);
    }

    const state = {
      plotId,
      supplierId,
      featureIndex: r - 1,
      lookupRows,
      inlineCounter,
      strippedRef,
    };

    const cleanRow = header.map((colName, cIdx) => {
      const val = cols[cIdx] ?? "";
      if (piiColIndices.has(cIdx)) {
        if (val !== "") {
          lookupRows.push({
            plotId,
            supplierId,
            featureIndex: r - 1,
            propertyKey: colName,
            originalValue: val,
          });
          strippedRef.count += 1;
          return escapeCsvFormulaSafe(
            normalizeKey(colName) === "producername" ||
              normalizeKey(colName) === "supplier" ||
              normalizeKey(colName) === "farmer"
              ? supplierId
              : plotId,
          );
        }
        return "";
      }
      return escapeCsvFormulaSafe(scrubInlinePii(val, state));
    });
    outRows.push(cleanRow);
  }

  return {
    anonymizedCsv: `\uFEFF${outRows.map((r) => r.join(",")).join("\r\n")}`,
    lookupCsv: serializeLookupCsv(lookupRows),
    strippedFieldCount: strippedRef.count,
    rowCount: rows.length - 1,
    supplierCount: supplierMap.size,
  };
}

/**
 * Formula-safe CSV cell-by-cell structural re-hydrator (single-pass token lookup).
 */
export function rehydrateCsv(
  anonymizedCsv: string,
  lookupCsvText: string,
): RehydrateCsvResult {
  const rows = parseCsvRows(anonymizedCsv);
  if (rows.length < 2) {
    throw new Error("CSV must include a header row and at least one data row.");
  }
  const lookupRows = parseLookupCsvRows(lookupCsvText);
  const header = rows[0];
  const headerIndex = new Map<string, number>();
  header.forEach((col, idx) => headerIndex.set(col, idx));

  const outRows: string[][] = [header.map((c) => c)];
  for (let r = 1; r < rows.length; r += 1) {
    outRows.push(header.map((_, c) => rows[r][c] ?? ""));
  }

  const perRowTokens = new Map<number, Map<string, string>>();
  const directCsvRestores: Array<{ rIdx: number; colIdx: number; val: string }> = [];
  let restoredFieldCount = 0;
  let unmatchedRowCount = 0;

  for (const lr of lookupRows) {
    const rIdx = lr.featureIndex;
    if (rIdx < 0 || rIdx >= outRows.length - 1) {
      unmatchedRowCount += 1;
      continue;
    }
    const restored = unescapeCsvFormulaSafe(lr.originalValue);
    if (lr.propertyKey.startsWith("[REDACTED-")) {
      const m = perRowTokens.get(rIdx) ?? new Map<string, string>();
      m.set(lr.propertyKey, restored);
      perRowTokens.set(rIdx, m);
      continue;
    }
    const colIdx = headerIndex.get(lr.propertyKey);
    if (colIdx === undefined) {
      unmatchedRowCount += 1;
      continue;
    }
    directCsvRestores.push({ rIdx, colIdx, val: restored });
  }

  // Step 1: Restore inline tokens first (immune to 2nd-order expansion)
  for (const [rIdx, tokenMap] of perRowTokens.entries()) {
    const row = outRows[rIdx + 1];
    for (let c = 0; c < row.length; c += 1) {
      row[c] = row[c].replace(INLINE_TOKEN_RE, (tok) => {
        const hit = tokenMap.get(tok);
        if (hit === undefined) return tok;
        restoredFieldCount += 1;
        return hit;
      });
    }
  }

  // Step 2: Restore direct PII cells afterwards
  for (const item of directCsvRestores) {
    outRows[item.rIdx + 1][item.colIdx] = item.val;
    restoredFieldCount += 1;
  }

  return {
    rehydratedCsv: `\uFEFF${outRows.map((r) => r.map((cell) => escapeCsvFormulaSafe(cell)).join(",")).join("\r\n")}`,
    restoredFieldCount,
    rowCount: outRows.length - 1,
    unmatchedRowCount,
  };
}
