import type {
  GeometryKind,
  InputFormatOverride,
  ParsedPlot,
  RawCoord,
} from "@/lib/eudr/types";

const ALLOWED_TRACES_KEYS = new Set([
  "ProducerName",
  "ProducerCountry",
  "ProductionPlace",
  "Area",
]);

type RawJsonNode =
  | { kind: "null" }
  | { kind: "boolean"; value: boolean }
  | { kind: "string"; value: string }
  | { kind: "number"; value: number; raw: string }
  | { kind: "array"; items: RawJsonNode[] }
  | { kind: "object"; entries: Array<[string, RawJsonNode]> };

/**
 * Expands scientific notation (e.g. "1.5e-7" -> "0.00000015") to plain decimal
 * string while preserving exact trailing zeros on non-exponent decimals.
 */
export function expandSciNotation(raw: string): string {
  const trimmed = raw.trim().replace(/^\+/, "");
  const match = /^(-?)(\d+)(?:\.(\d+))?[eE]([+-]?\d+)$/.exec(trimmed);
  if (!match) return trimmed;

  const sign = match[1];
  const intPart = match[2];
  const fracPart = match[3] ?? "";
  const exp = Number(match[4]);
  if (!Number.isFinite(exp) || Math.abs(exp) > 40) return trimmed;

  const digits = intPart + fracPart;
  const decimalPos = intPart.length + exp;

  if (decimalPos <= 0) {
    return `${sign}0.${"0".repeat(Math.abs(decimalPos))}${digits}`;
  }
  if (decimalPos >= digits.length) {
    return `${sign}${digits}${"0".repeat(decimalPos - digits.length)}`;
  }
  return `${sign}${digits.slice(0, decimalPos)}.${digits.slice(decimalPos)}`;
}

/**
 * Minimal RFC 8259 recursive-descent JSON parser preserving exact raw number literals
 * and rejecting leading zeros, trailing dots, and trailing tokens.
 */
function parseJsonWithRawNumbers(input: string): RawJsonNode {
  let pos = 0;
  const len = input.length;

  function skipWs() {
    while (pos < len) {
      const ch = input.charCodeAt(pos);
      if (ch === 32 || ch === 9 || ch === 10 || ch === 13) {
        pos += 1;
      } else {
        break;
      }
    }
  }

  function parseValue(depth: number): RawJsonNode {
    if (depth > 128) {
      throw new Error("JSON nesting depth exceeded 128 levels.");
    }
    skipWs();
    if (pos >= len) {
      throw new Error("Unexpected end of JSON input.");
    }
    const ch = input[pos];
    if (ch === "{") return parseObject(depth + 1);
    if (ch === "[") return parseArray(depth + 1);
    if (ch === '"') return { kind: "string", value: parseString() };
    if (ch === "t" && input.startsWith("true", pos)) {
      pos += 4;
      return { kind: "boolean", value: true };
    }
    if (ch === "f" && input.startsWith("false", pos)) {
      pos += 5;
      return { kind: "boolean", value: false };
    }
    if (ch === "n" && input.startsWith("null", pos)) {
      pos += 4;
      return { kind: "null" };
    }
    if (ch === "-" || (ch >= "0" && ch <= "9")) {
      return parseNumber();
    }
    throw new Error(`Unexpected token '${ch}' at position ${pos}.`);
  }

  function parseString(): string {
    const start = pos;
    pos += 1;
    while (pos < len) {
      const c = input[pos];
      if (c === "\\") {
        pos += 2;
        continue;
      }
      if (c === '"') {
        pos += 1;
        return JSON.parse(input.slice(start, pos)) as string;
      }
      pos += 1;
    }
    throw new Error("Unterminated string literal.");
  }

  function parseNumber(): RawJsonNode {
    const start = pos;
    if (input[pos] === "-") pos += 1;
    if (pos >= len) throw new Error("Invalid trailing '-' in number.");

    if (input[pos] === "0") {
      pos += 1;
      if (pos < len && input[pos] >= "0" && input[pos] <= "9") {
        throw new Error(`Invalid JSON number with leading zero at position ${start}.`);
      }
    } else if (input[pos] >= "1" && input[pos] <= "9") {
      while (pos < len && input[pos] >= "0" && input[pos] <= "9") pos += 1;
    } else {
      throw new Error(`Invalid numeric token at position ${start}.`);
    }

    if (input[pos] === ".") {
      pos += 1;
      if (pos >= len || input[pos] < "0" || input[pos] > "9") {
        throw new Error(`Invalid number missing fractional digits at position ${start}.`);
      }
      while (pos < len && input[pos] >= "0" && input[pos] <= "9") pos += 1;
    }

    if (input[pos] === "e" || input[pos] === "E") {
      pos += 1;
      if (input[pos] === "+" || input[pos] === "-") pos += 1;
      if (pos >= len || input[pos] < "0" || input[pos] > "9") {
        throw new Error(`Invalid exponent in number at position ${start}.`);
      }
      while (pos < len && input[pos] >= "0" && input[pos] <= "9") pos += 1;
    }

    const raw = input.slice(start, pos);
    const num = Number(raw);
    if (!Number.isFinite(num)) {
      throw new Error(`Invalid numeric token: ${raw}`);
    }
    return { kind: "number", value: num, raw: expandSciNotation(raw) };
  }

  function parseArray(depth: number): RawJsonNode {
    pos += 1;
    const items: RawJsonNode[] = [];
    skipWs();
    if (input[pos] === "]") {
      pos += 1;
      return { kind: "array", items };
    }
    while (pos < len) {
      items.push(parseValue(depth));
      skipWs();
      if (input[pos] === ",") {
        pos += 1;
        continue;
      }
      if (input[pos] === "]") {
        pos += 1;
        return { kind: "array", items };
      }
      throw new Error(`Expected ',' or ']' at position ${pos}.`);
    }
    throw new Error("Unterminated array.");
  }

  function parseObject(depth: number): RawJsonNode {
    pos += 1;
    const entries: Array<[string, RawJsonNode]> = [];
    skipWs();
    if (input[pos] === "}") {
      pos += 1;
      return { kind: "object", entries };
    }
    while (pos < len) {
      skipWs();
      if (input[pos] !== '"') {
        throw new Error(`Expected object key at position ${pos}.`);
      }
      const key = parseString();
      skipWs();
      if (input[pos] !== ":") {
        throw new Error(`Expected ':' after key '${key}' at position ${pos}.`);
      }
      pos += 1;
      const val = parseValue(depth);
      entries.push([key, val]);
      skipWs();
      if (input[pos] === ",") {
        pos += 1;
        continue;
      }
      if (input[pos] === "}") {
        pos += 1;
        return { kind: "object", entries };
      }
      throw new Error(`Expected ',' or '}' at position ${pos}.`);
    }
    throw new Error("Unterminated object.");
  }

  const root = parseValue(0);
  skipWs();
  if (pos < len) {
    throw new Error(`Unexpected trailing character '${input[pos]}' at position ${pos}.`);
  }
  return root;
}

const UNSAFE_PROTO_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function nodeToPlain(node: RawJsonNode): unknown {
  switch (node.kind) {
    case "null":
      return null;
    case "boolean":
      return node.value;
    case "string":
      return node.value;
    case "number":
      return node.value;
    case "array":
      return node.items.map(nodeToPlain);
    case "object": {
      const obj = Object.create(null) as Record<string, unknown>;
      for (const [k, v] of node.entries) {
        if (UNSAFE_PROTO_KEYS.has(k)) continue;
        obj[k] = nodeToPlain(v);
      }
      return obj;
    }
  }
}

function getObjProp(node: RawJsonNode, key: string): RawJsonNode | undefined {
  if (node.kind !== "object") return undefined;
  for (const [k, v] of node.entries) {
    if (k === key) return v;
  }
  return undefined;
}

function parseRawCoord(node: RawJsonNode): RawCoord | null {
  if (node.kind !== "array" || node.items.length < 2) return null;
  const x = node.items[0];
  const y = node.items[1];
  if (x.kind !== "number" || y.kind !== "number") return null;
  return {
    lon: x.value,
    lat: y.value,
    lonRaw: x.raw,
    latRaw: y.raw,
    hadZ: node.items.length > 2,
  };
}

function normalizeGeometryType(raw: string): GeometryKind {
  switch (raw) {
    case "Point":
    case "MultiPoint":
    case "Polygon":
    case "MultiPolygon":
    case "LineString":
    case "MultiLineString":
      return raw;
    default:
      return "Unsupported";
  }
}

function extractGeometryFromNode(geomNode: RawJsonNode | undefined): {
  geometryType: GeometryKind;
  rawGeometryType: string;
  points: RawCoord[];
  polygons: RawCoord[][][];
  hadZ: boolean;
} {
  if (!geomNode || geomNode.kind !== "object") {
    return {
      geometryType: "Unsupported",
      rawGeometryType: "Missing",
      points: [],
      polygons: [],
      hadZ: false,
    };
  }

  const typeNode = getObjProp(geomNode, "type");
  const rawGeometryType = typeNode?.kind === "string" ? typeNode.value : "Unknown";
  const geometryType = normalizeGeometryType(rawGeometryType);
  const coordsNode = getObjProp(geomNode, "coordinates");

  const points: RawCoord[] = [];
  const polygons: RawCoord[][][] = [];
  let hadZ = false;

  if (!coordsNode || coordsNode.kind !== "array") {
    return { geometryType, rawGeometryType, points, polygons, hadZ };
  }

  if (geometryType === "Point") {
    const pt = parseRawCoord(coordsNode);
    if (pt) {
      if (pt.hadZ) hadZ = true;
      points.push(pt);
    }
  } else if (geometryType === "MultiPoint" || geometryType === "LineString") {
    for (const item of coordsNode.items) {
      const pt = parseRawCoord(item);
      if (pt) {
        if (pt.hadZ) hadZ = true;
        points.push(pt);
      }
    }
  } else if (geometryType === "Polygon") {
    const rings: RawCoord[][] = [];
    for (const ringNode of coordsNode.items) {
      if (ringNode.kind !== "array") continue;
      const ring: RawCoord[] = [];
      for (const ptNode of ringNode.items) {
        const pt = parseRawCoord(ptNode);
        if (pt) {
          if (pt.hadZ) hadZ = true;
          ring.push(pt);
        }
      }
      rings.push(ring);
    }
    if (rings.length > 0) polygons.push(rings);
  } else if (geometryType === "MultiPolygon") {
    for (const polyNode of coordsNode.items) {
      if (polyNode.kind !== "array") continue;
      const rings: RawCoord[][] = [];
      for (const ringNode of polyNode.items) {
        if (ringNode.kind !== "array") continue;
        const ring: RawCoord[] = [];
        for (const ptNode of ringNode.items) {
          const pt = parseRawCoord(ptNode);
          if (pt) {
            if (pt.hadZ) hadZ = true;
            ring.push(pt);
          }
        }
        rings.push(ring);
      }
      if (rings.length > 0) polygons.push(rings);
    }
  }

  return { geometryType, rawGeometryType, points, polygons, hadZ };
}

function parseAreaValue(raw: unknown): {
  areaNum: number | null;
  hadAreaString: boolean;
  hadInvalidArea: boolean;
  areaOmitted: boolean;
} {
  if (raw === undefined || raw === null || raw === "") {
    return {
      areaNum: null,
      hadAreaString: false,
      hadInvalidArea: false,
      areaOmitted: true,
    };
  }
  if (typeof raw === "number") {
    const valid = Number.isFinite(raw) && raw > 0;
    return {
      areaNum: Number.isFinite(raw) ? raw : null,
      hadAreaString: false,
      hadInvalidArea: !valid,
      areaOmitted: false,
    };
  }
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) {
      return {
        areaNum: null,
        hadAreaString: false,
        hadInvalidArea: false,
        areaOmitted: true,
      };
    }
    // Support EU comma decimal (e.g. "3,5") if single comma & valid numeric pattern
    const normalized = /^-?\d+,\d+$/.test(trimmed)
      ? trimmed.replace(",", ".")
      : trimmed;
    if (/^-?\d+(?:\.\d+)?$/.test(normalized)) {
      const parsed = Number(normalized);
      if (Number.isFinite(parsed) && parsed > 0) {
        return {
          areaNum: parsed,
          hadAreaString: true,
          hadInvalidArea: false,
          areaOmitted: false,
        };
      }
    }
    return {
      areaNum: null,
      hadAreaString: false,
      hadInvalidArea: true,
      areaOmitted: false,
    };
  }
  return {
    areaNum: null,
    hadAreaString: false,
    hadInvalidArea: true,
    areaOmitted: false,
  };
}

function buildParsedPlot(
  index: number,
  props: Record<string, unknown>,
  geom: ReturnType<typeof extractGeometryFromNode>,
  extras: { hadCrsTopLevel?: boolean; wasWrapped?: boolean; hadBom?: boolean },
): ParsedPlot {
  const hasExplicitProducerName =
    typeof props.ProducerName === "string" && props.ProducerName.trim().length > 0;
  const producerName = hasExplicitProducerName
    ? (props.ProducerName as string).trim()
    : "";

  const rawCountry =
    typeof props.ProducerCountry === "string" ? props.ProducerCountry.trim() : "";
  const producerCountry = rawCountry.toUpperCase();

  const hasExplicitProductionPlace =
    typeof props.ProductionPlace === "string" &&
    props.ProductionPlace.trim().length > 0;
  const productionPlace = hasExplicitProductionPlace
    ? (props.ProductionPlace as string).trim()
    : "";

  const areaRaw = props.Area;
  const areaMeta = parseAreaValue(areaRaw);
  const ignoredKeys = Object.keys(props).filter((k) => !ALLOWED_TRACES_KEYS.has(k));

  return {
    id: `PLOT-${String(index + 1).padStart(2, "0")}`,
    index,
    geometryType: geom.geometryType,
    rawGeometryType: geom.rawGeometryType,
    points: geom.points,
    polygons: geom.polygons,
    properties: props,
    producerName,
    producerCountry,
    rawCountry,
    productionPlace,
    hasExplicitProducerName,
    hasExplicitProductionPlace,
    areaRaw,
    areaNum: areaMeta.areaNum,
    hadAreaString: areaMeta.hadAreaString,
    hadInvalidArea: areaMeta.hadInvalidArea,
    areaOmitted: areaMeta.areaOmitted,
    ignoredKeys,
    hadZ: geom.hadZ,
    hadCrsTopLevel: extras.hadCrsTopLevel,
    wasWrapped: extras.wasWrapped,
    hadBom: extras.hadBom,
  };
}

function parseKmlInput(
  text: string,
  hadBom: boolean,
): { plots: ParsedPlot[]; warnings: string[] } {
  if (typeof DOMParser === "undefined") {
    throw new Error("KML parsing requires a browser DOMParser.");
  }
  const doc = new DOMParser().parseFromString(text, "text/xml");
  const parseError = doc.querySelector("parsererror");
  if (parseError) {
    throw new Error("Invalid KML XML structure.");
  }

  const placemarks = Array.from(doc.querySelectorAll("Placemark"));
  const plots: ParsedPlot[] = [];
  const warnings: string[] = [];

  const parseCoordTupleString = (coordText: string): RawCoord[] => {
    const coords: RawCoord[] = [];
    const tokens = coordText.trim().split(/\s+/).filter(Boolean);
    for (const token of tokens) {
      const parts = token.split(",");
      if (parts.length < 2) continue;
      const lonRaw = expandSciNotation(parts[0]);
      const latRaw = expandSciNotation(parts[1]);
      const lon = Number(lonRaw);
      const lat = Number(latRaw);
      if (Number.isFinite(lon) && Number.isFinite(lat)) {
        coords.push({
          lon,
          lat,
          lonRaw,
          latRaw,
          hadZ: parts.length > 2 && parts[2].trim() !== "0" && parts[2].trim() !== "",
        });
      }
    }
    return coords;
  };

  const extractPolygonRings = (polygonEl: Element): RawCoord[][] => {
    const outerText =
      polygonEl.querySelector("outerBoundaryIs coordinates")?.textContent ?? "";
    const outerRing = parseCoordTupleString(outerText);
    const rings: RawCoord[][] = outerRing.length ? [outerRing] : [];
    polygonEl.querySelectorAll("innerBoundaryIs coordinates").forEach((innerEl) => {
      const innerRing = parseCoordTupleString(innerEl.textContent ?? "");
      if (innerRing.length) rings.push(innerRing);
    });
    return rings;
  };

  placemarks.forEach((pm, idx) => {
    const directNameEl = Array.from(pm.children).find(
      (el) => el.localName === "name",
    );
    const placeName = directNameEl?.textContent?.trim() ?? "";
    const props: Record<string, unknown> = {};
    if (placeName) {
      props.ProductionPlace = placeName;
    }

    pm.querySelectorAll("SimpleData, Data").forEach((el) => {
      const key = el.getAttribute("name")?.trim();
      if (!key || UNSAFE_PROTO_KEYS.has(key)) return;
      const valNode = el.localName === "Data" ? el.querySelector("value") : el;
      const val = valNode?.textContent?.trim() ?? "";
      if (key === "Area") {
        const normalized = /^-?\d+,\d+$/.test(val) ? val.replace(",", ".") : val;
        const num = Number(normalized);
        props[key] =
          Number.isFinite(num) && /^-?\d+(?:\.\d+)?$/.test(normalized)
            ? num
            : val;
      } else {
        props[key] = val;
      }
    });

    const multiGeomEl = pm.querySelector("MultiGeometry");
    const polygonEls = multiGeomEl
      ? Array.from(multiGeomEl.querySelectorAll("Polygon"))
      : Array.from(pm.querySelectorAll("Polygon"));
    const pointEls = multiGeomEl
      ? Array.from(multiGeomEl.querySelectorAll("Point"))
      : Array.from(pm.querySelectorAll("Point"));
    const lineEl = pm.querySelector("LineString");

    let geom: ReturnType<typeof extractGeometryFromNode>;

    if (polygonEls.length > 1) {
      const polys = polygonEls
        .map(extractPolygonRings)
        .filter((rings) => rings.length > 0);
      geom = {
        geometryType: "MultiPolygon",
        rawGeometryType: "MultiPolygon",
        points: [],
        polygons: polys,
        hadZ: polys.some((p) => p.some((r) => r.some((c) => c.hadZ))),
      };
    } else if (polygonEls.length === 1) {
      const rings = extractPolygonRings(polygonEls[0]);
      geom = {
        geometryType: "Polygon",
        rawGeometryType: "Polygon",
        points: [],
        polygons: rings.length ? [rings] : [],
        hadZ: rings.some((r) => r.some((c) => c.hadZ)),
      };
    } else if (pointEls.length > 1) {
      const pts = pointEls
        .flatMap((el) =>
          parseCoordTupleString(el.querySelector("coordinates")?.textContent ?? ""),
        );
      geom = {
        geometryType: "MultiPoint",
        rawGeometryType: "MultiPoint",
        points: pts,
        polygons: [],
        hadZ: pts.some((c) => c.hadZ),
      };
    } else if (pointEls.length === 1) {
      const pts = parseCoordTupleString(
        pointEls[0].querySelector("coordinates")?.textContent ?? "",
      );
      geom = {
        geometryType: "Point",
        rawGeometryType: "Point",
        points: pts.slice(0, 1),
        polygons: [],
        hadZ: Boolean(pts[0]?.hadZ),
      };
    } else if (lineEl) {
      const pts = parseCoordTupleString(
        lineEl.querySelector("coordinates")?.textContent ?? "",
      );
      geom = {
        geometryType: "LineString",
        rawGeometryType: "LineString",
        points: pts,
        polygons: [],
        hadZ: pts.some((c) => c.hadZ),
      };
    } else {
      geom = {
        geometryType: "Unsupported",
        rawGeometryType: "Unsupported",
        points: [],
        polygons: [],
        hadZ: false,
      };
    }

    plots.push(
      buildParsedPlot(idx, props, geom, {
        hadBom: idx === 0 ? hadBom : false,
      }),
    );
  });

  if (plots.length === 0) {
    warnings.push("No <Placemark> geometries found in KML file.");
  }

  return { plots, warnings };
}

function detectCsvDelimiter(firstLine: string): "," | ";" {
  let commas = 0;
  let semis = 0;
  let inQuotes = false;
  for (let i = 0; i < firstLine.length; i += 1) {
    const ch = firstLine[i];
    if (ch === '"') inQuotes = !inQuotes;
    else if (!inQuotes) {
      if (ch === ",") commas += 1;
      else if (ch === ";") semis += 1;
    }
  }
  return semis > commas ? ";" : ",";
}

function parseCsvRows(csvText: string, delimiter: "," | ";"): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i += 1) {
    const ch = csvText[i];
    if (inQuotes) {
      if (ch === '"') {
        if (csvText[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && csvText[i + 1] === "\n") i += 1;
      row.push(field);
      if (row.some((cell) => cell.trim().length > 0)) {
        rows.push(row);
      }
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  row.push(field);
  if (row.some((cell) => cell.trim().length > 0)) {
    rows.push(row);
  }
  return rows;
}

function parseCsvInput(
  text: string,
  hadBom: boolean,
): { plots: ParsedPlot[]; warnings: string[] } {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
  const delimiter = detectCsvDelimiter(firstLine);
  const rows = parseCsvRows(text, delimiter);
  if (rows.length < 2) {
    throw new Error("CSV needs a header row and at least 1 data row.");
  }
  const headers = rows[0].map((h) => h.trim());
  const lowerHeaders = headers.map((h) => h.toLowerCase());

  const findCol = (candidates: string[]) =>
    lowerHeaders.findIndex((h) => candidates.includes(h));

  const lonIdx = findCol(["lon", "longitude", "lng", "x"]);
  const latIdx = findCol(["lat", "latitude", "y"]);

  if (lonIdx === -1 || latIdx === -1) {
    throw new Error(
      "CSV must include longitude (lon/longitude) and latitude (lat/latitude) columns.",
    );
  }

  const nameIdx = findCol(["producername", "producer", "farmer", "supplier"]);
  const countryIdx = findCol(["producercountry", "country", "iso2"]);
  const placeIdx = findCol(["productionplace", "place", "plot", "plotname"]);
  const areaIdx = findCol(["area", "area_ha", "hectares", "ha"]);

  const plots: ParsedPlot[] = [];
  const warnings: string[] = [
    `Parsed CSV (${delimiter === ";" ? "semicolon-delimited EU Excel" : "comma-delimited"}; Point plots only; use GeoJSON/KML for >4 ha polygons).`,
  ];

  for (let r = 1; r < rows.length; r += 1) {
    const cells = rows[r];
    const lonRaw = expandSciNotation(cells[lonIdx] ?? "");
    const latRaw = expandSciNotation(cells[latIdx] ?? "");
    const lon = Number(lonRaw);
    const lat = Number(latRaw);

    const props: Record<string, unknown> = {};
    if (nameIdx !== -1 && cells[nameIdx]?.trim()) {
      props.ProducerName = cells[nameIdx].trim();
    }
    if (countryIdx !== -1 && cells[countryIdx]?.trim()) {
      props.ProducerCountry = cells[countryIdx].trim();
    }
    if (placeIdx !== -1 && cells[placeIdx]?.trim()) {
      props.ProductionPlace = cells[placeIdx].trim();
    }
    if (areaIdx !== -1 && cells[areaIdx] !== undefined && cells[areaIdx].trim() !== "") {
      const rawA = cells[areaIdx].trim();
      const normA = /^-?\d+,\d+$/.test(rawA) ? rawA.replace(",", ".") : rawA;
      const numA = Number(normA);
      props.Area =
        Number.isFinite(numA) && /^-?\d+(?:\.\d+)?$/.test(normA) ? numA : rawA;
    }

    const validPt =
      Number.isFinite(lon) &&
      Number.isFinite(lat) &&
      /^-?\d+(?:\.\d+)?$/.test(lonRaw) &&
      /^-?\d+(?:\.\d+)?$/.test(latRaw);

    plots.push(
      buildParsedPlot(
        r - 1,
        props,
        {
          geometryType: validPt ? "Point" : "Unsupported",
          rawGeometryType: validPt ? "Point" : "InvalidCSVCoord",
          points: validPt ? [{ lon, lat, lonRaw, latRaw }] : [],
          polygons: [],
          hadZ: false,
        },
        { hadBom: r === 1 ? hadBom : false },
      ),
    );
  }

  return { plots, warnings };
}

function inferFormat(cleanText: string, fileName: string, override: InputFormatOverride): "geojson" | "kml" | "csv" {
  if (override !== "auto") return override;
  const trimmed = cleanText.trimStart();
  const firstChar = trimmed[0];
  if (firstChar === "{" || firstChar === "[") return "geojson";
  if (firstChar === "<") return "kml";
  const ext = fileName.toLowerCase().split(".").pop() ?? "";
  if (ext === "csv") return "csv";
  const firstLine = trimmed.split(/\r?\n/, 1)[0] ?? "";
  if (/[,;\t]/.test(firstLine)) return "csv";
  if (ext === "kml") return "kml";
  if (ext === "geojson" || ext === "json") return "geojson";
  return "csv";
}

export function parseRawInput(
  rawText: string,
  fileName = "input.geojson",
  formatOverride: InputFormatOverride = "auto",
): { plots: ParsedPlot[]; warnings: string[]; hadBom: boolean } {
  const hadBom = rawText.charCodeAt(0) === 0xfeff;
  const cleanText = hadBom ? rawText.slice(1) : rawText;
  const format = inferFormat(cleanText, fileName, formatOverride);

  if (format === "kml") {
    const res = parseKmlInput(cleanText, hadBom);
    return { ...res, hadBom };
  }
  if (format === "csv") {
    const res = parseCsvInput(cleanText, hadBom);
    return { ...res, hadBom };
  }

  const root = parseJsonWithRawNumbers(cleanText);
  if (root.kind !== "object") {
    throw new Error("GeoJSON root must be a JSON object.");
  }

  const rootType = getObjProp(root, "type");
  const typeStr = rootType?.kind === "string" ? rootType.value : "";
  const hadCrsTopLevel = Boolean(getObjProp(root, "crs"));
  const warnings: string[] = [];

  if (typeStr === "FeatureCollection") {
    const featuresNode = getObjProp(root, "features");
    if (!featuresNode || featuresNode.kind !== "array") {
      throw new Error("FeatureCollection is missing a 'features' array.");
    }
    const plots = featuresNode.items.map((featNode, idx) => {
      const propsNode = getObjProp(featNode, "properties");
      const plainProps =
        propsNode && propsNode.kind === "object"
          ? (nodeToPlain(propsNode) as Record<string, unknown>)
          : {};
      const geomNode = getObjProp(featNode, "geometry");
      const geom = extractGeometryFromNode(geomNode);
      return buildParsedPlot(idx, plainProps, geom, {
        hadCrsTopLevel: idx === 0 ? hadCrsTopLevel : false,
        hadBom: idx === 0 ? hadBom : false,
      });
    });
    return { plots, warnings, hadBom };
  }

  if (typeStr === "Feature") {
    const propsNode = getObjProp(root, "properties");
    const plainProps =
      propsNode && propsNode.kind === "object"
        ? (nodeToPlain(propsNode) as Record<string, unknown>)
        : {};
    const geom = extractGeometryFromNode(getObjProp(root, "geometry"));
    warnings.push("Bare Feature wrapped into a FeatureCollection.");
    return {
      plots: [
        buildParsedPlot(0, plainProps, geom, {
          hadCrsTopLevel,
          wasWrapped: true,
          hadBom,
        }),
      ],
      warnings,
      hadBom,
    };
  }

  if (
    typeStr === "Point" ||
    typeStr === "MultiPoint" ||
    typeStr === "Polygon" ||
    typeStr === "MultiPolygon"
  ) {
    const geom = extractGeometryFromNode(root);
    warnings.push(`Bare ${typeStr} geometry wrapped into a FeatureCollection.`);
    return {
      plots: [
        buildParsedPlot(0, {}, geom, {
          hadCrsTopLevel,
          wasWrapped: true,
          hadBom,
        }),
      ],
      warnings,
      hadBom,
    };
  }

  throw new Error(
    `Unsupported JSON root type '${typeStr || "unknown"}'. Expected FeatureCollection, Feature, or Geometry.`,
  );
}
