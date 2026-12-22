import area from "@turf/area";
import kinks from "@turf/kinks";
import { multiPolygon, polygon } from "@turf/helpers";
import { expandSciNotation } from "@/lib/eudr/parser";
import type {
  BatchSummary,
  ParsedPlot,
  PlotResult,
  RawCoord,
  TypeMode,
  ValidationIssue,
} from "@/lib/eudr/types";

const REJECTED_ISO_CODES = new Set([
  "UK",
  "XX",
  "ZZ",
  "AA",
  "EU",
  "UN",
  "FX",
  "SU",
  "YU",
  "CS",
  "AN",
  "TP",
  "ZR",
  "BU",
  "DD",
  "EZ",
  "IC",
  "EA",
  "AC",
  "TA",
  "CP",
  "DG",
  "QO",
]);

function isOfficialIsoAlpha2(code: string): boolean {
  if (!/^[A-Z]{2}$/.test(code)) return false;
  if (REJECTED_ISO_CODES.has(code)) return false;
  if (code.startsWith("X") && code >= "XA" && code <= "XZ") return false;
  if (code.startsWith("Q") && code >= "QM" && code <= "QZ") return false;

  if (typeof Intl !== "undefined" && typeof Intl.DisplayNames === "function") {
    try {
      const display = new Intl.DisplayNames(["en"], { type: "region" });
      const resolved = display.of(code);
      if (!resolved || resolved === code || resolved === "Unknown Region") {
        return false;
      }
      return true;
    } catch {
      return true;
    }
  }
  return true;
}

/**
 * Truncates a raw coordinate token strictly as a string to 6 fractional digits
 * (avoids IEEE-754 Math.trunc(val * 1e6) off-by-1 errors).
 */
export function trunc6Raw(rawToken: string): string {
  const expanded = expandSciNotation(rawToken);
  const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(expanded);
  if (!match) {
    const num = Number(expanded);
    if (!Number.isFinite(num)) return "0.000000";
    return trunc6Raw(num.toFixed(8));
  }
  const sign = match[1];
  const intPart = match[2].replace(/^0+(?=\d)/, "") || "0";
  const frac = (match[3] ?? "").slice(0, 6).padEnd(6, "0");
  const normalized = `${sign}${intPart}.${frac}`;
  return normalized === "-0.000000" ? "0.000000" : normalized;
}

export function countDecimalDigits(rawToken: string): number {
  const expanded = expandSciNotation(rawToken);
  const dotIdx = expanded.indexOf(".");
  if (dotIdx === -1) return 0;
  return expanded.length - dotIdx - 1;
}

export function signedRingArea(ring: RawCoord[]): number {
  let sum = 0;
  for (let i = 0; i < ring.length; i += 1) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    sum += a.lon * b.lat - b.lon * a.lat;
  }
  return sum / 2;
}

export function isRingClosed(ring: RawCoord[]): boolean {
  if (ring.length < 4) return false;
  const first = ring[0];
  const last = ring[ring.length - 1];
  return first.lon === last.lon && first.lat === last.lat;
}

export function isRingClosed6Dec(ring: RawCoord[]): boolean {
  if (ring.length < 4) return false;
  const first = ring[0];
  const last = ring[ring.length - 1];
  return (
    trunc6Raw(first.lonRaw) === trunc6Raw(last.lonRaw) &&
    trunc6Raw(first.latRaw) === trunc6Raw(last.latRaw)
  );
}

export function hasDuplicate6DecVertex(ring: RawCoord[]): boolean {
  if (ring.length < 2) return false;
  const closed = isRingClosed6Dec(ring);
  const body = closed ? ring.slice(0, -1) : ring;
  if (body.length < 2) return false;

  for (let i = 1; i < body.length; i += 1) {
    if (
      trunc6Raw(body[i].lonRaw) === trunc6Raw(body[i - 1].lonRaw) &&
      trunc6Raw(body[i].latRaw) === trunc6Raw(body[i - 1].latRaw)
    ) {
      return true;
    }
  }
  // Wrap-around duplicate check (last unique body vertex vs first)
  if (closed) {
    const first = body[0];
    const last = body[body.length - 1];
    if (
      trunc6Raw(first.lonRaw) === trunc6Raw(last.lonRaw) &&
      trunc6Raw(first.latRaw) === trunc6Raw(last.latRaw)
    ) {
      return true;
    }
  }
  return false;
}

export function countUnique6DecVertices(ring: RawCoord[]): number {
  const closed = isRingClosed6Dec(ring);
  const body = closed ? ring.slice(0, -1) : ring;
  const seen = new Set<string>();
  for (const pt of body) {
    seen.add(`${trunc6Raw(pt.lonRaw)},${trunc6Raw(pt.latRaw)}`);
  }
  return seen.size;
}

export function isPlotLikelySwapped(coords: RawCoord[]): boolean {
  return coords.some((c) => Math.abs(c.lat) > 90 && Math.abs(c.lon) <= 90);
}

function closeCoordsForTurf(ring: RawCoord[]): [number, number][] {
  const pts: [number, number][] = ring.map((c) => [c.lon, c.lat]);
  if (pts.length >= 3) {
    const first = pts[0];
    const last = pts[pts.length - 1];
    if (first[0] !== last[0] || first[1] !== last[1]) {
      pts.push([first[0], first[1]]);
    }
  }
  return pts;
}

function safeComputeAreaHa(polygons: RawCoord[][][]): number | null {
  if (polygons.length === 0) return null;
  try {
    const turfRings = polygons
      .map((poly) => poly.map(closeCoordsForTurf).filter((r) => r.length >= 4))
      .filter((poly) => poly.length > 0);
    if (turfRings.length === 0) return null;
    const geom =
      turfRings.length === 1
        ? polygon(turfRings[0])
        : multiPolygon(turfRings);
    const sqm = area(geom);
    return Number.isFinite(sqm) ? sqm / 10_000 : null;
  } catch {
    return null;
  }
}

function checkSelfIntersection(polygons: RawCoord[][][]): {
  hasKinks: boolean;
  kinkEvalError: boolean;
} {
  let kinkEvalError = false;
  for (const poly of polygons) {
    for (const ring of poly) {
      if (!ring || ring.length < 3) continue;
      try {
        const closed = closeCoordsForTurf(ring);
        if (closed.length < 4) continue;
        const result = kinks(polygon([closed]));
        if (result.features.length > 0) {
          return { hasKinks: true, kinkEvalError };
        }
      } catch {
        kinkEvalError = true;
        continue;
      }
    }
  }
  return { hasKinks: false, kinkEvalError };
}

export function validatePlot(
  plot: ParsedPlot,
  options: {
    isCattle: boolean;
    typeMode?: TypeMode;
    duplicatePlaceSet?: Set<string>;
    bboxCheck?: (country: string, coords: RawCoord[]) => boolean;
  },
): PlotResult {
  const issues: ValidationIssue[] = [];
  const typeMode = options.typeMode ?? "type2";

  if (plot.hadBom) {
    issues.push({
      code: "HAD_BOM",
      severity: "warning",
      message: "UTF-8 BOM detected; stripped automatically on export.",
      fixable: true,
    });
  }
  if (plot.hadCrsTopLevel) {
    issues.push({
      code: "DEPRECATED_CRS",
      severity: "warning",
      message: "Top-level RFC 7946 deprecated 'crs' key stripped on export.",
      fixable: true,
    });
  }
  if (plot.wasWrapped) {
    issues.push({
      code: "WAS_WRAPPED",
      severity: "warning",
      message: "Bare geometry/Feature wrapped into a FeatureCollection.",
      fixable: true,
    });
  }

  if (
    plot.geometryType === "LineString" ||
    plot.geometryType === "MultiLineString" ||
    plot.geometryType === "Unsupported"
  ) {
    issues.push({
      code: "UNSUPPORTED_GEOMETRY",
      severity: "blocked",
      message: `Geometry type '${plot.rawGeometryType}' is not accepted by TRACES NT (only Point, MultiPoint, Polygon, MultiPolygon).`,
      fixable: false,
    });
  }

  const allCoords: RawCoord[] = [
    ...plot.points,
    ...plot.polygons.flatMap((poly) => poly.flatMap((ring) => ring)),
  ];

  const vertexCount = allCoords.length;

  if (
    plot.geometryType !== "Unsupported" &&
    plot.geometryType !== "LineString" &&
    plot.geometryType !== "MultiLineString" &&
    allCoords.length === 0
  ) {
    issues.push({
      code: "EMPTY_GEOMETRY",
      severity: "blocked",
      message: "Geometry has no valid coordinates.",
      fixable: false,
    });
  }

  if (plot.hadZ) {
    issues.push({
      code: "HAS_3D_Z",
      severity: "error",
      message: "3D altitude (Z) coordinate present; TRACES NT expects 2D [lon, lat].",
      fixable: true,
    });
  }

  const hasNullIsland = allCoords.some((c) => c.lon === 0 && c.lat === 0);
  if (hasNullIsland) {
    issues.push({
      code: "NULL_ISLAND",
      severity: "blocked",
      message: "Coordinate is [0, 0] ('Null Island'): missing GPS reading.",
      fixable: false,
    });
  }

  const hasSwappedLatLon = isPlotLikelySwapped(allCoords);
  if (hasSwappedLatLon) {
    issues.push({
      code: "LIKELY_SWAPPED_LAT_LON",
      severity: "error",
      message:
        "Latitude outside [-90, 90] while longitude is within [-90, 90]: likely [lat, lon] order. Confirm swap to fix.",
      fixable: true,
      requiresConfirmation: true,
    });
  }

  const hasOutOfRange = allCoords.some(
    (c) =>
      Math.abs(c.lon) > 180 ||
      (Math.abs(c.lat) > 90 && !(Math.abs(c.lon) <= 90)),
  );
  if (hasOutOfRange) {
    issues.push({
      code: "COORD_OUT_OF_RANGE",
      severity: "blocked",
      message:
        "Coordinate outside WGS 84 bounds (lon [-180,180], lat [-90,90]): likely projected UTM/EPSG:3857 meters. Reproject from source GIS.",
      fixable: false,
    });
  }

  const hasLowPrecision = allCoords.some(
    (c) => countDecimalDigits(c.lonRaw) < 6 || countDecimalDigits(c.latRaw) < 6,
  );
  if (hasLowPrecision) {
    issues.push({
      code: "LOW_PRECISION_GPS",
      severity: "blocked",
      message:
        "Coordinate has fewer than 6 decimal digits. Never auto-pad (11.1 m vs 0.11 m falsifies Art. 2(28) precision); request re-survey or raw GNSS export.",
      fixable: false,
    });
  }

  const hasOver6Decimals = allCoords.some(
    (c) => countDecimalDigits(c.lonRaw) > 6 || countDecimalDigits(c.latRaw) > 6,
  );
  if (hasOver6Decimals) {
    issues.push({
      code: "OVER_6_DECIMALS",
      severity: "warning",
      message:
        "Coordinates exceed 6 decimals; TRACES NT truncates >6 decimals on upload (verify vertices stay distinct).",
      fixable: false,
    });
  }

  if (
    (plot.geometryType === "Point" || plot.geometryType === "MultiPoint") &&
    !options.isCattle &&
    plot.areaNum !== null &&
    plot.areaNum > 4
  ) {
    issues.push({
      code: "POINT_OVER_4HA",
      severity: "blocked",
      message: `Plot is ${plot.areaNum} ha (>4 ha). Non-cattle plots >4 ha require a closed perimeter Polygon from field/cadastre data.`,
      fixable: false,
    });
  }

  if (
    (plot.geometryType === "Point" || plot.geometryType === "MultiPoint") &&
    plot.areaOmitted
  ) {
    issues.push({
      code: "AREA_OMITTED_ON_POINT",
      severity: "warning",
      message:
        "Area omitted on Point; TRACES NT defaults omitted Point area to 4 ha.",
      fixable: false,
    });
  }

  if (plot.hadInvalidArea) {
    issues.push({
      code: "INVALID_AREA",
      severity: "blocked",
      message: `Area value (${JSON.stringify(plot.areaRaw)}) is unparseable or ≤ 0. Supply a positive numeric hectare value.`,
      fixable: false,
    });
  } else if (plot.hadAreaString) {
    issues.push({
      code: "AREA_AS_STRING",
      severity: "error",
      message: `Area is a JSON string (${JSON.stringify(plot.areaRaw)}); TRACES NT reads string Area as 0.`,
      fixable: true,
    });
  }

  if (plot.rawCountry.length > 0) {
    const upper = plot.rawCountry.toUpperCase();
    if (!/^[a-zA-Z]{2}$/.test(plot.rawCountry)) {
      issues.push({
        code: "INVALID_COUNTRY",
        severity: "blocked",
        message: `ProducerCountry '${plot.rawCountry}' is not a valid 2-letter ISO code.`,
        fixable: false,
      });
    } else if (!isOfficialIsoAlpha2(upper)) {
      const hint = upper === "UK" ? " Use 'GB' instead of 'UK'." : "";
      issues.push({
        code: "INVALID_COUNTRY",
        severity: "blocked",
        message: `ProducerCountry '${plot.rawCountry}' is not an official ISO 3166-1 alpha-2 code.${hint}`,
        fixable: false,
      });
    } else if (plot.rawCountry !== upper) {
      issues.push({
        code: "LOWERCASE_COUNTRY",
        severity: "error",
        message: `ProducerCountry '${plot.rawCountry}' should be uppercase ISO-2 ('${upper}').`,
        fixable: true,
      });
    }
  }

  if (
    typeMode === "type2" &&
    (!plot.hasExplicitProducerName || !plot.rawCountry)
  ) {
    issues.push({
      code: "MISSING_TYPE2_FIELDS",
      severity: "warning",
      message:
        "Type II multi-producer upload expects explicit ProducerName and ProducerCountry.",
      fixable: false,
    });
  }

  if (
    options.duplicatePlaceSet &&
    plot.hasExplicitProducerName &&
    plot.hasExplicitProductionPlace
  ) {
    const key = `${plot.producerName.toLowerCase()}||${plot.productionPlace.toLowerCase()}`;
    if (options.duplicatePlaceSet.has(key)) {
      issues.push({
        code: "DUPLICATE_PRODUCTION_PLACE",
        severity: "warning",
        message: `Duplicate ProductionPlace '${plot.productionPlace}' for '${plot.producerName}'.`,
        fixable: false,
      });
    }
  }

  if (
    options.bboxCheck &&
    plot.producerCountry &&
    isOfficialIsoAlpha2(plot.producerCountry) &&
    !hasSwappedLatLon &&
    !hasOutOfRange &&
    !hasNullIsland &&
    allCoords.length > 0 &&
    options.bboxCheck(plot.producerCountry, allCoords)
  ) {
    issues.push({
      code: "OUTSIDE_COUNTRY_BBOX",
      severity: "warning",
      message: `Coordinates fall outside expected bounding box for '${plot.producerCountry}'; verify [lon, lat] order or ISO code.`,
      fixable: false,
    });
  }

  if (plot.ignoredKeys.length > 0) {
    issues.push({
      code: "IGNORED_PROPERTIES",
      severity: "warning",
      message: `Extra keys ignored by TRACES NT (${plot.ignoredKeys.join(", ")}) can be stripped.`,
      fixable: true,
    });
  }

  let computedAreaHa: number | null = null;
  if (plot.geometryType === "Polygon" || plot.geometryType === "MultiPolygon") {
    const hasDegenerateRing = plot.polygons.some((poly) =>
      poly.some((ring) => countUnique6DecVertices(ring) < 3),
    );
    if (hasDegenerateRing) {
      issues.push({
        code: "DEGENERATE_RING",
        severity: "blocked",
        message:
          "Polygon ring has fewer than 3 distinct 6-decimal vertices (degenerate geometry).",
        fixable: false,
      });
    }

    const hasHole = plot.polygons.some((poly) => poly.length > 1);
    if (hasHole) {
      issues.push({
        code: "INTERIOR_HOLE",
        severity: "blocked",
        message:
          "Polygon contains interior hole(s) ('doughnut'). TRACES NT rejects holes; split manually in GIS.",
        fixable: false,
      });
    }

    const interiorCcw = plot.polygons.some((poly) =>
      poly.slice(1).some((hole) => {
        if (hole.length < 3) return false;
        const openHole = isRingClosed6Dec(hole) ? hole.slice(0, -1) : hole;
        return signedRingArea(openHole) > 0;
      }),
    );
    if (interiorCcw) {
      issues.push({
        code: "INTERIOR_RING_WINDING",
        severity: "warning",
        message:
          "Interior hole uses CCW winding (RFC 7946 expects CW for holes before GIS splitting).",
        fixable: false,
      });
    }

    const unclosed = plot.polygons.some((poly) =>
      poly.some((ring) => ring.length >= 3 && !isRingClosed6Dec(ring)),
    );
    if (unclosed) {
      issues.push({
        code: "UNCLOSED_RING",
        severity: "error",
        message: "Polygon ring is not closed (first and last vertex must match).",
        fixable: true,
      });
    }

    const dup6 = plot.polygons.some((poly) =>
      poly.some((ring) => hasDuplicate6DecVertex(ring)),
    );
    if (dup6) {
      issues.push({
        code: "DUPLICATE_VERTEX_6DEC",
        severity: "error",
        message:
          "Consecutive or wrap-around vertices collapse to identical points after TRACES 6-decimal truncation.",
        fixable: true,
      });
    }

    const clockwiseOuter = plot.polygons.some((poly) => {
      const outer = poly[0];
      if (!outer || outer.length < 3) return false;
      const openRing = isRingClosed6Dec(outer) ? outer.slice(0, -1) : outer;
      return signedRingArea(openRing) < 0;
    });
    if (clockwiseOuter) {
      issues.push({
        code: "CLOCKWISE_RING",
        severity: "warning",
        message:
          "Exterior ring uses clockwise winding; RFC 7946 expects counter-clockwise.",
        fixable: true,
      });
    }

    const kinkCheck = checkSelfIntersection(plot.polygons);
    if (kinkCheck.hasKinks) {
      issues.push({
        code: "SELF_INTERSECTION",
        severity: "blocked",
        message:
          "Polygon has self-intersecting edge(s) ('bowtie'). Requires manual GIS topology repair.",
        fixable: false,
      });
    } else if (kinkCheck.kinkEvalError) {
      issues.push({
        code: "SELF_INTERSECTION",
        severity: "warning",
        message: "Topology check could not verify all rings cleanly; inspect in GIS.",
        fixable: false,
      });
    }

    computedAreaHa = safeComputeAreaHa(plot.polygons);
    if (
      computedAreaHa !== null &&
      plot.areaNum !== null &&
      plot.areaNum > 0 &&
      Math.abs(computedAreaHa - plot.areaNum) / plot.areaNum > 0.3
    ) {
      issues.push({
        code: "AREA_MISMATCH",
        severity: "warning",
        message: `Declared Area (${plot.areaNum.toFixed(2)} ha) differs >30% from geometry area (~${computedAreaHa.toFixed(2)} ha).`,
        fixable: false,
      });
    }
  }

  const blockedIssues = issues.filter((i) => i.severity === "blocked");
  const errorIssues = issues.filter((i) => i.severity === "error");

  const status: PlotResult["status"] =
    blockedIssues.length > 0
      ? "blocked"
      : errorIssues.length > 0
        ? "fixable"
        : "passing";

  return {
    plot,
    computedAreaHa,
    vertexCount,
    hasOver6Decimals,
    issues,
    status,
    blockedReason: blockedIssues.map((i) => i.message).join(" | ") || undefined,
  };
}

export async function yieldToMain(): Promise<void> {
  const g = globalThis as {
    scheduler?: { yield?: () => Promise<void> };
    setTimeout: typeof setTimeout;
  };
  if (typeof g.scheduler?.yield === "function") {
    await g.scheduler.yield();
    return;
  }
  await new Promise<void>((resolve) => {
    g.setTimeout(resolve, 0);
  });
}

function buildDuplicatePlaceSet(plots: ParsedPlot[]): Set<string> {
  const seenPlaces = new Set<string>();
  const duplicatePlaceSet = new Set<string>();
  for (const p of plots) {
    if (p.hasExplicitProducerName && p.hasExplicitProductionPlace) {
      const key = `${p.producerName.toLowerCase()}||${p.productionPlace.toLowerCase()}`;
      if (seenPlaces.has(key)) duplicatePlaceSet.add(key);
      seenPlaces.add(key);
    }
  }
  return duplicatePlaceSet;
}

function buildBatchSummary(
  results: PlotResult[],
  options: {
    rawBytes?: number;
    postFixBytes?: number;
    parseWarnings?: string[];
  },
): BatchSummary {
  const rawBytes = options.rawBytes ?? 0;
  const postFixBytes = options.postFixBytes ?? rawBytes;
  const estimatedBase64Bytes = Math.ceil(postFixBytes / 3) * 4;
  const totalVertices = results.reduce((sum, r) => sum + r.vertexCount, 0);

  return {
    totalPlots: results.length,
    passingCount: results.filter((r) => r.status === "passing").length,
    fixableCount: results.filter((r) => r.status === "fixable").length,
    blockedCount: results.filter((r) => r.status === "blocked").length,
    totalVertices,
    over1MTip: totalVertices > 1_000_000,
    rawBytes,
    postFixBytes,
    estimatedBase64Bytes,
    over18Mb: postFixBytes > 18 * 1024 * 1024,
    over25Mb: postFixBytes > 25 * 1024 * 1024,
    over1000PerLine: results.length > 1000,
    over10000PerDds: results.length > 10000,
    parseWarnings: options.parseWarnings ?? [],
  };
}

export interface ValidatePlotsOptions {
  isCattle: boolean;
  typeMode?: TypeMode;
  rawBytes?: number;
  postFixBytes?: number;
  parseWarnings?: string[];
  bboxCheck?: (country: string, coords: RawCoord[]) => boolean;
}

export function validatePlots(
  plots: ParsedPlot[],
  options: ValidatePlotsOptions,
): { results: PlotResult[]; summary: BatchSummary } {
  const duplicatePlaceSet = buildDuplicatePlaceSet(plots);

  const results = plots.map((p) =>
    validatePlot(p, {
      isCattle: options.isCattle,
      typeMode: options.typeMode,
      duplicatePlaceSet,
      bboxCheck: options.bboxCheck,
    }),
  );

  return { results, summary: buildBatchSummary(results, options) };
}

export async function validatePlotsAsync(
  plots: ParsedPlot[],
  options: ValidatePlotsOptions & {
    signal?: AbortSignal;
    timeSliceMs?: number;
  },
): Promise<{ results: PlotResult[]; summary: BatchSummary } | null> {
  if (options.signal?.aborted) return null;

  const duplicatePlaceSet = buildDuplicatePlaceSet(plots);
  const results: PlotResult[] = [];
  const sliceMs = options.timeSliceMs ?? 50;
  const now = () =>
    typeof performance !== "undefined" ? performance.now() : Date.now();
  let lastYield = now();

  for (let i = 0; i < plots.length; i += 1) {
    if (options.signal?.aborted) return null;
    results.push(
      validatePlot(plots[i], {
        isCattle: options.isCattle,
        typeMode: options.typeMode,
        duplicatePlaceSet,
        bboxCheck: options.bboxCheck,
      }),
    );
    if (i < plots.length - 1 && now() - lastYield >= sliceMs) {
      await yieldToMain();
      if (options.signal?.aborted) return null;
      lastYield = now();
    }
  }

  return { results, summary: buildBatchSummary(results, options) };
}
