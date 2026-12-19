"use client";

import { useEffect, useRef, useState } from "react";
import { Check, FileSpreadsheet } from "lucide-react";

const CHECKLIST_FILENAME = "cronvis-ppwr-annex-viii-art16-checklist.csv";
const STRICT_SIGNED_NUMERIC_RE = /^-\d+(?:\.\d+)?$/;

function escapeCsvCell(value: string): string {
  const safe =
    /^[=+\-@\t\r]/.test(value) && !STRICT_SIGNED_NUMERIC_RE.test(value)
      ? `'${value}`
      : value;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

const CHECKLIST_HEADERS = [
  "Item_No",
  "Section",
  "Checklist_Item",
  "Regulatory_Basis",
  "Target_Requirement_or_Guidance",
  "Supplier_or_Operator_Input",
  "Evidence_Reference",
  "Review_Status",
] as const;

const CHECKLIST_ROWS: readonly (readonly string[])[] = [
  [
    "01",
    "Role & Track",
    "Economic operator track (Art. 15 vs. Art. 16)",
    "Reg. (EU) 2025/40 Art. 3(1)(13), Art. 15, Art. 16, Art. 18",
    "Select Track A (Art. 15 Own-Brand Manufacturer: signs Annex VIII DoC) or Track B (Art. 16 OEM Supplier: supplies unsigned technical input pack only; EU brand buyer signs DoC).",
    "",
    "",
    "Pending",
  ],
  [
    "02",
    "Product & BOM",
    "SKU / Packaging ID, family, level & mass",
    "Reg. (EU) 2025/40 Annex VII & Annex VIII Point 1 & 4",
    "Record unique SKU/packaging code, packaging family, level (sales, grouped, transport, e-commerce), dimensions (mm), component materials, net empty mass (g), and batch traceability format.",
    "",
    "",
    "Pending",
  ],
  [
    "03",
    "Market & Language",
    "Primary EU Member State, DoC language & EPR AR",
    "Reg. (EU) 2025/40 Art. 39(2), Art. 17, Art. 44, Art. 45",
    "Confirm destination Member State(s) and required DoC language (e.g. DE VerpackDG, FR, NL, IT), national EPR registration ID, and written Art. 45(3) EPR Authorised Representative mandate if selling D2C cross-border.",
    "",
    "",
    "Pending",
  ],
  [
    "04",
    "Annex VIII Points 1–4",
    "Manufacturer, optional Art. 17 AR & sole responsibility",
    "Reg. (EU) 2025/40 Annex VIII Points 1–4",
    "State legal manufacturer name, postal address, and email; note optional Art. 17 Authorised Representative (if appointed); confirm sole-responsibility statement and packaging traceability.",
    "",
    "",
    "Pending",
  ],
  [
    "05",
    "Annex VIII Points 5–8",
    "Legislation, standards, Notified Body & signature block",
    "Reg. (EU) 2025/40 Annex VIII Points 5–8",
    "List Union harmonisation legislation (Reg. (EU) 2025/40 + FCM/Cosmetics if applicable), applied test standards, Notified Body = N/A (Internal Production Control Module A), and officer name/title/place/date (Track A only; keep blank for Track B OEM).",
    "",
    "",
    "Pending",
  ],
  [
    "06",
    "Restricted Substances",
    "Heavy metals combined limit (<=100 mg/kg)",
    "Reg. (EU) 2025/40 Art. 5(4); Dec. 2001/171/EC; Dec. 2009/292/EC",
    "Verify combined Pb + Cd + Hg + Cr(VI) <= 100 mg/kg per packaging component (e.g. CR 13695-1:2000 analytical report). Cite derogation only for qualifying recycled glass or closed-loop plastic crates/pallets.",
    "",
    "",
    "Pending",
  ],
  [
    "07",
    "Restricted Substances",
    "Food-contact PFAS caps (live since 12 Aug 2026)",
    "Reg. (EU) 2025/40 Art. 5(5); Commission Notice OJ C/2026/3084",
    "For food-contact packaging: <25 ppb per targeted PFAS, <250 ppb sum of targeted PFAS incl. precursor degradation, and <50 ppm (50 mg/kg) total PFAS incl. polymeric PFAS. Total Fluorine <50 mg/kg is a non-binding Step-1 screen (OJ C/2026/3084); hold proof distinguishing non-PFAS fluorine if TF >50 mg/kg.",
    "",
    "",
    "Pending",
  ],
  [
    "08",
    "Cosmetics & Paper FCM",
    "REACH Entry 79 PFHxA & cosmetic packaging boundary",
    "Reg. (EU) 2024/2462 (REACH Entry 79); Reg. (EC) 1223/2009",
    "Non-ingestible cosmetics packaging is outside PPWR Art. 5(5) food-contact PFAS caps; confirm REACH PFHxA restrictions for paper/cardboard food-contact materials and cosmetic contact materials.",
    "",
    "",
    "Pending",
  ],
  [
    "09",
    "Artwork & Labeling",
    "Voluntary EPR symbol transition (12 Feb 2027)",
    "Reg. (EU) 2025/40 Art. 12(9) & Art. 12(5)",
    "From 12 Feb 2027, standalone printed voluntary EPR-scheme symbols (e.g. Green Dot) end on new packaging placed on the EU market. Remove optional marks or move to an open digital carrier (QR) with a valid PRO license; retain mandatory national sorting marks (e.g. FR Triman / Info-tri).",
    "",
    "",
    "Pending",
  ],
  [
    "10",
    "EUDR Overlap Check",
    "Empty virgin wood / paperboard vs. 100% recycled",
    "Reg. (EU) 2023/1115 Annex I; TARIC Y133 / Y190",
    "Check whether packaging is shipped EMPTY to the EU as virgin wood (CN 4415) or virgin Ch. 48 paper/board (in EUDR scope; requires DDS + WGS 84 GeoJSON). 100% recycled waste fiber is exempt via TARIC Y133; filled packaging solely protecting another product is exempt (Y190).",
    "",
    "",
    "Pending",
  ],
  [
    "11",
    "Retention & Production",
    "Annex VII technical file retention & 10-day access",
    "Reg. (EU) 2025/40 Art. 15 & Art. 39(5)",
    "Retain Annex VII technical documentation and Annex VIII DoC internally (no central EU registry) for 5 years (single-use packaging) or 10 years (reusable packaging), ready to produce within 10 calendar days on authority request.",
    "",
    "",
    "Pending",
  ],
  [
    "12",
    "Marking & Scope Notice",
    "No CE marking & draft working-file disclaimer",
    "Reg. (EU) 2025/40 Recital 109",
    "No CE marking is affixed to packaging under Reg. (EU) 2025/40, and no qualified electronic signature is mandated. DRAFT INPUT PACK: NOT A COMPLIANCE VERDICT; legal verification and sign-off remain with the responsible operator.",
    "",
    "",
    "Informational",
  ],
];

function buildChecklistCsv(): string {
  const allRows = [Array.from(CHECKLIST_HEADERS), ...CHECKLIST_ROWS];
  const body = allRows
    .map((row) => row.map((cell) => escapeCsvCell(cell)).join(","))
    .join("\r\n");
  return `\uFEFF${body}\r\n`;
}

export function AnnexChecklistDownload() {
  const [downloaded, setDownloaded] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  function handleDownload() {
    const csv = buildChecklistCsv();
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = CHECKLIST_FILENAME;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    setDownloaded(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setDownloaded(false);
      timerRef.current = null;
    }, 2500);
  }

  return (
    <button
      type="button"
      onClick={handleDownload}
      className="no-print inline-flex cursor-pointer items-center gap-2 rounded-sm bg-ink px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-ink-hover motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-sheet"
    >
      {downloaded ? (
        <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <FileSpreadsheet className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>
        {downloaded
          ? "Downloaded"
          : "Download Blank Annex VIII & Art. 16 Checklist (.csv)"}
      </span>
    </button>
  );
}
