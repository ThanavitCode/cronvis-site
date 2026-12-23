import { expandSciNotation } from "@/lib/eudr/parser";
import type {
  ChildDdsFile,
  FixOptions,
  ParsedPlot,
  PlotResult,
  RawCoord,
  TypeMode,
} from "@/lib/eudr/types";
import {
  isPlotLikelySwapped,
  isRingClosed6Dec,
  signedRingArea,
  trunc6Raw,
} from "@/lib/eudr/validator";

function swapCoord(coord: RawCoord): RawCoord {
  return {
    lon: coord.lat,
    lat: coord.lon,
    lonRaw: coord.latRaw,
    latRaw: coord.lonRaw,
    hadZ: coord.hadZ,
  };
}

function dedupeRingVertices(ring: RawCoord[]): RawCoord[] {
  if (ring.length === 0) return [];
  const closed = isRingClosed6Dec(ring);
  const body = closed ? ring.slice(0, -1) : ring;
  const out: RawCoord[] = [];
  for (const pt of body) {
    const prev = out[out.length - 1];
    if (
      prev &&
      trunc6Raw(prev.lonRaw) === trunc6Raw(pt.lonRaw) &&
      trunc6Raw(prev.latRaw) === trunc6Raw(pt.latRaw)
    ) {
      continue;
    }
    out.push(pt);
  }
  // Remove wrap-around duplicate if last equals first in 6-dec
  while (
    out.length > 1 &&
    trunc6Raw(out[out.length - 1].lonRaw) === trunc6Raw(out[0].lonRaw) &&
    trunc6Raw(out[out.length - 1].latRaw) === trunc6Raw(out[0].latRaw)
  ) {
    out.pop();
  }
  if (closed && out.length >= 3) {
    out.push({ ...out[0] });
  }
  return out;
}

function closeRing6Dec(ring: RawCoord[]): RawCoord[] {
  if (ring.length < 3) return ring;
  if (isRingClosed6Dec(ring)) return ring;
  return [...ring, { ...ring[0] }];
}

function enforceCcwOuterRing(ring: RawCoord[]): RawCoord[] {
  if (ring.length < 3) return ring;
  const wasClosed = isRingClosed6Dec(ring);
  const open = wasClosed ? ring.slice(0, -1) : ring;
  if (signedRingArea(open) >= 0) return ring;
  const reversed = open.toReversed();
  return wasClosed ? [...reversed, { ...reversed[0] }] : reversed;
}

export function applySafeFixes(
  plots: ParsedPlot[],
  options: FixOptions,
): ParsedPlot[] {
  return plots.map((plot) => {
    // Always-on schema normalization: 2D Z strip, BOM, deprecated crs, bare wrapper
    let points: RawCoord[] = plot.points.map((p) => ({
      ...p,
      hadZ: false,
    }));
    let polygons: RawCoord[][][] = plot.polygons.map((poly) =>
      poly.map((ring) =>
        ring.map((c) => ({
          ...c,
          hadZ: false,
        })),
      ),
    );

    // Per-plot swap (never per-vertex!) only when confirmed & plot is flagged
    const plotCoords = [
      ...points,
      ...polygons.flatMap((poly) => poly.flatMap((r) => r)),
    ];
    if (options.confirmSwapLatLon && isPlotLikelySwapped(plotCoords)) {
      points = points.map(swapCoord);
      polygons = polygons.map((poly) =>
        poly.map((ring) => ring.map(swapCoord)),
      );
    }

    if (options.dedupe6Dec) {
      polygons = polygons.map((poly) => poly.map(dedupeRingVertices));
    }

    if (options.closeRings) {
      polygons = polygons.map((poly) => poly.map(closeRing6Dec));
    }

    if (options.dedupe6Dec) {
      polygons = polygons.map((poly) => poly.map(dedupeRingVertices));
    }

    if (options.fixWinding) {
      polygons = polygons.map((poly) =>
        poly.map((ring, idx) => (idx === 0 ? enforceCcwOuterRing(ring) : ring)),
      );
    }

    const nextProps: Record<string, unknown> = options.stripIgnoredKeys
      ? {}
      : { ...plot.properties };

    if (plot.hasExplicitProducerName) {
      nextProps.ProducerName = plot.producerName;
    }
    const nextCountry =
      options.uppercaseCountry && /^[a-zA-Z]{2}$/.test(plot.rawCountry)
        ? plot.producerCountry
        : plot.rawCountry;
    if (nextCountry) {
      nextProps.ProducerCountry = nextCountry;
    }
    if (plot.hasExplicitProductionPlace) {
      nextProps.ProductionPlace = plot.productionPlace;
    }

    let nextAreaRaw = plot.areaRaw;
    let nextHadAreaString = plot.hadAreaString;
    if (options.castAreaStrings && plot.hadAreaString && plot.areaNum !== null) {
      nextAreaRaw = plot.areaNum;
      nextHadAreaString = false;
    }
    if (!plot.areaOmitted && nextAreaRaw !== undefined) {
      nextProps.Area = nextAreaRaw;
    }

    return {
      ...plot,
      points,
      polygons,
      properties: nextProps,
      rawCountry: nextCountry,
      areaRaw: nextAreaRaw,
      hadAreaString: nextHadAreaString,
      ignoredKeys: options.stripIgnoredKeys ? [] : plot.ignoredKeys,
      hadZ: false,
      hadCrsTopLevel: false,
      wasWrapped: false,
      hadBom: false,
    };
  });
}

function serializeCoord(c: RawCoord, compact = false): string {
  const expandedLon = expandSciNotation(c.lonRaw);
  const expandedLat = expandSciNotation(c.latRaw);
  const lonOut = /^-?\d+(\.\d+)?$/.test(expandedLon) ? expandedLon : String(c.lon);
  const latOut = /^-?\d+(\.\d+)?$/.test(expandedLat) ? expandedLat : String(c.lat);
  return compact ? `[${lonOut},${latOut}]` : `[${lonOut}, ${latOut}]`;
}

export function serializePlotFeature(plot: ParsedPlot, compact = false): string {
  const propsJson = JSON.stringify(plot.properties);
  let geomJson = "null";

  if (plot.geometryType === "Point" && plot.points[0]) {
    const coordStr = serializeCoord(plot.points[0], compact);
    geomJson = compact
      ? `{"type":"Point","coordinates":${coordStr}}`
      : `{"type": "Point", "coordinates": ${coordStr}}`;
  } else if (plot.geometryType === "MultiPoint") {
    const pts = plot.points.map((p) => serializeCoord(p, compact)).join(compact ? "," : ", ");
    geomJson = compact
      ? `{"type":"MultiPoint","coordinates":[${pts}]}`
      : `{"type": "MultiPoint", "coordinates": [${pts}]}`;
  } else if (plot.geometryType === "Polygon" && plot.polygons[0]) {
    const rings = plot.polygons[0]
      .map((ring) => `[${ring.map((p) => serializeCoord(p, compact)).join(compact ? "," : ", ")}]`)
      .join(compact ? "," : ", ");
    geomJson = compact
      ? `{"type":"Polygon","coordinates":[${rings}]}`
      : `{"type": "Polygon", "coordinates": [${rings}]}`;
  } else if (plot.geometryType === "MultiPolygon") {
    const polys = plot.polygons
      .map(
        (poly) =>
          `[${poly
            .map((ring) => `[${ring.map((p) => serializeCoord(p, compact)).join(compact ? "," : ", ")}]`)
            .join(compact ? "," : ", ")}]`,
      )
      .join(compact ? "," : ", ");
    geomJson = compact
      ? `{"type":"MultiPolygon","coordinates":[${polys}]}`
      : `{"type": "MultiPolygon", "coordinates": [${polys}]}`;
  }

  if (compact) {
    return `{"type":"Feature","properties":${propsJson},"geometry":${geomJson}}`;
  }
  return `    {\n      "type": "Feature",\n      "properties": ${propsJson},\n      "geometry": ${geomJson}\n    }`;
}

export function serializeFeatureCollection(
  plots: ParsedPlot[],
  compact = false,
): string {
  const sep = compact ? "," : ",\n";
  const featuresStr = plots.map((p) => serializePlotFeature(p, compact)).join(sep);
  if (compact) {
    return `{"type":"FeatureCollection","features":[${featuresStr}]}`;
  }
  return `{\n  "type": "FeatureCollection",\n  "features": [\n${featuresStr}\n  ]\n}`;
}

export function splitIntoChildDds(
  passingPlots: ParsedPlot[],
  maxBytes: number,
  maxFeatures = 1000,
  options: { compact?: boolean; typeMode?: TypeMode } = {},
): { children: ChildDdsFile[]; oversizedPlots: string[]; manifestJson: string } {
  const encoder = new TextEncoder();
  const compact = Boolean(options.compact);
  const typeMode = options.typeMode ?? "type2";

  const wrapperOverhead = encoder.encode(
    serializeFeatureCollection([], compact),
  ).length;
  const separatorBytes = compact ? 1 : 2; // "," vs ",\n"

  const getProducerKey = (p: ParsedPlot) =>
    `${p.producerCountry.trim().toUpperCase()}:${p.producerName.trim().toLowerCase()}`;

  const sorted = passingPlots.toSorted((a, b) =>
    getProducerKey(a).localeCompare(getProducerKey(b)),
  );

  const children: ChildDdsFile[] = [];
  const oversizedPlots: string[] = [];

  let currentBatch: ParsedPlot[] = [];
  let currentBytes = wrapperOverhead;
  let currentProducerKey: string | null = null;

  const flushBatch = () => {
    if (currentBatch.length === 0) return;
    const content = serializeFeatureCollection(currentBatch, compact);
    const bytes = encoder.encode(content).length;
    const base64Bytes = Math.ceil(bytes / 3) * 4;
    const producers = Array.from(
      new Set(
        currentBatch.map((p) => p.producerName || `Unnamed (${p.id})`),
      ),
    );
    const idx = children.length + 1;
    children.push({
      filename: `child_dds_${String(idx).padStart(2, "0")}.geojson`,
      content,
      featureCount: currentBatch.length,
      bytes,
      base64Bytes,
      producers,
    });
    currentBatch = [];
    currentBytes = wrapperOverhead;
    currentProducerKey = null;
  };

  for (const plot of sorted) {
    const featStr = serializePlotFeature(plot, compact);
    const featBytes = encoder.encode(featStr).length;

    if (wrapperOverhead + featBytes > maxBytes) {
      oversizedPlots.push(`${plot.id} (${plot.producerName || "Unnamed"})`);
      continue;
    }

    const producerKey = getProducerKey(plot);
    const producerChanged =
      typeMode === "type1" &&
      currentProducerKey !== null &&
      producerKey !== currentProducerKey;

    const addedBytes =
      currentBatch.length === 0 ? featBytes : separatorBytes + featBytes;

    if (
      currentBatch.length > 0 &&
      (producerChanged ||
        currentBatch.length + 1 > maxFeatures ||
        currentBytes + addedBytes > maxBytes)
    ) {
      flushBatch();
    }

    const nextAdd =
      currentBatch.length === 0 ? featBytes : separatorBytes + featBytes;
    currentBatch.push(plot);
    currentBytes += nextAdd;
    currentProducerKey = producerKey;
  }
  flushBatch();

  const manifest = {
    schema: "eudr-2026-1565-group-manifest",
    uploadMode: typeMode === "type1" ? "Type I (Single Producer)" : "Type II (Multi-Producer)",
    compactJson: compact,
    generatedAt: new Date().toISOString(),
    maxBytesPerChild: maxBytes,
    maxPlotsPerChild: maxFeatures,
    childCount: children.length,
    totalValidPlots: passingPlots.length - oversizedPlots.length,
    oversizedPlots,
    children: children.map((c) => ({
      filename: c.filename,
      featureCount: c.featureCount,
      rawBytes: c.bytes,
      estimatedBase64Bytes: c.base64Bytes,
      producers: c.producers,
    })),
  };

  return {
    children,
    oversizedPlots,
    manifestJson: JSON.stringify(manifest, null, 2),
  };
}

export async function buildCleanZip(
  children: ChildDdsFile[],
  manifestJson: string,
): Promise<Blob> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  for (const child of children) {
    zip.file(child.filename, child.content);
  }
  zip.file("groupReference_manifest.json", manifestJson);
  return zip.generateAsync({ type: "blob" });
}

export function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildRejectionCsv(problemPlots: PlotResult[]): string {
  const header = [
    "Plot_ID",
    "ProducerName",
    "ProducerCountry",
    "ProductionPlace",
    "GeometryType",
    "Status",
    "ActionRequired",
  ];
  const rows = problemPlots.map((r) => [
    r.plot.id,
    r.plot.producerName || "(Missing ProducerName)",
    r.plot.producerCountry || r.plot.rawCountry,
    r.plot.productionPlace || "(Missing ProductionPlace)",
    r.plot.rawGeometryType,
    r.status.toUpperCase(),
    r.issues
      .filter((i) => i.severity === "blocked" || i.severity === "error")
      .map((i) => i.message)
      .join(" ; "),
  ]);
  const lines = [header, ...rows].map((row) =>
    row.map((cell) => escapeCsvCell(cell)).join(","),
  );
  return `\uFEFF${lines.join("\r\n")}`;
}

export function buildRejectionEmail(
  problemPlots: PlotResult[],
  firmName: string,
  producerFilter?: string,
): string {
  if (problemPlots.length === 0) {
    return `Subject: EUDR Geolocation Check Passed (No Supplier Re-Survey Needed)\n\nAll inspected plots passed pre-flight checks under ${firmName}.`;
  }

  const isInternalAll = producerFilter === "__ALL_INTERNAL__";
  const producers = Array.from(
    new Set(problemPlots.map((r) => r.plot.producerName || "(Unnamed Producer)")),
  );
  const selectedProducer =
    producerFilter && !isInternalAll ? producerFilter : producers[0];

  const scopedPlots = isInternalAll
    ? problemPlots
    : problemPlots.filter(
        (r) => (r.plot.producerName || "(Unnamed Producer)") === selectedProducer,
      );

  const lines = scopedPlots.map((r) => {
    const reasons = r.issues
      .filter((i) => i.severity === "blocked" || i.severity === "error")
      .map((i) => `- ${i.message}`)
      .join("\n  ");
    return `• ${r.plot.id} | ${r.plot.producerName || "(Unnamed)"} (${r.plot.productionPlace || "Unnamed plot"}, ${r.plot.producerCountry || "??"}):\n  ${reasons}`;
  });

  const headerNotice = isInternalAll
    ? "[INTERNAL SUMMARY ONLY: CONTAINS MULTIPLE SUPPLIERS; DO NOT FORWARD DIRECTLY]\n\n"
    : "";

  return [
    `${headerNotice}Subject: Action Required: EUDR TRACES NT Geolocation Corrections (${scopedPlots.length} plot${scopedPlots.length === 1 ? "" : "s"}${isInternalAll ? "" : ` | ${selectedProducer}`})`,
    "",
    `Hello ${isInternalAll ? "Compliance Team" : `${selectedProducer} Team`},`,
    "",
    `During our EUDR TRACES NT pre-flight review for ${firmName}, ${scopedPlots.length} plot(s) could not be cleared automatically and require source-file correction before shipment filing:`,
    "",
    ...lines,
    "",
    `Please reply with:`,
    `1. Measured WGS 84 (EPSG:4326) coordinates with at least 6 decimal digits (longitude first, no rounding/truncation).`,
    `2. Closed perimeter GeoJSON/KML polygons (no interior holes or self-intersections) for any non-cattle plot > 4 hectares.`,
    `3. Confirmation of harvest date / production window per plot (Art. 9(1)(d)).`,
    "",
    `Thank you,`,
    `${firmName} Compliance Desk`,
  ].join("\n");
}
