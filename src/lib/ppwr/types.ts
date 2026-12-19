export type PpwrRole =
  | "own-brand"
  | "generic-stock-direct"
  | "oem-private-label"
  | "custom-converter";

export type PackagingLevel = "sales" | "grouped" | "transport" | "e-commerce";

export type ProductContactCategory = "food-contact" | "cosmetics" | "general";

export type DestinationMs =
  | "DE"
  | "SE"
  | "FI"
  | "FR"
  | "NL"
  | "IT"
  | "ES"
  | "PL"
  | "OTHER";

export type PackagingMaterial =
  | "mono-pe-pp"
  | "pet"
  | "multilayer-plastic"
  | "glass"
  | "metal-alu"
  | "virgin-paper-48"
  | "wood-4415"
  | "recycled-paper-100";

export type PfasMethod =
  | "none"
  | "tf-cic-under-50"
  | "tf-over-50"
  | "pyrolysis-gcms-step2"
  | "targeted-lcms-en17681"
  | "dtop-and-tf"
  | "supplier-non-use";

export interface BomComponent {
  id: string;
  name: string;
  material: PackagingMaterial;
  massGrams: number;
  inkOrAdhesive: string;
}

export interface PpwrFormState {
  skuId: string;
  docNumber: string;
  annexViiRef: string;
  packagingFamily: string;
  packagingLevel: PackagingLevel;
  role: PpwrRole;
  shippedEmptyToEu: boolean;
  reusable: boolean;
  d2cDistanceSeller: boolean;
  contactCategory: ProductContactCategory;
  destinationMs: DestinationMs;
  eprRegId: string;
  art45ArContact: string;
  manufacturerName: string;
  manufacturerAddress: string;
  manufacturerEmail: string;
  art17ArNote: string;
  supplierName: string;
  supplierAddress: string;
  supplierEmail: string;
  importerName: string;
  importerAddress: string;
  importerEmail: string;
  dimensionsMm: string;
  batchTraceFormat: string;
  components: BomComponent[];
  heavyMetalsReportRef: string;
  heavyMetalsSumMgKg: string;
  heavyMetalsDerogation: "none" | "glass-2001-171" | "crates-2009-292";
  pfasMethod: PfasMethod;
  totalFluorineMgKg: string;
  pfasReportRef: string;
  pcrPercent: string;
  pcrCertRef: string;
  art14Claim: string;
  art14Scope: "none" | "unit" | "part" | "all";
  hasPrintedGreenDot: boolean;
  selectedLegislation: string[];
  selectedStandards: string[];
  issuePlace: string;
  issueDate: string;
  signerName: string;
  signerTitle: string;
}

export const PPWR_LEGISLATION_OPTIONS = [
  "Regulation (EU) 2025/40 (PPWR)",
  "Regulation (EC) No 1935/2004 (Food-contact materials framework)",
  "Regulation (EU) No 10/2011 as amended by Reg (EU) 2025/351 (Plastic FCM)",
  "Regulation (EC) No 1223/2009 (Cosmetic products framework)",
  "Reg (EU) 2024/2462 (REACH PFHxA: cosmetic formulas & paper FCM)",
] as const;

export const PPWR_STANDARDS_OPTIONS = [
  "EN 17681-1:2025 / -2 (adapted textile PFAS LC-MS/GC-MS)",
  "EN 14582 / ASTM D7359 (Total Fluorine C-IC screening)",
  "CR 13695-1:2000 (Heavy metals analytical report)",
  "EN 13427:2004 (interim legacy reference: no automatic presumption)",
  "EN 13428:2004 (interim legacy reference: source reduction)",
  "EN 13430:2004 (interim legacy reference: material recycling)",
] as const;
