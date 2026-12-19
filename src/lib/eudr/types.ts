export interface RawCoord {
  lon: number;
  lat: number;
  lonRaw: string;
  latRaw: string;
  hadZ?: boolean;
}

export type GeometryKind =
  | "Point"
  | "MultiPoint"
  | "Polygon"
  | "MultiPolygon"
  | "LineString"
  | "MultiLineString"
  | "Unsupported";

export type InputFormatOverride = "auto" | "geojson" | "kml" | "csv";
export type TypeMode = "type2" | "type1";

export interface ParsedPlot {
  id: string;
  index: number;
  geometryType: GeometryKind;
  rawGeometryType: string;
  points: RawCoord[];
  polygons: RawCoord[][][];
  properties: Record<string, unknown>;
  producerName: string;
  producerCountry: string;
  rawCountry: string;
  productionPlace: string;
  hasExplicitProducerName: boolean;
  hasExplicitProductionPlace: boolean;
  areaRaw: unknown;
  areaNum: number | null;
  hadAreaString: boolean;
  hadInvalidArea: boolean;
  areaOmitted: boolean;
  ignoredKeys: string[];
  hadZ: boolean;
  hadCrsTopLevel?: boolean;
  wasWrapped?: boolean;
  hadBom?: boolean;
}

export type IssueSeverity = "blocked" | "error" | "warning";

export type IssueCode =
  | "LOW_PRECISION_GPS"
  | "OVER_6_DECIMALS"
  | "POINT_OVER_4HA"
  | "LIKELY_SWAPPED_LAT_LON"
  | "COORD_OUT_OF_RANGE"
  | "NULL_ISLAND"
  | "UNCLOSED_RING"
  | "CLOCKWISE_RING"
  | "INTERIOR_RING_WINDING"
  | "DUPLICATE_VERTEX_6DEC"
  | "DEGENERATE_RING"
  | "SELF_INTERSECTION"
  | "INTERIOR_HOLE"
  | "AREA_AS_STRING"
  | "INVALID_AREA"
  | "AREA_OMITTED_ON_POINT"
  | "AREA_MISMATCH"
  | "LOWERCASE_COUNTRY"
  | "INVALID_COUNTRY"
  | "MISSING_TYPE2_FIELDS"
  | "DUPLICATE_PRODUCTION_PLACE"
  | "OUTSIDE_COUNTRY_BBOX"
  | "HAS_3D_Z"
  | "IGNORED_PROPERTIES"
  | "UNSUPPORTED_GEOMETRY"
  | "EMPTY_GEOMETRY"
  | "DEPRECATED_CRS"
  | "WAS_WRAPPED"
  | "HAD_BOM";

export interface ValidationIssue {
  code: IssueCode;
  severity: IssueSeverity;
  message: string;
  fixable: boolean;
  requiresConfirmation?: boolean;
}

export interface PlotResult {
  plot: ParsedPlot;
  computedAreaHa: number | null;
  vertexCount: number;
  hasOver6Decimals: boolean;
  issues: ValidationIssue[];
  status: "passing" | "fixable" | "blocked";
  blockedReason?: string;
}

export interface FixOptions {
  stripIgnoredKeys: boolean;
  castAreaStrings: boolean;
  uppercaseCountry: boolean;
  closeRings: boolean;
  dedupe6Dec: boolean;
  fixWinding: boolean;
  confirmSwapLatLon: boolean;
}

export type SplitMode = "api18" | "ui25" | "demo3";

export interface ChildDdsFile {
  filename: string;
  content: string;
  featureCount: number;
  bytes: number;
  base64Bytes: number;
  producers: string[];
}

export interface BatchSummary {
  totalPlots: number;
  passingCount: number;
  fixableCount: number;
  blockedCount: number;
  totalVertices: number;
  over1MTip: boolean;
  rawBytes: number;
  postFixBytes: number;
  estimatedBase64Bytes: number;
  over18Mb: boolean;
  over25Mb: boolean;
  over1000PerLine: boolean;
  over10000PerDds: boolean;
  parseWarnings: string[];
}
