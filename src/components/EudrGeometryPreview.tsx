"use client";

import { useId } from "react";
import kinks from "@turf/kinks";
import { polygon } from "@turf/helpers";
import { X } from "lucide-react";
import { serializePlotFeature } from "@/lib/eudr/fixer";
import {
  countDecimalDigits,
  isRingClosed6Dec,
  signedRingArea,
} from "@/lib/eudr/validator";
import type { ParsedPlot, PlotResult, RawCoord } from "@/lib/eudr/types";

const MONO_FONT = "var(--font-mono), ui-monospace, SFMono-Regular, monospace";
const METERS_PER_DEG_LAT = 111_320;
const SCALE_STEPS_M = [
  1, 2, 5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000,
  100000,
];

interface PadBox {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

interface ProjectionResult {
  mapPoint: (c: RawCoord) => { x: number; y: number };
  pxPerDegLat: number | null;
  viewMinLon: number;
  viewMaxLon: number;
  viewMinLat: number;
  viewMaxLat: number;
  isSinglePoint: boolean;
}

function getStatusColors(status: PlotResult["status"]): {
  stroke: string;
  fill: string;
} {
  if (status === "passing") {
    return { stroke: "#145339", fill: "#E7F2EC" };
  }
  if (status === "fixable") {
    return { stroke: "#7C4806", fill: "#FBF1DF" };
  }
  return { stroke: "#991B2B", fill: "#FCEBED" };
}

function projectCoords(
  coords: RawCoord[],
  width: number,
  height: number,
  pad: PadBox,
  neatline?: { left: number; top: number; right: number; bottom: number },
): ProjectionResult {
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const cx = pad.left + innerW / 2;
  const cy = pad.top + innerH / 2;

  if (coords.length === 0) {
    return {
      mapPoint: () => ({ x: cx, y: cy }),
      pxPerDegLat: null,
      viewMinLon: 0,
      viewMaxLon: 0,
      viewMinLat: 0,
      viewMaxLat: 0,
      isSinglePoint: true,
    };
  }

  // Loop-based min/max avoids call-stack overflow on >120k-vertex polygons
  let minLat = coords[0].lat;
  let maxLat = coords[0].lat;
  let minLon = coords[0].lon;
  let maxLon = coords[0].lon;
  for (let i = 1; i < coords.length; i += 1) {
    const c = coords[i];
    if (c.lat < minLat) minLat = c.lat;
    if (c.lat > maxLat) maxLat = c.lat;
    if (c.lon < minLon) minLon = c.lon;
    if (c.lon > maxLon) maxLon = c.lon;
  }

  const midLat = (minLat + maxLat) / 2;
  const cosLat = Math.max(0.2, Math.cos((midLat * Math.PI) / 180));
  const minX = minLon * cosLat;
  const maxX = maxLon * cosLat;
  const spanX = maxX - minX;
  const spanY = maxLat - minLat;

  if (spanX === 0 && spanY === 0) {
    return {
      mapPoint: () => ({ x: cx, y: cy }),
      pxPerDegLat: null,
      viewMinLon: minLon,
      viewMaxLon: maxLon,
      viewMinLat: minLat,
      viewMaxLat: maxLat,
      isSinglePoint: true,
    };
  }

  const scale = Math.min(
    spanX > 0 ? innerW / spanX : innerW,
    spanY > 0 ? innerH / spanY : innerH,
  );
  const offsetX = pad.left + (innerW - spanX * scale) / 2;
  const offsetYBottom = pad.bottom + (innerH - spanY * scale) / 2;

  const nl = neatline ?? { left: 0, top: 0, right: width, bottom: height };
  const viewMinLon = (minX + (nl.left - offsetX) / scale) / cosLat;
  const viewMaxLon = (minX + (nl.right - offsetX) / scale) / cosLat;
  const viewMinLat = minLat + (height - nl.bottom - offsetYBottom) / scale;
  const viewMaxLat = minLat + (height - nl.top - offsetYBottom) / scale;

  return {
    mapPoint: (c: RawCoord) => ({
      x: offsetX + (c.lon * cosLat - minX) * scale,
      y: height - (offsetYBottom + (c.lat - minLat) * scale),
    }),
    pxPerDegLat: scale,
    viewMinLon,
    viewMaxLon,
    viewMinLat,
    viewMaxLat,
    isSinglePoint: false,
  };
}

function findKinkPoints(plot: ParsedPlot): RawCoord[] {
  const hits: RawCoord[] = [];
  for (const poly of plot.polygons) {
    for (const ring of poly) {
      if (ring.length < 3) continue;
      try {
        const pts: [number, number][] = ring.map((c) => [c.lon, c.lat]);
        const first = pts[0];
        const last = pts[pts.length - 1];
        if (first[0] !== last[0] || first[1] !== last[1]) {
          pts.push([first[0], first[1]]);
        }
        if (pts.length < 4) continue;
        const res = kinks(polygon([pts]));
        for (const f of res.features) {
          const [lon, lat] = f.geometry.coordinates;
          hits.push({ lon, lat, lonRaw: String(lon), latRaw: String(lat) });
        }
      } catch {
        continue;
      }
    }
  }
  return hits;
}

function formatLat(v: number): string {
  return `${Math.abs(v).toFixed(4)}°${v >= 0 ? "N" : "S"}`;
}

function formatLon(v: number): string {
  return `${Math.abs(v).toFixed(4)}°${v >= 0 ? "E" : "W"}`;
}

function computeScaleBar(
  pxPerDegLat: number | null,
): { widthPx: number; label: string } | null {
  if (!pxPerDegLat || !Number.isFinite(pxPerDegLat) || pxPerDegLat <= 0) {
    return null;
  }
  const metersPerPx = METERS_PER_DEG_LAT / pxPerDegLat;
  for (const step of SCALE_STEPS_M) {
    const px = step / metersPerPx;
    if (px >= 44 && px <= 102) {
      const label = step >= 1000 ? `${step / 1000} km` : `${step} m`;
      return { widthPx: px, label };
    }
  }
  return null;
}

function formatUncertaintyHalfStep(minDecimals: number): string {
  const clamped = Math.max(0, Math.min(8, minDecimals));
  const halfStepM = 0.5 * Math.pow(10, -clamped) * METERS_PER_DEG_LAT;
  if (halfStepM >= 1000) return `±${(halfStepM / 1000).toFixed(1)} km`;
  if (halfStepM >= 1) return `±${halfStepM.toFixed(1)} m`;
  return `±${halfStepM.toFixed(2)} m`;
}

function getEdgeChevrons(
  ring: RawCoord[],
  mapPoint: (c: RawCoord) => { x: number; y: number },
): Array<{ x: number; y: number; angleDeg: number }> {
  const segCount = ring.length - 1;
  if (segCount < 2) return [];
  const candidates: Array<{ x: number; y: number; angleDeg: number; len: number }> =
    [];
  for (let i = 0; i < segCount; i += 1) {
    const a = mapPoint(ring[i]);
    const b = mapPoint(ring[i + 1]);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    if (len >= 34) {
      candidates.push({
        x: (a.x + b.x) / 2,
        y: (a.y + b.y) / 2,
        angleDeg: (Math.atan2(dy, dx) * 180) / Math.PI,
        len,
      });
    }
  }
  if (candidates.length === 0) return [];
  candidates.sort((a, b) => b.len - a.len);
  return candidates.slice(0, 2);
}

export function EudrThumbSvg({ result }: { result: PlotResult }) {
  const { plot, status } = result;
  const allCoords: RawCoord[] = [
    ...plot.points,
    ...plot.polygons.flatMap((p) => p.flatMap((r) => r)),
  ];
  const { stroke, fill } = getStatusColors(status);

  if (allCoords.length === 0) {
    return (
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xs border border-rule bg-paper font-mono text-[10px] text-ink-muted">
        -
      </div>
    );
  }

  const { mapPoint } = projectCoords(allCoords, 44, 44, {
    top: 7,
    right: 7,
    bottom: 7,
    left: 7,
  });

  return (
    <svg
      width={44}
      height={44}
      viewBox="0 0 44 44"
      className="shrink-0 rounded-xs border border-rule bg-paper"
      aria-hidden="true"
    >
      {/* Subtle 2x2 registration crosshair */}
      <line x1="22" y1="2" x2="22" y2="42" stroke="#E5E0D5" strokeWidth="0.75" />
      <line x1="2" y1="22" x2="42" y2="22" stroke="#E5E0D5" strokeWidth="0.75" />

      {plot.polygons.map((poly, pi) =>
        poly.map((ring, ri) => {
          const pts = ring
            .map((c) => {
              const p = mapPoint(c);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            })
            .join(" ");
          const ringFill = ri === 0 ? fill : "#FCFBF8";
          if (!isRingClosed6Dec(ring)) {
            return (
              <g key={`${pi}-${ri}`}>
                <polygon points={pts} fill={ringFill} stroke="none" />
                <polyline
                  points={pts}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={1.6}
                  strokeDasharray={ri > 0 ? "2 2" : undefined}
                />
                {ring.length >= 2 && (
                  <line
                    x1={mapPoint(ring[0]).x}
                    y1={mapPoint(ring[0]).y}
                    x2={mapPoint(ring[ring.length - 1]).x}
                    y2={mapPoint(ring[ring.length - 1]).y}
                    stroke="#991B2B"
                    strokeWidth={1.6}
                    strokeDasharray="2 2"
                  />
                )}
              </g>
            );
          }
          return (
            <polygon
              key={`${pi}-${ri}`}
              points={pts}
              fill={ringFill}
              stroke={stroke}
              strokeWidth={1.6}
              strokeDasharray={ri > 0 ? "2 2" : undefined}
            />
          );
        }),
      )}
      {plot.points.map((pt, idx) => {
        const p = mapPoint(pt);
        return (
          <circle
            key={idx}
            cx={p.x}
            cy={p.y}
            r={4}
            fill={fill}
            stroke={stroke}
            strokeWidth={1.75}
          />
        );
      })}
    </svg>
  );
}

export function EudrGeometryInspector({
  beforePlot,
  afterResult,
  onClose,
}: {
  beforePlot: ParsedPlot;
  afterResult: PlotResult;
  onClose: () => void;
}) {
  const hatchPatternId = useId();
  const plot = afterResult.plot;
  const allCoords: RawCoord[] = [
    ...plot.points,
    ...plot.polygons.flatMap((p) => p.flatMap((r) => r)),
  ];
  const kinkPts = findKinkPoints(plot);
  const { stroke: statusStroke, fill: statusFill } = getStatusColors(
    afterResult.status,
  );

  const svgW = 340;
  const svgH = 240;
  const neat = { left: 16, top: 20, right: 324, bottom: 214 };
  const neatW = neat.right - neat.left;
  const neatH = neat.bottom - neat.top;

  const proj = projectCoords(
    [...allCoords, ...kinkPts],
    svgW,
    svgH,
    { top: 44, right: 44, bottom: 52, left: 44 },
    neat,
  );
  const { mapPoint } = proj;

  let isOffWorld = false;
  for (let i = 0; i < allCoords.length; i += 1) {
    const c = allCoords[i];
    if (Math.abs(c.lat) > 90 || Math.abs(c.lon) > 180) {
      isOffWorld = true;
      break;
    }
  }

  const hasHole = plot.polygons.some((p) => p.length > 1);
  const hasUnclosed = plot.polygons.some((p) =>
    p.some((r) => r.length >= 3 && !isRingClosed6Dec(r)),
  );
  const hasSelfIntersection =
    kinkPts.length > 0 ||
    afterResult.issues.some(
      (i) => i.code === "SELF_INTERSECTION" && i.severity === "blocked",
    );
  const hasLowPrecision = afterResult.issues.some(
    (i) => i.code === "LOW_PRECISION_GPS",
  );
  const hasPointOver4Ha = afterResult.issues.some(
    (i) => i.code === "POINT_OVER_4HA",
  );

  let minPointDecimals: number | null = null;
  if (plot.points.length > 0) {
    let minD = Number.POSITIVE_INFINITY;
    for (let i = 0; i < plot.points.length; i += 1) {
      const pt = plot.points[i];
      const dl = countDecimalDigits(pt.lonRaw);
      const da = countDecimalDigits(pt.latRaw);
      if (dl < minD) minD = dl;
      if (da < minD) minD = da;
    }
    if (Number.isFinite(minD)) minPointDecimals = minD;
  }

  // Winding summary across first exterior ring
  let windingLabel: "CCW" | "CW" | null = null;
  const firstOuter = plot.polygons[0]?.[0];
  if (firstOuter && firstOuter.length >= 3) {
    const open = isRingClosed6Dec(firstOuter)
      ? firstOuter.slice(0, -1)
      : firstOuter;
    if (open.length >= 3) {
      windingLabel = signedRingArea(open) >= 0 ? "CCW" : "CW";
    }
  }

  const scaleBar = !isOffWorld ? computeScaleBar(proj.pxPerDegLat) : null;
  const isPolygon =
    plot.geometryType === "Polygon" || plot.geometryType === "MultiPolygon";
  const showVertices = afterResult.vertexCount <= 60;

  let areaDeltaPct: number | null = null;
  if (
    isPolygon &&
    !hasSelfIntersection &&
    plot.areaNum !== null &&
    plot.areaNum > 0 &&
    afterResult.computedAreaHa !== null
  ) {
    areaDeltaPct =
      ((afterResult.computedAreaHa - plot.areaNum) / plot.areaNum) * 100;
  }

  const beforeJson = serializePlotFeature(beforePlot, false);
  const afterJson = serializePlotFeature(afterResult.plot, false);

  const singlePt = proj.isSinglePoint ? allCoords[0] : undefined;
  const topLeftCoord = isOffWorld
    ? "CRS: OFF-WORLD (|lat| > 90°)"
    : singlePt
      ? `${formatLat(singlePt.lat)} · ${formatLon(singlePt.lon)}`
      : `${formatLat(proj.viewMaxLat)}, ${formatLon(proj.viewMinLon)}`;
  const bottomRightCoord =
    isOffWorld || singlePt
      ? ""
      : `${formatLat(proj.viewMinLat)}, ${formatLon(proj.viewMaxLon)}`;

  const graticuleFractions = [0.25, 0.5, 0.75];

  return (
    <div className="rounded-sm border border-rule-strong/50 bg-sheet p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
        <div>
          <p className="font-mono text-xs font-semibold text-ink">
            Geometry &amp; Diff Inspector · {plot.id} (
            {plot.producerName || "Unnamed Producer"})
          </p>
          <p className="mt-0.5 font-mono text-[11px] tabular-nums text-ink-muted">
            Pure SVG drafting plate (0 map-tile requests) ·{" "}
            {afterResult.vertexCount.toLocaleString("en-IE")}{" "}
            {afterResult.vertexCount === 1 ? "vertex" : "vertices"}
            {isPolygon
              ? hasSelfIntersection
                ? " · calc N/A (self-intersecting)"
                : afterResult.computedAreaHa !== null
                  ? ` · ~${afterResult.computedAreaHa.toFixed(2)} ha`
                  : ""
              : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex cursor-pointer items-center gap-1 rounded-sm border border-rule bg-paper px-2.5 py-1 text-xs font-medium text-ink hover:border-rule-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Close</span>
        </button>
      </div>

      <div className="mt-4 grid gap-5 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col rounded-sm border border-rule bg-paper p-3 lg:col-span-5">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="h-auto w-full rounded-xs border border-rule bg-paper"
            role="img"
            aria-label={`Cartographic WGS84 geometry plate for ${plot.id}`}
          >
            <defs>
              <pattern
                id={hatchPatternId}
                width="5"
                height="5"
                patternTransform="rotate(45 0 0)"
                patternUnits="userSpaceOnUse"
              >
                <rect width="5" height="5" fill="#FFFFFF" />
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="5"
                  stroke="#991B2B"
                  strokeWidth="0.9"
                />
              </pattern>
            </defs>

            {/* Outer paper margin */}
            <rect x="0" y="0" width={svgW} height={svgH} fill="#F5F3EC" />

            {/* Top & bottom outer coordinate ticks */}
            <text
              x={neat.left}
              y="13"
              fontSize="7.5"
              fontWeight={isOffWorld ? "700" : "500"}
              fill={isOffWorld ? "#991B2B" : "#59554D"}
              fontFamily={MONO_FONT}
            >
              {topLeftCoord}
            </text>
            <text
              x={neat.right}
              y="13"
              textAnchor="end"
              fontSize="7.5"
              fontWeight="600"
              fill={isOffWorld ? "#991B2B" : "#123552"}
              fontFamily={MONO_FONT}
            >
              {isOffWorld ? "CRS: OFF-WORLD" : "WGS 84 · EPSG:4326"}
            </text>

            <text
              x={neat.left}
              y="229"
              fontSize="7.5"
              fill="#59554D"
              fontFamily={MONO_FONT}
            >
              {windingLabel
                ? `RING: ${windingLabel}${windingLabel === "CCW" ? " · RFC 7946" : " · EXPECT CCW"}`
                : `TYPE: ${plot.geometryType.toUpperCase()}`}
            </text>
            {bottomRightCoord && (
              <text
                x={neat.right}
                y="229"
                textAnchor="end"
                fontSize="7.5"
                fill="#59554D"
                fontFamily={MONO_FONT}
              >
                {bottomRightCoord}
              </text>
            )}

            {/* Inner map sheet & neatline */}
            <rect
              x={neat.left}
              y={neat.top}
              width={neatW}
              height={neatH}
              fill="#FCFBF8"
              stroke="#857E72"
              strokeWidth="0.9"
            />

            {/* Dynamic 3x3 WGS84 hairline graticule */}
            {graticuleFractions.map((t) => {
              const gx = neat.left + neatW * t;
              const gy = neat.top + neatH * t;
              return (
                <g key={t}>
                  <line
                    x1={gx}
                    y1={neat.top}
                    x2={gx}
                    y2={neat.bottom}
                    stroke="#E5E0D5"
                    strokeWidth="0.75"
                    strokeDasharray="2 2"
                  />
                  <line
                    x1={neat.left}
                    y1={gy}
                    x2={neat.right}
                    y2={gy}
                    stroke="#E5E0D5"
                    strokeWidth="0.75"
                    strokeDasharray="2 2"
                  />
                  <line
                    x1={gx}
                    y1={neat.top}
                    x2={gx}
                    y2={neat.top + 3.5}
                    stroke="#857E72"
                    strokeWidth="0.75"
                  />
                  <line
                    x1={gx}
                    y1={neat.bottom - 3.5}
                    x2={gx}
                    y2={neat.bottom}
                    stroke="#857E72"
                    strokeWidth="0.75"
                  />
                  <line
                    x1={neat.left}
                    y1={gy}
                    x2={neat.left + 3.5}
                    y2={gy}
                    stroke="#857E72"
                    strokeWidth="0.75"
                  />
                  <line
                    x1={neat.right - 3.5}
                    y1={gy}
                    x2={neat.right}
                    y2={gy}
                    stroke="#857E72"
                    strokeWidth="0.75"
                  />
                </g>
              );
            })}

            {/* Minimal North arrow (top-right inside neatline) */}
            {!isOffWorld && (
              <g transform="translate(309, 38)" aria-hidden="true">
                <polygon points="0,-10 3.5,2 0,0" fill="#171614" />
                <polygon
                  points="0,-10 -3.5,2 0,0"
                  fill="#FCFBF8"
                  stroke="#171614"
                  strokeWidth="0.7"
                />
                <text
                  x="0"
                  y="11"
                  textAnchor="middle"
                  fontSize="7"
                  fontWeight="700"
                  fill="#171614"
                  fontFamily={MONO_FONT}
                >
                  N
                </text>
              </g>
            )}

            {/* Polygons */}
            {plot.polygons.map((poly, pi) =>
              poly.map((ring, ri) => {
                const pts = ring
                  .map((c) => {
                    const p = mapPoint(c);
                    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                  })
                  .join(" ");
                const isHole = ri > 0;
                const ringFill = isHole
                  ? `url(#${hatchPatternId})`
                  : statusFill;
                const ringStroke = isHole ? "#991B2B" : statusStroke;
                const closed = isRingClosed6Dec(ring);
                const firstPt = ring.length > 0 ? mapPoint(ring[0]) : null;
                const lastPt =
                  ring.length > 1 ? mapPoint(ring[ring.length - 1]) : null;
                const chevrons = !isHole ? getEdgeChevrons(ring, mapPoint) : [];

                return (
                  <g key={`${pi}-${ri}`}>
                    {closed ? (
                      <polygon
                        points={pts}
                        fill={ringFill}
                        stroke={ringStroke}
                        strokeWidth={isHole ? 1.4 : 1.85}
                        strokeDasharray={isHole ? "3 2" : undefined}
                        strokeLinejoin="round"
                      />
                    ) : (
                      <>
                        <polygon points={pts} fill={ringFill} stroke="none" />
                        <polyline
                          points={pts}
                          fill="none"
                          stroke={ringStroke}
                          strokeWidth={isHole ? 1.4 : 1.85}
                          strokeDasharray={isHole ? "3 2" : undefined}
                          strokeLinejoin="round"
                        />
                        {firstPt && lastPt && (
                          <>
                            <line
                              x1={firstPt.x}
                              y1={firstPt.y}
                              x2={lastPt.x}
                              y2={lastPt.y}
                              stroke="#991B2B"
                              strokeWidth={1.85}
                              strokeDasharray="4 3"
                            />
                            <circle
                              cx={firstPt.x}
                              cy={firstPt.y}
                              r={3.5}
                              fill="#FCFBF8"
                              stroke="#991B2B"
                              strokeWidth={1.4}
                            />
                            <circle
                              cx={lastPt.x}
                              cy={lastPt.y}
                              r={3.5}
                              fill="#FCFBF8"
                              stroke="#991B2B"
                              strokeWidth={1.4}
                            />
                            <text
                              x={(firstPt.x + lastPt.x) / 2 + 5}
                              y={(firstPt.y + lastPt.y) / 2 - 4}
                              fontSize="7"
                              fontWeight="700"
                              fill="#991B2B"
                              fontFamily={MONO_FONT}
                            >
                              OPEN
                            </text>
                          </>
                        )}
                      </>
                    )}

                    {/* Winding-direction chevrons */}
                    {chevrons.map((ch, ci) => (
                      <polygon
                        key={`ch-${ci}`}
                        points="4,0 -2.5,-2.5 -1,0 -2.5,2.5"
                        fill={ringStroke}
                        transform={`translate(${ch.x.toFixed(1)}, ${ch.y.toFixed(1)}) rotate(${ch.angleDeg.toFixed(1)})`}
                      />
                    ))}

                    {/* Vertex markers (suppressed when >60 vertices) */}
                    {showVertices &&
                      ring.map((c, vi) => {
                        const p = mapPoint(c);
                        return (
                          <circle
                            key={`v-${vi}`}
                            cx={p.x}
                            cy={p.y}
                            r={isHole ? 1.6 : 2.2}
                            fill={ringStroke}
                          />
                        );
                      })}
                  </g>
                );
              }),
            )}

            {/* Points & precision uncertainty rings */}
            {plot.points.map((pt, idx) => {
              const p = mapPoint(pt);
              const ptMinD = Math.min(
                countDecimalDigits(pt.lonRaw),
                countDecimalDigits(pt.latRaw),
              );
              const showUncertainty =
                (hasLowPrecision || ptMinD < 6) && !isOffWorld;

              return (
                <g key={idx}>
                  {showUncertainty && (
                    <>
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={36}
                        fill="#991B2B"
                        fillOpacity="0.06"
                        stroke="#991B2B"
                        strokeWidth="1.25"
                        strokeDasharray="4 3"
                      />
                      <line
                        x1={p.x - 42}
                        y1={p.y}
                        x2={p.x + 42}
                        y2={p.y}
                        stroke="#991B2B"
                        strokeOpacity="0.35"
                        strokeWidth="0.75"
                      />
                      <line
                        x1={p.x}
                        y1={p.y - 42}
                        x2={p.x}
                        y2={p.y + 42}
                        stroke="#991B2B"
                        strokeOpacity="0.35"
                        strokeWidth="0.75"
                      />
                      <text
                        x={p.x}
                        y={p.y + 50}
                        textAnchor="middle"
                        fontSize="7.5"
                        fontWeight="700"
                        fill="#991B2B"
                        fontFamily={MONO_FONT}
                      >
                        {ptMinD}/6 dec · {formatUncertaintyHalfStep(ptMinD)} N-S
                      </text>
                    </>
                  )}
                  {!showUncertainty && hasPointOver4Ha && (
                    <>
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={28}
                        fill="#991B2B"
                        fillOpacity="0.05"
                        stroke="#991B2B"
                        strokeWidth="1.15"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={p.x}
                        y={p.y + 42}
                        textAnchor="middle"
                        fontSize="7.5"
                        fontWeight="700"
                        fill="#991B2B"
                        fontFamily={MONO_FONT}
                      >
                        &gt;4 ha · Polygon required
                      </text>
                    </>
                  )}
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={5.5}
                    fill={statusFill}
                    stroke={statusStroke}
                    strokeWidth={2}
                  />
                  <circle cx={p.x} cy={p.y} r={1.5} fill={statusStroke} />
                </g>
              );
            })}

            {/* Concentric KINK reticles for SELF_INTERSECTION */}
            {kinkPts.map((kp, idx) => {
              const p = mapPoint(kp);
              const tagX = p.x > 276 ? p.x - 34 : p.x + 10;
              return (
                <g key={`kink-${idx}`}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={8}
                    fill="#FCFBF8"
                    fillOpacity="0.85"
                    stroke="#991B2B"
                    strokeWidth="1"
                  />
                  <line x1={p.x - 12} y1={p.y} x2={p.x - 6} y2={p.y} stroke="#991B2B" strokeWidth="1" />
                  <line x1={p.x + 6} y1={p.y} x2={p.x + 12} y2={p.y} stroke="#991B2B" strokeWidth="1" />
                  <line x1={p.x} y1={p.y - 12} x2={p.x} y2={p.y - 6} stroke="#991B2B" strokeWidth="1" />
                  <line x1={p.x} y1={p.y + 6} x2={p.x} y2={p.y + 12} stroke="#991B2B" strokeWidth="1" />
                  <line
                    x1={p.x - 3.5}
                    y1={p.y - 3.5}
                    x2={p.x + 3.5}
                    y2={p.y + 3.5}
                    stroke="#991B2B"
                    strokeWidth="1.75"
                  />
                  <line
                    x1={p.x + 3.5}
                    y1={p.y - 3.5}
                    x2={p.x - 3.5}
                    y2={p.y + 3.5}
                    stroke="#991B2B"
                    strokeWidth="1.75"
                  />
                  <rect
                    x={tagX}
                    y={p.y - 12}
                    width="24"
                    height="10"
                    rx="1"
                    fill="#FCEBED"
                    stroke="#EAB8BF"
                    strokeWidth="0.6"
                  />
                  <text
                    x={tagX + 12}
                    y={p.y - 4.8}
                    textAnchor="middle"
                    fontSize="6.5"
                    fontWeight="700"
                    fill="#991B2B"
                    fontFamily={MONO_FONT}
                  >
                    KINK
                  </text>
                </g>
              );
            })}

            {/* Geodesic alternating metric scale bar (bottom-left inside neatline) */}
            {scaleBar && (
              <g transform={`translate(${neat.left + 8}, ${neat.bottom - 14})`}>
                <rect
                  x="-3"
                  y="-9"
                  width={scaleBar.widthPx + 6}
                  height="16"
                  fill="#FCFBF8"
                  fillOpacity="0.9"
                />
                <rect
                  x="0"
                  y="0"
                  width={scaleBar.widthPx / 2}
                  height="4"
                  fill="#171614"
                  stroke="#171614"
                  strokeWidth="0.7"
                />
                <rect
                  x={scaleBar.widthPx / 2}
                  y="0"
                  width={scaleBar.widthPx / 2}
                  height="4"
                  fill="#FCFBF8"
                  stroke="#171614"
                  strokeWidth="0.7"
                />
                <text
                  x="0"
                  y="-2.5"
                  fontSize="6.5"
                  fill="#171614"
                  fontFamily={MONO_FONT}
                >
                  0
                </text>
                <text
                  x={scaleBar.widthPx}
                  y="-2.5"
                  textAnchor="end"
                  fontSize="6.5"
                  fontWeight="600"
                  fill="#171614"
                  fontFamily={MONO_FONT}
                >
                  {scaleBar.label}
                </text>
              </g>
            )}
          </svg>

          {/* Compact area-delta & legend readout */}
          <div className="mt-2.5 space-y-1.5 border-t border-rule pt-2 font-mono text-[10px] text-ink-secondary">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 tabular-nums">
              <span>
                Declared:{" "}
                <strong className="text-ink">
                  {plot.areaNum !== null
                    ? `${plot.areaNum.toFixed(2)} ha`
                    : "omitted"}
                </strong>
              </span>
              {isPolygon ? (
                hasSelfIntersection ? (
                  <span className="font-semibold text-status-block">
                    calc N/A (self-intersecting)
                  </span>
                ) : afterResult.computedAreaHa !== null ? (
                  <span>
                    Geodesic:{" "}
                    <strong className="text-ink">
                      {afterResult.computedAreaHa.toFixed(2)} ha
                    </strong>
                    {areaDeltaPct !== null
                      ? ` (Δ ${areaDeltaPct >= 0 ? "+" : ""}${areaDeltaPct.toFixed(1)}%)`
                      : ""}
                  </span>
                ) : null
              ) : minPointDecimals !== null && minPointDecimals < 6 ? (
                <span className="font-semibold text-status-block">
                  Precision: {minPointDecimals}/6 dec (
                  {formatUncertaintyHalfStep(minPointDecimals)})
                </span>
              ) : (
                <span>Precision: ≥6 dec</span>
              )}
            </div>

            {(kinkPts.length > 0 || hasHole || hasUnclosed || isOffWorld) && (
              <div className="flex flex-wrap gap-1.5">
                {kinkPts.length > 0 && (
                  <span className="rounded-sm border border-status-block-border bg-status-block-bg px-1.5 py-0.5 text-status-block">
                    Reticle: {kinkPts.length} self-intersection
                    {kinkPts.length === 1 ? "" : "s"}
                  </span>
                )}
                {hasHole && (
                  <span className="rounded-sm border border-status-block-border bg-status-block-bg px-1.5 py-0.5 text-status-block">
                    Hatched: Interior hole (split in GIS)
                  </span>
                )}
                {hasUnclosed && (
                  <span className="rounded-sm border border-status-fix-border bg-status-fix-bg px-1.5 py-0.5 text-status-fix">
                    Dashed gap: Unclosed ring
                  </span>
                )}
                {isOffWorld && (
                  <span className="rounded-sm border border-status-block-border bg-status-block-bg px-1.5 py-0.5 text-status-block">
                    Off-world coords (verify swap)
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:col-span-7">
          <div className="min-w-0">
            <p className="mb-1.5 font-mono text-[11px] font-semibold text-ink-muted">
              Before (Raw Input Feature)
            </p>
            <pre className="max-h-64 overflow-x-auto overflow-y-auto rounded-sm border border-rule bg-paper p-3 font-mono text-[11px] leading-relaxed text-ink-secondary">
              {beforeJson}
            </pre>
          </div>
          <div className="min-w-0">
            <p
              className={`mb-1.5 font-mono text-[11px] font-semibold ${
                afterResult.status === "passing"
                  ? "text-status-pass"
                  : afterResult.status === "fixable"
                    ? "text-status-fix"
                    : "text-status-block"
              }`}
            >
              After (Current Output Feature)
            </p>
            <pre
              className={`max-h-64 overflow-x-auto overflow-y-auto rounded-sm border p-3 font-mono text-[11px] leading-relaxed text-ink ${
                afterResult.status === "passing"
                  ? "border-status-pass-border bg-status-pass-bg/30"
                  : afterResult.status === "fixable"
                    ? "border-status-fix-border bg-status-fix-bg/30"
                    : "border-status-block-border bg-status-block-bg/25"
              }`}
            >
              {afterJson}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
