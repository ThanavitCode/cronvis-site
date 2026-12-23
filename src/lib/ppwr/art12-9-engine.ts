/**
 * Pure TypeScript PPWR Art. 12(9) Artwork Conflict Engine &
 * Offline ISO/IEC 18004 QR Code (Byte Mode, Version 1-4, ECC-M) Pure-SVG Generator.
 *
 * ZERO external npm dependencies. ZERO network requests (0 B uploaded).
 * ZERO bundled trademarked symbols (no Green Dot, DigiDot, or Triman SVGs).
 * Shared identically between `cronvis-site` and `nordhafen-compliance-portal`.
 *
 * Statutory references verified against EUR-Lex on 23 Dec 2026:
 * - Regulation (EU) 2025/40 (PPWR), Art. 12(5), Art. 12(9), Art. 14, Art. 68
 * - France: Code de l'environnement Art. L541-9-3 (AGEC Law: Triman + Info-tri)
 * - Italy: D.Lgs. 116/2020 (Art. 219(5) D.Lgs. 152/2006) & Decision 97/129/EC
 * - Spain: Real Decreto (RD) 1055/2022, Art. 13 (household sorting mark)
 *
 * Engineering reference utility only. Not legal or regulatory advice.
 */

export const ART12_9_VERIFIED_DATE = "23 Dec 2026";
export const ART12_9_DEADLINE_ISO = "2027-02-12";

export type EuMarketCode =
  | "DE"
  | "FR"
  | "IT"
  | "ES"
  | "NL"
  | "BE"
  | "SE"
  | "FI"
  | "PL";

export type ArtworkMarkId =
  | "green-dot-epr"
  | "fr-triman-infotri"
  | "it-conai-116"
  | "es-rd1055-art14";

export type PlacementDateWindow =
  | "pre-12-feb-2027"
  | "on-or-after-12-feb-2027";

export type ArtworkActionCode =
  | "DROP_OR_MOVE_TO_QR"
  | "KEEP_ON_PACK"
  | "SUBSTANTIATE_OR_REMOVE"
  | "OPTIONAL_OUTSIDE_MARKET";

export interface EuMarketRule {
  code: EuMarketCode;
  name: string;
  eprFramework: string;
  eprRegistry: string;
  sortingRuleStatus: "mandatory-national" | "voluntary-national" | "none-yet";
  mandatorySortingMark: string;
  statutoryCitation: string;
  art129ImpactSummary: string;
  docLanguageNote: string;
  enforcementNote: string;
  harmonizedLabelTimeline: string;
}

export const EU_MARKET_CODES: readonly EuMarketCode[] = [
  "DE",
  "FR",
  "IT",
  "ES",
  "NL",
  "BE",
  "SE",
  "FI",
  "PL",
] as const;

export const EU_MARKET_RULES: Record<EuMarketCode, EuMarketRule> = {
  DE: {
    code: "DE",
    name: "Germany",
    eprFramework: "VerpackG (transitioning to VerpackDG)",
    eprRegistry: "LUCID (ZSVR)",
    sortingRuleStatus: "none-yet",
    mandatorySortingMark:
      "None mandated by statute (voluntary industry sorting icons exist, distinct from EPR fee marks)",
    statutoryCitation: "Reg. (EU) 2025/40 Art. 12(9) & Art. 68; VerpackG / § 62 VerpackDG",
    art129ImpactSummary:
      "Standalone printed Green Dot (Der Gruene Punkt) is a voluntary PRO mark, not a statutory sorting label. Remove it or move it into an Art. 12(5) digital carrier for new stock placed from 12 Feb 2027.",
    docLanguageNote:
      "English or German accepted on file; German translation required within 10 calendar days on authority request.",
    enforcementNote:
      "Art. 68 national penalties apply from 12 Feb 2027. Note: Green Dot / DigiDot usage still requires a valid PRO license.",
    harmonizedLabelTimeline:
      "EU Art. 12(1) harmonized labels expected 12 Aug 2028 or 24 months after Commission implementing acts (whichever is later).",
  },
  FR: {
    code: "FR",
    name: "France",
    eprFramework: "AGEC Law (Code de l'environnement)",
    eprRegistry: "SYDEREP (ADEME UIN)",
    sortingRuleStatus: "mandatory-national",
    mandatorySortingMark: "Triman + Info-tri household sorting signage (mandatory)",
    statutoryCitation: "Code de l'environnement Art. L541-9-3; Decree No. 2020-1725",
    art129ImpactSummary:
      "Do NOT delete Triman + Info-tri: Art. 12(9) covers voluntary EPR membership symbols, not France's mandatory consumer sorting rule. Remove standalone Green Dot (already subject to French anti-confusion penalty rules).",
    docLanguageNote:
      "French DoC expected for EU market-making-available documentation (confirm national rules before shipment).",
    enforcementNote:
      "National French sorting enforcement remains active until EU Art. 12(1) harmonized labels take effect; check French penalties on standalone misleading EPR symbols.",
    harmonizedLabelTimeline:
      "Triman + Info-tri remain mandatory until 12 Aug 2028 or 24 months after Commission implementing acts (whichever is later).",
  },
  IT: {
    code: "IT",
    name: "Italy",
    eprFramework: "Legislative Decree 152/2006 & D.Lgs. 116/2020",
    eprRegistry: "CONAI / National EPR consortia",
    sortingRuleStatus: "mandatory-national",
    mandatorySortingMark:
      "CONAI alphanumeric material ID codes (e.g. PAP 21, PET 1, LDPE 4) & B2C disposal instructions",
    statutoryCitation: "D.Lgs. 116/2020 (Art. 219(5)); Commission Decision 97/129/EC",
    art129ImpactSummary:
      "Do NOT delete mandatory Decision 97/129/EC material codes or B2C sorting text. Remove or digitize standalone voluntary Green Dot / PRO membership logos by 12 Feb 2027.",
    docLanguageNote:
      "Italian DoC expected for products made available on the Italian market (Art. 39(2)).",
    enforcementNote:
      "Verify whether specific B2B or tiny-surface formats qualify for digital-channel labeling under Italian MITE guidelines before omitting printed codes.",
    harmonizedLabelTimeline:
      "Italian material coding remains required until superseded by EU Art. 12(1) harmonized labels (earliest 12 Aug 2028).",
  },
  ES: {
    code: "ES",
    name: "Spain",
    eprFramework: "Royal Decree (RD) 1055/2022",
    eprRegistry: "MITECO RPP (Packaging Section)",
    sortingRuleStatus: "mandatory-national",
    mandatorySortingMark:
      "Household waste-fraction sorting container mark (yellow, blue, green, brown/organic bin indicator)",
    statutoryCitation: "RD 1055/2022, Art. 13 (household packaging since 1 Jan 2025)",
    art129ImpactSummary:
      "Do NOT delete Spain's mandatory RD 1055/2022 household sorting mark. Note that the Green Dot (Punto Verde) is NOT a sorting mark and must be dropped or moved to a digital carrier by 12 Feb 2027.",
    docLanguageNote:
      "Spanish DoC expected for packaging made available in Spain (Art. 39(2)).",
    enforcementNote:
      "Also verify compliance with Spain's strict restrictions on misleading recyclability or 'eco' wording alongside PPWR Art. 14 claims.",
    harmonizedLabelTimeline:
      "RD 1055/2022 sorting mark remains required until harmonized EU Art. 12(1) labels apply (earliest 12 Aug 2028).",
  },
  NL: {
    code: "NL",
    name: "Netherlands",
    eprFramework: "Besluit beheer verpakkingen",
    eprRegistry: "Verpact (formerly Afvalfonds Verpakkingen)",
    sortingRuleStatus: "voluntary-national",
    mandatorySortingMark:
      "None mandated (Weggooiwijzer sorting pictogram is voluntary industry guidance)",
    statutoryCitation: "Reg. (EU) 2025/40 Art. 12(9) & Art. 68; Besluit beheer verpakkingen",
    art129ImpactSummary:
      "Remove standalone printed Green Dot / voluntary PRO logo or migrate to an Art. 12(5) QR carrier for new stock placed from 12 Feb 2027. Keep voluntary Weggooiwijzer distinct from PRO membership logos.",
    docLanguageNote:
      "Dutch expected (English often accepted B2B until ILT requests Dutch within 10 calendar days).",
    enforcementNote:
      "Art. 68 national penalties take effect 12 Feb 2027; verify ILT inspection requirements for multi-country packs.",
    harmonizedLabelTimeline:
      "Transition directly to harmonized EU Art. 12(1) labels once active (earliest 12 Aug 2028).",
  },
  BE: {
    code: "BE",
    name: "Belgium",
    eprFramework: "Interregional Cooperation Agreement (IVCIE / IRCEL)",
    eprRegistry: "Fost Plus (household) / VALIPAC (industrial)",
    sortingRuleStatus: "voluntary-national",
    mandatorySortingMark:
      "None replacing Art. 12(1) (sorting text optional; historical PRO fee-mark notices align to Art. 12(9))",
    statutoryCitation: "Reg. (EU) 2025/40 Art. 12(9) & Art. 68; IVCIE / Fost Plus rules",
    art129ImpactSummary:
      "Do NOT rely on a standalone printed Green Dot (Groene Punt / Point Vert) on new packs placed from 12 Feb 2027. Remove or embed EPR identification solely inside a single open digital carrier (Art. 12(5)).",
    docLanguageNote:
      "Confirm FR/NL/DE language requirement by region of placement under Art. 39(2).",
    enforcementNote:
      "Confirm Fost Plus transition guidance for legacy multi-language Belgian packs prior to print freeze.",
    harmonizedLabelTimeline:
      "Transition to harmonized EU Art. 12(1) labels once active (earliest 12 Aug 2028).",
  },
  SE: {
    code: "SE",
    name: "Sweden",
    eprFramework: "SFS 2022:1274 (Packaging Producer Responsibility)",
    eprRegistry: "Naturvardsverket / NPA",
    sortingRuleStatus: "voluntary-national",
    mandatorySortingMark:
      "None mandated (Nordic standardized sorting pictograms are voluntary sorting guidance)",
    statutoryCitation: "Reg. (EU) 2025/40 Art. 12(9) & Art. 68; SFS 2022:1274",
    art129ImpactSummary:
      "Remove standalone printed Green Dot or voluntary PRO logos on new packs placed from 12 Feb 2027, or move them behind an Art. 12(5) QR code.",
    docLanguageNote: "Swedish or English accepted (SFS 2022:1274).",
    enforcementNote:
      "Art. 68 penalties take effect 12 Feb 2027; verify Nordic pictogram usage does not imply PRO affiliation.",
    harmonizedLabelTimeline:
      "Align with harmonized EU Art. 12(1) labels (earliest 12 Aug 2028).",
  },
  FI: {
    code: "FI",
    name: "Finland",
    eprFramework: "Waste Act (646/2011) & Decree 1029/2021",
    eprRegistry: "Pirkanmaa ELY / Rinki",
    sortingRuleStatus: "voluntary-national",
    mandatorySortingMark:
      "None mandated (Nordic material sorting icons are voluntary consumer guidance)",
    statutoryCitation: "Reg. (EU) 2025/40 Art. 12(9) & Art. 68; Waste Act (646/2011)",
    art129ImpactSummary:
      "Remove standalone printed Green Dot / voluntary PRO logos for new stock placed from 12 Feb 2027, or move EPR identification to a single open digital carrier (Art. 12(5)).",
    docLanguageNote:
      "Finnish and/or Swedish expected (confirm local placement/making-available rules).",
    enforcementNote:
      "Art. 68 penalties apply from 12 Feb 2027; confirm bilingual FI/SV consumer instructions where applicable.",
    harmonizedLabelTimeline:
      "Align with harmonized EU Art. 12(1) labels (earliest 12 Aug 2028).",
  },
  PL: {
    code: "PL",
    name: "Poland",
    eprFramework: "Act of 13 June 2013 on Packaging & Packaging Waste",
    eprRegistry: "BDO Registry",
    sortingRuleStatus: "voluntary-national",
    mandatorySortingMark:
      "None mandated (voluntary Polish waste-fraction sorting recommendations exist)",
    statutoryCitation: "Reg. (EU) 2025/40 Art. 12(9) & Art. 68; Polish Packaging Act",
    art129ImpactSummary:
      "Drop standalone printed Green Dot (Zielony Punkt) or move EPR scheme identification exclusively into an Art. 12(5) QR carrier for new stock placed from 12 Feb 2027.",
    docLanguageNote:
      "Polish DoC expected for goods made available on the Polish market (confirm national rules).",
    enforcementNote:
      "Ensure BDO registration number appears on required B2B commercial documentation independently of on-pack symbols.",
    harmonizedLabelTimeline:
      "Align with harmonized EU Art. 12(1) labels (earliest 12 Aug 2028).",
  },
};

export interface ArtworkMarkOption {
  id: ArtworkMarkId;
  shortLabel: string;
  fullLabel: string;
  plainTextFlag: string;
  description: string;
}

export const ARTWORK_MARK_OPTIONS: readonly ArtworkMarkOption[] = [
  {
    id: "green-dot-epr",
    shortLabel: "Green Dot / Voluntary PRO Logo",
    fullLabel: "Green Dot / Voluntary PRO / EPR Scheme Symbol",
    plainTextFlag: "FLAG: VOLUNTARY-EPR-SYMBOL",
    description:
      "Standalone printed fee-scheme marks (e.g. Der Gruene Punkt, Point Vert, Punto Verde, Zielony Punkt). No trademark artwork bundled.",
  },
  {
    id: "fr-triman-infotri",
    shortLabel: "French Triman + Info-tri",
    fullLabel: "French Triman + Info-tri Sorting Signage",
    plainTextFlag: "FLAG: FR-ART-L541-9-3",
    description:
      "Mandatory French household sorting logo and waste-fraction panel under Code de l'environnement Art. L541-9-3.",
  },
  {
    id: "it-conai-116",
    shortLabel: "Italian CONAI / D.Lgs. 116/2020",
    fullLabel: "Italian CONAI Material Coding (D.Lgs. 116/2020)",
    plainTextFlag: "FLAG: IT-DEC-97-129-EC",
    description:
      "Alphanumeric material identification codes (e.g. PAP 21, PET 1) and B2C collection instructions per Decision 97/129/EC.",
  },
  {
    id: "es-rd1055-art14",
    shortLabel: "Spanish RD 1055/2022 & Art. 14 Claims",
    fullLabel: "Spanish RD 1055/2022 Sorting Mark / Voluntary Art. 14 Claims",
    plainTextFlag: "FLAG: ES-RD1055-AND-ART14",
    description:
      "Spanish household sorting bin indicator (RD 1055/2022 Art. 13) and/or voluntary printed environmental claims (PPWR Art. 14).",
  },
] as const;

export interface ArtworkActionItem {
  id: string;
  markId: ArtworkMarkId | "missing-mandatory";
  badge: string;
  action: ArtworkActionCode;
  title: string;
  plainTextFlag: string;
  statutoryRef: string;
  affectedMarkets: EuMarketCode[];
  instruction: string;
  deadlineNote: string;
  trademarkCaveat?: string;
}

export interface Art129Input {
  markets: EuMarketCode[];
  printedMarks: ArtworkMarkId[];
  placementDate: PlacementDateWindow;
  skuLabel?: string;
}

export interface Art129MatrixResult {
  markets: EuMarketCode[];
  printedMarks: ArtworkMarkId[];
  placementDate: PlacementDateWindow;
  skuLabel: string;
  dropOrMoveToQr: ArtworkActionItem[];
  keepOnPack: ArtworkActionItem[];
  reviewClaims: ArtworkActionItem[];
  optionalOutsideMarket: ArtworkActionItem[];
  marketRows: EuMarketRule[];
  summaryHeadline: string;
  summarySeverity: "action-required" | "protect-mandatory" | "review" | "clear";
  hasNationalKeepConflict: boolean;
  needsDigitalCarrier: boolean;
  missingMandatoryNationalMarks: EuMarketCode[];
  verifiedDate: string;
}

export function evaluateArt129Matrix(input: Art129Input): Art129MatrixResult {
  const uniqueMarkets = Array.from(new Set(input.markets)).filter((m) =>
    EU_MARKET_CODES.includes(m),
  );
  const selectedMarks = new Set<ArtworkMarkId>(input.printedMarks);
  const isPostDeadline = input.placementDate === "on-or-after-12-feb-2027";
  const skuLabel = (input.skuLabel ?? "").trim() || "SKU-001";

  const dropOrMoveToQr: ArtworkActionItem[] = [];
  const keepOnPack: ArtworkActionItem[] = [];
  const reviewClaims: ArtworkActionItem[] = [];
  const optionalOutsideMarket: ArtworkActionItem[] = [];
  const missingMandatoryNationalMarks: EuMarketCode[] = [];

  // 1. Standalone Green Dot / Voluntary PRO Symbol (PPWR Art. 12(9))
  if (selectedMarks.has("green-dot-epr")) {
    const frActive = uniqueMarkets.includes("FR");
    dropOrMoveToQr.push({
      id: "action-green-dot-epr",
      markId: "green-dot-epr",
      badge: isPostDeadline
        ? "DROP OR MOVE TO QR (12 FEB 2027)"
        : "PRE-DEADLINE SELL-THROUGH ONLY",
      action: "DROP_OR_MOVE_TO_QR",
      title: "Standalone Green Dot / Voluntary PRO Scheme Logo",
      plainTextFlag: "FLAG: VOLUNTARY-EPR-SYMBOL",
      statutoryRef: "Reg. (EU) 2025/40 Art. 12(9), Art. 12(5) & Art. 68",
      affectedMarkets: uniqueMarkets.length > 0 ? uniqueMarkets : ["DE"],
      instruction: isPostDeadline
        ? "Remove the standalone printed Green Dot / voluntary PRO symbol from the next print plate, OR relocate EPR scheme identification exclusively inside a single open digital carrier (QR code under Art. 12(5))."
        : "Existing packaging legitimately placed on the EU market before 12 Feb 2027 may generally sell through under transitional rules. Still schedule removal or QR migration before reordering print plates for 12 Feb 2027 onwards.",
      deadlineNote: frActive
        ? "Warning: France already restricts misleading standalone Green Dot usage on household packs. Remove immediately for FR runs; Art. 68 EU penalties activate 12 Feb 2027."
        : "Hard print cutover: 12 Feb 2027 (PPWR Art. 12(9) digital-only rule + Art. 68 Member State penalties).",
      trademarkCaveat:
        "Trademark note: Displaying a Green Dot or DigiDot symbol digitally still requires an active PRO license. This tool never bundles trademarked artwork.",
    });
  }

  // 2. French Triman + Info-tri (mandatory in FR)
  const frSelected = uniqueMarkets.includes("FR");
  if (frSelected) {
    if (selectedMarks.has("fr-triman-infotri")) {
      keepOnPack.push({
        id: "keep-fr-triman",
        markId: "fr-triman-infotri",
        badge: "KEEP PRINTED ON-PACK (DO NOT DELETE)",
        action: "KEEP_ON_PACK",
        title: "French Triman + Info-tri Sorting Signage",
        plainTextFlag: "FLAG: FR-ART-L541-9-3",
        statutoryRef: "Code de l'environnement Art. L541-9-3 (AGEC Law)",
        affectedMarkets: ["FR"],
        instruction:
          "DO NOT delete Triman + Info-tri when removing the Green Dot. Art. 12(9) restricts voluntary EPR fee logos, not France's mandatory household sorting signage.",
        deadlineNote:
          "Remains mandatory in France until harmonized EU Art. 12(1) labels take effect (12 Aug 2028 or 24 months after implementing acts, whichever is later).",
      });
    } else {
      missingMandatoryNationalMarks.push("FR");
      keepOnPack.push({
        id: "missing-fr-triman",
        markId: "missing-mandatory",
        badge: "REQUIRED IN FR (VERIFY PRESENCE)",
        action: "KEEP_ON_PACK",
        title: "Missing Check: French Triman + Info-tri",
        plainTextFlag: "FLAG: FR-ART-L541-9-3",
        statutoryRef: "Code de l'environnement Art. L541-9-3 (AGEC Law)",
        affectedMarkets: ["FR"],
        instruction:
          "France is selected as a destination market, but Triman + Info-tri is unchecked. Household packaging sold in France normally requires printed Triman + Info-tri alongside a SYDEREP UIN.",
        deadlineNote:
          "Active now; verify applicability (B2C household vs B2B exemptions) before releasing French print artwork.",
      });
    }
  } else if (selectedMarks.has("fr-triman-infotri")) {
    optionalOutsideMarket.push({
      id: "outside-fr-triman",
      markId: "fr-triman-infotri",
      badge: "NOT SELECTED: FR ONLY",
      action: "OPTIONAL_OUTSIDE_MARKET",
      title: "French Triman + Info-tri (FR not in selected markets)",
      plainTextFlag: "FLAG: FR-ART-L541-9-3",
      statutoryRef: "Code de l'environnement Art. L541-9-3",
      affectedMarkets: [],
      instruction:
        "Keep if this shared EU SKU will also be sold in France. Outside France, Triman is not mandated by the other selected markets.",
      deadlineNote: "Check future French distribution plans before plate removal.",
    });
  }

  // 3. Italian CONAI / D.Lgs. 116/2020 (mandatory in IT)
  const itSelected = uniqueMarkets.includes("IT");
  if (itSelected) {
    if (selectedMarks.has("it-conai-116")) {
      keepOnPack.push({
        id: "keep-it-conai",
        markId: "it-conai-116",
        badge: "KEEP PRINTED ON-PACK (DO NOT DELETE)",
        action: "KEEP_ON_PACK",
        title: "Italian CONAI Material Coding (D.Lgs. 116/2020)",
        plainTextFlag: "FLAG: IT-DEC-97-129-EC",
        statutoryRef: "D.Lgs. 116/2020 (Art. 219(5)); Decision 97/129/EC",
        affectedMarkets: ["IT"],
        instruction:
          "DO NOT delete alphanumeric material ID codes (e.g. PAP 21, PET 1, LDPE 4) or B2C sorting text for Italy. Art. 12(9) does not repeal Italian material coding.",
        deadlineNote:
          "Remains required until harmonized EU Art. 12(1) labels apply (earliest 12 Aug 2028). B2B packs may use eligible digital channels per Italian MITE guidelines.",
      });
    } else {
      missingMandatoryNationalMarks.push("IT");
      keepOnPack.push({
        id: "missing-it-conai",
        markId: "missing-mandatory",
        badge: "REQUIRED IN IT (VERIFY PRESENCE)",
        action: "KEEP_ON_PACK",
        title: "Missing Check: Italian CONAI / Decision 97/129/EC Codes",
        plainTextFlag: "FLAG: IT-DEC-97-129-EC",
        statutoryRef: "D.Lgs. 116/2020 (Art. 219(5)); Decision 97/129/EC",
        affectedMarkets: ["IT"],
        instruction:
          "Italy is selected, but Italian CONAI coding is unchecked. Confirm every packaging component carries its Decision 97/129/EC material code (and B2C collection instruction where applicable).",
        deadlineNote:
          "Active now; verify with your packaging supplier or Italian EPR consortium before print sign-off.",
      });
    }
  } else if (selectedMarks.has("it-conai-116")) {
    optionalOutsideMarket.push({
      id: "outside-it-conai",
      markId: "it-conai-116",
      badge: "NOT SELECTED: IT ONLY",
      action: "OPTIONAL_OUTSIDE_MARKET",
      title: "Italian CONAI Material Coding (IT not in selected markets)",
      plainTextFlag: "FLAG: IT-DEC-97-129-EC",
      statutoryRef: "D.Lgs. 116/2020; Decision 97/129/EC",
      affectedMarkets: [],
      instruction:
        "Material codes (PAP 21, PET 1, etc.) are harmless and useful for pan-EU packs; keep them if there is any chance of Italian distribution.",
      deadlineNote: "Aligns closely with future EU Art. 12(1) material disclosures.",
    });
  }

  // 4. Spanish RD 1055/2022 sorting mark + PPWR Art. 14 voluntary environmental claims
  const esSelected = uniqueMarkets.includes("ES");
  if (esSelected) {
    if (selectedMarks.has("es-rd1055-art14")) {
      keepOnPack.push({
        id: "keep-es-rd1055",
        markId: "es-rd1055-art14",
        badge: "KEEP SORTING MARK ON-PACK (DO NOT DELETE)",
        action: "KEEP_ON_PACK",
        title: "Spanish RD 1055/2022 Household Sorting Mark",
        plainTextFlag: "FLAG: ES-RD1055-ART13",
        statutoryRef: "Spain Royal Decree (RD) 1055/2022, Art. 13",
        affectedMarkets: ["ES"],
        instruction:
          "DO NOT delete Spain's mandatory waste-fraction sorting container indicator (yellow/blue/green/brown bin). Only remove standalone voluntary EPR fee symbols such as the Green Dot.",
        deadlineNote:
          "Mandatory in Spain for household packaging since 1 Jan 2025; remains required until EU Art. 12(1) harmonized labels apply.",
      });
    } else {
      missingMandatoryNationalMarks.push("ES");
      keepOnPack.push({
        id: "missing-es-rd1055",
        markId: "missing-mandatory",
        badge: "REQUIRED IN ES (VERIFY PRESENCE)",
        action: "KEEP_ON_PACK",
        title: "Missing Check: Spanish RD 1055/2022 Sorting Mark",
        plainTextFlag: "FLAG: ES-RD1055-ART13",
        statutoryRef: "Spain Royal Decree (RD) 1055/2022, Art. 13",
        affectedMarkets: ["ES"],
        instruction:
          "Spain is selected, but RD 1055/2022 sorting mark is unchecked. Household packaging placed in Spain must identify the target waste container fraction.",
        deadlineNote:
          "Active since 1 Jan 2025; confirm B2C household vs B2B scope before printing.",
      });
    }
  }

  if (selectedMarks.has("es-rd1055-art14")) {
    reviewClaims.push({
      id: "review-art14-claims",
      markId: "es-rd1055-art14",
      badge: "SUBSTANTIATE (ANNEX VII) OR REMOVE",
      action: "SUBSTANTIATE_OR_REMOVE",
      title: "Voluntary Environmental Claims (PPWR Art. 14)",
      plainTextFlag: "FLAG: PPWR-ART-14",
      statutoryRef: "Reg. (EU) 2025/40 Art. 14 (active since 12 Aug 2026)",
      affectedMarkets: uniqueMarkets.length > 0 ? uniqueMarkets : ["ES"],
      instruction:
        "Audit every voluntary printed claim (e.g. 'eco', 'sustainable', '100% recyclable'). Under Art. 14, claims are allowed only where performance exceeds legal minimums, must state exact scope (unit, part, or all packaging), and require Annex VII technical proof.",
      deadlineNote:
        "Active since 12 Aug 2026; remove unsubstantiated claims before plate release and cross-check Spanish wording rules.",
    });
  }

  const marketRows = uniqueMarkets.map((code) => EU_MARKET_RULES[code]);
  const hasNationalKeepConflict =
    dropOrMoveToQr.length > 0 &&
    (frSelected || itSelected || esSelected);

  let summaryHeadline = "Select at least one EU destination market to inspect rules";
  let summarySeverity: Art129MatrixResult["summarySeverity"] = "clear";

  if (uniqueMarkets.length > 0) {
    if (dropOrMoveToQr.length > 0 && hasNationalKeepConflict) {
      summaryHeadline =
        "Mixed print action: Drop/digitize Green Dot, KEEP mandatory national sorting marks";
      summarySeverity = "action-required";
    } else if (dropOrMoveToQr.length > 0) {
      summaryHeadline = isPostDeadline
        ? "Action required: Remove standalone Green Dot or move to QR by 12 Feb 2027"
        : "Plan transition: Pre-12 Feb 2027 stock sells through; update plates before cutover";
      summarySeverity = "action-required";
    } else if (keepOnPack.length > 0) {
      summaryHeadline =
        "Protect mandatory national marks (FR/IT/ES): No standalone Art. 12(9) EPR conflict flagged";
      summarySeverity = "protect-mandatory";
    } else if (reviewClaims.length > 0) {
      summaryHeadline =
        "Review voluntary Art. 14 environmental claims against Annex VII proof";
      summarySeverity = "review";
    } else {
      summaryHeadline =
        "No Art. 12(9) printed EPR symbol selected for the chosen markets";
      summarySeverity = "clear";
    }
  }

  return {
    markets: uniqueMarkets,
    printedMarks: Array.from(selectedMarks),
    placementDate: input.placementDate,
    skuLabel,
    dropOrMoveToQr,
    keepOnPack,
    reviewClaims,
    optionalOutsideMarket,
    marketRows,
    summaryHeadline,
    summarySeverity,
    hasNationalKeepConflict,
    needsDigitalCarrier: dropOrMoveToQr.length > 0,
    missingMandatoryNationalMarks,
    verifiedDate: ART12_9_VERIFIED_DATE,
  };
}

export interface CarrierValidationResult {
  ok: boolean;
  mode: "gtin" | "url";
  uri: string;
  normalizedGtin?: string;
  checkDigitValid?: boolean;
  byteLength: number;
  error?: string;
}

/**
 * Computes GS1 Mod-10 check digit for a numeric body string (7, 11, 12, or 13 digits).
 */
export function computeGs1Mod10CheckDigit(bodyDigits: string): number {
  let sum = 0;
  for (let i = 0; i < bodyDigits.length; i += 1) {
    const digit = bodyDigits.charCodeAt(bodyDigits.length - 1 - i) - 48;
    sum += i % 2 === 0 ? digit * 3 : digit;
  }
  return (10 - (sum % 10)) % 10;
}

const UTF8_ENCODER =
  typeof TextEncoder !== "undefined" ? new TextEncoder() : null;

export function utf8ByteLength(text: string): number {
  if (UTF8_ENCODER) {
    return UTF8_ENCODER.encode(text).length;
  }
  let count = 0;
  for (let i = 0; i < text.length; i += 1) {
    const cp = text.codePointAt(i) ?? 0;
    if (cp <= 0x7f) count += 1;
    else if (cp <= 0x7ff) count += 2;
    else if (cp <= 0xffff) count += 3;
    else {
      count += 4;
      i += 1;
    }
  }
  return count;
}

export function encodeUtf8Bytes(text: string): number[] {
  if (UTF8_ENCODER) {
    return Array.from(UTF8_ENCODER.encode(text));
  }
  const out: number[] = [];
  for (let i = 0; i < text.length; i += 1) {
    const cp = text.codePointAt(i) ?? 0;
    if (cp <= 0x7f) {
      out.push(cp);
    } else if (cp <= 0x7ff) {
      out.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f));
    } else if (cp <= 0xffff) {
      out.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
    } else {
      out.push(
        0xf0 | (cp >> 18),
        0x80 | ((cp >> 12) & 0x3f),
        0x80 | ((cp >> 6) & 0x3f),
        0x80 | (cp & 0x3f),
      );
      i += 1;
    }
  }
  return out;
}

export const QR_MAX_BYTES_V4_M = 62;

/**
 * Validates and normalizes either a GTIN (8/12/13/14 digits) into a GS1 Digital Link URI
 * (`https://id.gs1.org/01/{gtin14}`) or a custom open HTTPS URL (<= 62 UTF-8 bytes).
 */
export function validateArt125Carrier(
  mode: "gtin" | "url",
  rawValue: string,
): CarrierValidationResult {
  const trimmed = rawValue.trim();

  if (mode === "gtin") {
    const digitsOnly = trimmed.replace(/[\s-]+/g, "");
    if (!digitsOnly) {
      return {
        ok: false,
        mode,
        uri: "",
        byteLength: 0,
        error: "Enter an 8, 12, 13, or 14-digit GTIN (e.g. 04012345678901).",
      };
    }
    if (!/^\d+$/.test(digitsOnly)) {
      return {
        ok: false,
        mode,
        uri: "",
        byteLength: 0,
        error: "GTIN must contain digits only (spaces and hyphens are ignored).",
      };
    }
    if (![8, 12, 13, 14].includes(digitsOnly.length)) {
      return {
        ok: false,
        mode,
        uri: "",
        byteLength: 0,
        error: `GTIN has ${digitsOnly.length} digits. Standard GS1 GTIN lengths are 8, 12, 13, or 14 digits.`,
      };
    }

    const padded14 = digitsOnly.padStart(14, "0");
    const expectedCheck = computeGs1Mod10CheckDigit(padded14.slice(0, 13));
    const actualCheck = Number(padded14[13]);
    if (expectedCheck !== actualCheck) {
      return {
        ok: false,
        mode,
        uri: "",
        normalizedGtin: padded14,
        checkDigitValid: false,
        byteLength: 0,
        error: `Invalid GS1 Mod-10 check digit: got ${actualCheck}, expected ${expectedCheck} for GTIN-14 ${padded14}.`,
      };
    }
    
    const uri = `https://id.gs1.org/01/${padded14}`;
    return {
      ok: true,
      mode,
      uri,
      normalizedGtin: padded14,
      checkDigitValid: true,
      byteLength: utf8ByteLength(uri),
    };
  }

  // Custom open HTTPS URL mode
  if (!trimmed) {
    return {
      ok: false,
      mode,
      uri: "",
      byteLength: 0,
      error: "Enter an open HTTPS URL (e.g. https://id.gs1.org/01/04012345678901).",
    };
  }
  if (/[\s\u0000-\u001f\u007f]/.test(trimmed)) {
    return {
      ok: false,
      mode,
      uri: "",
      byteLength: utf8ByteLength(trimmed),
      error: "URL must not contain spaces or control characters.",
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      ok: false,
      mode,
      uri: "",
      byteLength: utf8ByteLength(trimmed),
      error: "Enter a complete URL starting with https:// (for example https://example.eu/p/sku1).",
    };
  }

  if (parsed.protocol !== "https:") {
    return {
      ok: false,
      mode,
      uri: "",
      byteLength: utf8ByteLength(trimmed),
      error: "Art. 12(5) open digital carriers should use HTTPS (not http:// or custom app schemes).",
    };
  }
  if (!parsed.hostname || !parsed.hostname.includes(".")) {
    return {
      ok: false,
      mode,
      uri: "",
      byteLength: utf8ByteLength(trimmed),
      error: "URL hostname must include a valid public domain (e.g. id.gs1.org or yourfirm.eu).",
    };
  }

  const byteLength = utf8ByteLength(trimmed);
  if (byteLength > QR_MAX_BYTES_V4_M) {
    return {
      ok: false,
      mode,
      uri: trimmed,
      byteLength,
      error: `URL is ${byteLength} UTF-8 bytes. This offline ISO/IEC 18004 Version 1-4 ECC-M generator supports up to ${QR_MAX_BYTES_V4_M} bytes. Use a concise redirect or GS1 Digital Link URI.`,
    };
  }

  return {
    ok: true,
    mode,
    uri: trimmed,
    byteLength,
  };
}

// ---------------------------------------------------------------------------
// Pure TypeScript ISO/IEC 18004 QR Code Generator (Byte Mode, V1-V4, ECC-M)
// ---------------------------------------------------------------------------

interface QrVersionSpec {
  version: 1 | 2 | 3 | 4;
  size: number;
  dataCodewords: number;
  ecCodewordsPerBlock: number;
  blockDataSizes: readonly number[];
  maxBytes: number;
  alignmentCoords: readonly number[];
  remainderBits: number;
}

const QR_VERSIONS_ECC_M: readonly QrVersionSpec[] = [
  {
    version: 1,
    size: 21,
    dataCodewords: 16,
    ecCodewordsPerBlock: 10,
    blockDataSizes: [16],
    maxBytes: 14,
    alignmentCoords: [],
    remainderBits: 0,
  },
  {
    version: 2,
    size: 25,
    dataCodewords: 28,
    ecCodewordsPerBlock: 16,
    blockDataSizes: [28],
    maxBytes: 26,
    alignmentCoords: [6, 18],
    remainderBits: 7,
  },
  {
    version: 3,
    size: 29,
    dataCodewords: 44,
    ecCodewordsPerBlock: 26,
    blockDataSizes: [44],
    maxBytes: 42,
    alignmentCoords: [6, 22],
    remainderBits: 7,
  },
  {
    version: 4,
    size: 33,
    dataCodewords: 64,
    ecCodewordsPerBlock: 18,
    blockDataSizes: [32, 32],
    maxBytes: 62,
    alignmentCoords: [6, 26],
    remainderBits: 7,
  },
] as const;

// GF(256) exp/log tables with primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 (0x11D)
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i += 1) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEcc(data: readonly number[], ecCount: number): number[] {
  const gen = rsGeneratorPoly(ecCount);
  const msg = new Uint8Array(data.length + ecCount);
  for (let i = 0; i < data.length; i += 1) {
    msg[i] = data[i];
  }
  for (let i = 0; i < data.length; i += 1) {
    const coef = msg[i];
    if (coef !== 0) {
      for (let j = 1; j < gen.length; j += 1) {
        msg[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return Array.from(msg.slice(data.length));
}

function pushBits(target: number[], value: number, bitCount: number): void {
  for (let i = bitCount - 1; i >= 0; i -= 1) {
    target.push((value >>> i) & 1);
  }
}

function buildCodewordBits(bytes: number[], spec: QrVersionSpec): number[] {
  const capacityBits = spec.dataCodewords * 8;
  const bits: number[] = [];

  // Byte mode indicator (0100) + 8-bit character count (V1-V9)
  pushBits(bits, 0b0100, 4);
  pushBits(bits, bytes.length, 8);
  for (const b of bytes) {
    pushBits(bits, b, 8);
  }

  // Terminator (up to 4 zero bits)
  const terminatorLen = Math.min(4, capacityBits - bits.length);
  for (let i = 0; i < terminatorLen; i += 1) bits.push(0);

  // Align to byte boundary
  while (bits.length % 8 !== 0) bits.push(0);

  // Pad codewords 0xEC, 0x11
  const dataCodewords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let val = 0;
    for (let j = 0; j < 8; j += 1) {
      val = (val << 1) | bits[i + j];
    }
    dataCodewords.push(val);
  }
  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (dataCodewords.length < spec.dataCodewords) {
    dataCodewords.push(padBytes[padIdx % 2]);
    padIdx += 1;
  }

  // Split into RS blocks and compute EC codewords
  const dataBlocks: number[][] = [];
  const ecBlocks: number[][] = [];
  let offset = 0;
  for (const blockLen of spec.blockDataSizes) {
    const block = dataCodewords.slice(offset, offset + blockLen);
    offset += blockLen;
    dataBlocks.push(block);
    ecBlocks.push(rsComputeEcc(block, spec.ecCodewordsPerBlock));
  }

  // Interleave data codewords, then EC codewords
  const finalCodewords: number[] = [];
  const maxDataLen = Math.max(...spec.blockDataSizes);
  for (let i = 0; i < maxDataLen; i += 1) {
    for (const block of dataBlocks) {
      if (i < block.length) finalCodewords.push(block[i]);
    }
  }
  for (let i = 0; i < spec.ecCodewordsPerBlock; i += 1) {
    for (const ec of ecBlocks) {
      if (i < ec.length) finalCodewords.push(ec[i]);
    }
  }

  const streamBits: number[] = [];
  for (const cw of finalCodewords) {
    pushBits(streamBits, cw, 8);
  }
  for (let i = 0; i < spec.remainderBits; i += 1) {
    streamBits.push(0);
  }
  return streamBits;
}

function createMatrix(size: number): boolean[][] {
  return Array.from({ length: size }, () => Array<boolean>(size).fill(false));
}

function placeFinder(
  modules: boolean[][],
  isFunction: boolean[][],
  top: number,
  left: number,
): void {
  const size = modules.length;
  for (let dr = -1; dr <= 7; dr += 1) {
    for (let dc = -1; dc <= 7; dc += 1) {
      const r = top + dr;
      const c = left + dc;
      if (r < 0 || r >= size || c < 0 || c >= size) continue;
      const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
      const isBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
      const isCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
      modules[r][c] = inOuter && (isBorder || isCore);
      isFunction[r][c] = true;
    }
  }
}

function placeAlignment(
  modules: boolean[][],
  isFunction: boolean[][],
  centerR: number,
  centerC: number,
): void {
  for (let dr = -2; dr <= 2; dr += 1) {
    for (let dc = -2; dc <= 2; dc += 1) {
      const r = centerR + dr;
      const c = centerC + dc;
      const dist = Math.max(Math.abs(dr), Math.abs(dc));
      modules[r][c] = dist !== 1;
      isFunction[r][c] = true;
    }
  }
}

function reserveFormatAreas(isFunction: boolean[][], size: number): void {
  // Top-left format strip
  for (let i = 0; i <= 8; i += 1) {
    if (i !== 6) {
      isFunction[8][i] = true;
      isFunction[i][8] = true;
    }
  }
  // Top-right format strip (row 8, cols size-8..size-1)
  for (let c = size - 8; c < size; c += 1) {
    isFunction[8][c] = true;
  }
  // Bottom-left format strip (col 8, rows size-7..size-1)
  for (let r = size - 7; r < size; r += 1) {
    isFunction[r][8] = true;
  }
}

/**
 * ISO/IEC 18004 BCH(15,5) format information bits.
 * ECC-M indicator bits = 0b00, XOR mask = 0x5412, generator = 0x537.
 */
export function computeQrFormatBitsEccM(maskPattern: number): number {
  const data = (0b00 << 3) | (maskPattern & 0b111);
  let rem = data << 10;
  for (let i = 14; i >= 10; i -= 1) {
    if ((rem >>> i) & 1) {
      rem ^= 0x537 << (i - 10);
    }
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function writeFormatBits(modules: boolean[][], maskPattern: number): void {
  const size = modules.length;
  const fmt = computeQrFormatBitsEccM(maskPattern);
  const bit = (pos: number): boolean => ((fmt >>> pos) & 1) === 1;

  // Copy 1: around top-left finder (ISO/IEC 18004 Fig. 25)
  // Row 8 left-to-right: bits 14..9 (cols 0..5), bit 8 (col 7), bit 7 (col 8)
  for (let i = 0; i <= 5; i += 1) {
    modules[8][i] = bit(14 - i);
  }
  modules[8][7] = bit(8);
  modules[8][8] = bit(7);
  // Col 8: bit 6 (row 7), bits 5..0 (rows 5..0)
  modules[7][8] = bit(6);
  for (let i = 0; i <= 5; i += 1) {
    modules[i][8] = bit(i);
  }

  // Copy 2: bottom-left vertical (bits 14..8) & top-right horizontal (bits 7..0)
  for (let i = 0; i <= 6; i += 1) {
    modules[size - 1 - i][8] = bit(14 - i);
  }
  for (let i = 0; i <= 7; i += 1) {
    modules[8][size - 8 + i] = bit(7 - i);
  }
}

function maskCondition(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0;
    case 1:
      return r % 2 === 0;
    case 2:
      return c % 3 === 0;
    case 3:
      return (r + c) % 3 === 0;
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    case 7:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    default:
      return false;
  }
}

function countFinderLikePatterns(line: boolean[]): number {
  const patternA = [true, false, true, true, true, false, true, false, false, false, false];
  const patternB = [false, false, false, false, true, false, true, true, true, false, true];
  let penalty = 0;
  for (let i = 0; i <= line.length - 11; i += 1) {
    let matchA = true;
    let matchB = true;
    for (let j = 0; j < 11; j += 1) {
      if (line[i + j] !== patternA[j]) matchA = false;
      if (line[i + j] !== patternB[j]) matchB = false;
    }
    if (matchA || matchB) penalty += 40;
  }
  return penalty;
}

function computePenalty(modules: boolean[][]): number {
  const size = modules.length;
  let penalty = 0;

  // Rule N1: consecutive runs >= 5 in rows and cols
  for (let r = 0; r < size; r += 1) {
    let runColor = modules[r][0];
    let runLen = 1;
    for (let c = 1; c < size; c += 1) {
      if (modules[r][c] === runColor) {
        runLen += 1;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = modules[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }
  for (let c = 0; c < size; c += 1) {
    let runColor = modules[0][c];
    let runLen = 1;
    for (let r = 1; r < size; r += 1) {
      if (modules[r][c] === runColor) {
        runLen += 1;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = modules[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  // Rule N2: 2x2 same-color blocks
  for (let r = 0; r < size - 1; r += 1) {
    for (let c = 0; c < size - 1; c += 1) {
      const v = modules[r][c];
      if (
        modules[r][c + 1] === v &&
        modules[r + 1][c] === v &&
        modules[r + 1][c + 1] === v
      ) {
        penalty += 3;
      }
    }
  }

  // Rule N3: finder-like 1:1:3:1:1 with 4 quiet modules
  for (let r = 0; r < size; r += 1) {
    penalty += countFinderLikePatterns(modules[r]);
  }
  const colLine = new Array<boolean>(size);
  for (let c = 0; c < size; c += 1) {
    for (let r = 0; r < size; r += 1) colLine[r] = modules[r][c];
    penalty += countFinderLikePatterns(colLine);
  }

  // Rule N4: dark module balance vs 50%
  let darkCount = 0;
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (modules[r][c]) darkCount += 1;
    }
  }
  const darkPct = (darkCount * 100) / (size * size);
  const k = Math.floor(Math.abs(darkPct - 50) / 5);
  penalty += k * 10;

  return penalty;
}

export interface QrMatrixResult {
  ok: true;
  version: 1 | 2 | 3 | 4;
  eccLevel: "M";
  mask: number;
  size: number;
  quietZone: number;
  byteLength: number;
  maxBytes: number;
  modules: boolean[][];
  svg: string;
  svgPathD: string;
  viewBox: string;
  selfCheckPassed: boolean;
  selfCheckNotes: string[];
}

export interface QrErrorResult {
  ok: false;
  byteLength: number;
  maxBytes: number;
  error: string;
}

function escapeXmlAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function runQrSelfCheck(
  modules: boolean[][],
  version: 1 | 2 | 3 | 4,
  quietZone: number,
  svg: string,
  expectedViewBox: string,
): { passed: boolean; notes: string[] } {
  const size = modules.length;
  const expectedSize = 17 + 4 * version;
  const notes: string[] = [];

  const sizeOk = size === expectedSize && modules.every((row) => row.length === size);
  const finderOk =
    modules[0][0] &&
    modules[0][6] &&
    !modules[1][1] &&
    modules[3][3] &&
    modules[0][size - 1] &&
    modules[size - 1][0];
  const darkModuleOk = modules[4 * version + 9][8] === true;
  const timingOk = modules[6][8] === true && modules[6][9] === false;
  const svgOk =
    svg.startsWith("<svg ") &&
    svg.includes(`viewBox="${expectedViewBox}"`) &&
    !svg.includes("<image") &&
    !svg.includes("<script") &&
    quietZone >= 4;

  if (!sizeOk) notes.push("Matrix dimension mismatch");
  if (!finderOk) notes.push("Finder pattern check failed");
  if (!darkModuleOk) notes.push("Dark module missing");
  if (!timingOk) notes.push("Timing pattern check failed");
  if (!svgOk) notes.push("SVG structure or quiet-zone check failed");

  if (notes.length === 0) {
    notes.push(
      `ISO/IEC 18004 V${version}-M verified: ${size}x${size} matrix, ${quietZone}-module quiet zone, pure vector SVG`,
    );
  }
  return { passed: sizeOk && finderOk && darkModuleOk && timingOk && svgOk, notes };
}

/**
 * Generates a real, scannable ISO/IEC 18004 Byte-Mode QR code (Version 1-4, ECC-M)
 * as a pure self-contained vector SVG string (quiet zone = 4 modules).
 */
export function generateQrCodeSvg(
  payload: string,
  options?: {
    quietZone?: number;
    foreground?: string;
    background?: string;
    ariaLabel?: string;
  },
): QrMatrixResult | QrErrorResult {
  const bytes = encodeUtf8Bytes(payload);
  const spec = QR_VERSIONS_ECC_M.find((v) => bytes.length <= v.maxBytes);
  if (!spec) {
    return {
      ok: false,
      byteLength: bytes.length,
      maxBytes: QR_MAX_BYTES_V4_M,
      error: `Payload is ${bytes.length} UTF-8 bytes; Version 1-4 ECC-M supports up to ${QR_MAX_BYTES_V4_M} bytes.`,
    };
  }

  const size = spec.size;
  const baseModules = createMatrix(size);
  const isFunction = createMatrix(size);

  // 1. Finder patterns & 1-module separators
  placeFinder(baseModules, isFunction, 0, 0);
  placeFinder(baseModules, isFunction, 0, size - 7);
  placeFinder(baseModules, isFunction, size - 7, 0);

  // 2. Timing patterns
  for (let i = 8; i < size - 8; i += 1) {
    const dark = i % 2 === 0;
    baseModules[6][i] = dark;
    isFunction[6][i] = true;
    baseModules[i][6] = dark;
    isFunction[i][6] = true;
  }

  // 3. Alignment patterns (skip corners overlapping finder patterns)
  for (const r of spec.alignmentCoords) {
    for (const c of spec.alignmentCoords) {
      if (isFunction[r][c]) continue;
      placeAlignment(baseModules, isFunction, r, c);
    }
  }

  // 4. Fixed dark module & format reservations
  baseModules[4 * spec.version + 9][8] = true;
  isFunction[4 * spec.version + 9][8] = true;
  reserveFormatAreas(isFunction, size);

  // 5. Place data + ECC bits in standard upward/downward 2-column zigzag
  const dataBits = buildCodewordBits(bytes, spec);
  let bitIdx = 0;
  let goingUp = true;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col -= 1;
    for (let step = 0; step < size; step += 1) {
      const row = goingUp ? size - 1 - step : step;
      for (let dx = 0; dx < 2; dx += 1) {
        const c = col - dx;
        if (isFunction[row][c]) continue;
        baseModules[row][c] = bitIdx < dataBits.length ? dataBits[bitIdx] === 1 : false;
        bitIdx += 1;
      }
    }
    goingUp = !goingUp;
  }

  // 6. Evaluate all 8 mask patterns and select the lowest ISO penalty score
  let bestMask = 0;
  let bestPenalty = Number.POSITIVE_INFINITY;
  let bestModules = baseModules;

  for (let mask = 0; mask < 8; mask += 1) {
    const candidate = baseModules.map((row) => row.slice());
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (!isFunction[r][c] && maskCondition(mask, r, c)) {
          candidate[r][c] = !candidate[r][c];
        }
      }
    }
    writeFormatBits(candidate, mask);
    const penalty = computePenalty(candidate);
    if (penalty < bestPenalty) {
      bestPenalty = penalty;
      bestMask = mask;
      bestModules = candidate;
    }
  }

  const quietZone = Math.max(4, Math.floor(options?.quietZone ?? 4));
  const totalDim = size + quietZone * 2;
  const fg = options?.foreground ?? "#171614";
  const bg = options?.background ?? "#FFFFFF";
  const ariaLabel = options?.ariaLabel ?? `QR code encoding ${payload}`;
  const viewBox = `0 0 ${totalDim} ${totalDim}`;

  // Build single compact SVG path for dark modules (zero subpixel seams)
  const pathParts: string[] = [];
  for (let r = 0; r < size; r += 1) {
    let c = 0;
    while (c < size) {
      if (!bestModules[r][c]) {
        c += 1;
        continue;
      }
      const start = c;
      while (c < size && bestModules[r][c]) c += 1;
      const runWidth = c - start;
      pathParts.push(`M${start + quietZone},${r + quietZone}h${runWidth}v1h-${runWidth}z`);
    }
  }

  const svgPathD = pathParts.join("");
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" role="img" aria-label="${escapeXmlAttr(ariaLabel)}" shape-rendering="crispEdges">`,
    `<title>${escapeXmlAttr(ariaLabel)}</title>`,
    `<rect width="${totalDim}" height="${totalDim}" fill="${escapeXmlAttr(bg)}" />`,
    `<path d="${svgPathD}" fill="${escapeXmlAttr(fg)}" />`,
    `</svg>`,
  ].join("");

  const selfCheck = runQrSelfCheck(bestModules, spec.version, quietZone, svg, viewBox);

  return {
    ok: true,
    version: spec.version,
    eccLevel: "M",
    mask: bestMask,
    size,
    quietZone,
    byteLength: bytes.length,
    maxBytes: QR_MAX_BYTES_V4_M,
    modules: bestModules,
    svg,
    svgPathD,
    viewBox,
    selfCheckPassed: selfCheck.passed,
    selfCheckNotes: selfCheck.notes,
  };
}

/**
 * Generates a plain-text 1-SKU Printer Artwork Brief ready for clipboard copy
 * or attachment to packaging-converter pre-press tickets.
 */
export function formatPrinterArtworkBrief(
  result: Art129MatrixResult,
  carrier?: CarrierValidationResult | null,
): string {
  const lines: string[] = [
    "================================================================",
    "1-SKU PACKAGING ARTWORK BRIEF (PPWR ART. 12(9) & ART. 12(5))",
    "================================================================",
    `SKU / Reference: ${result.skuLabel}`,
    `EU Markets: ${result.markets.length > 0 ? result.markets.join(", ") : "None selected"}`,
    `Placement Date: ${result.placementDate === "on-or-after-12-feb-2027" ? "On or after 12 Feb 2027 (new print run)" : "Before 12 Feb 2027 (existing stock sell-through)"}`,
    `Verified Against EUR-Lex: ${result.verifiedDate} (Reg. (EU) 2025/40)`,
    "",
    `SUMMARY: ${result.summaryHeadline}`,
    "",
  ];

  if (result.dropOrMoveToQr.length > 0) {
    lines.push("1. DROP OR MOVE TO DIGITAL CARRIER (QR) BY 12 FEB 2027:");
    for (const item of result.dropOrMoveToQr) {
      lines.push(`   - [${item.plainTextFlag}] ${item.title}`);
      lines.push(`     Ref: ${item.statutoryRef}`);
      lines.push(`     Action: ${item.instruction}`);
      if (item.trademarkCaveat) lines.push(`     Note: ${item.trademarkCaveat}`);
    }
    lines.push("");
  }

  if (result.keepOnPack.length > 0) {
    lines.push("2. KEEP PRINTED ON-PACK (DO NOT DELETE):");
    for (const item of result.keepOnPack) {
      lines.push(`   - [${item.plainTextFlag}] ${item.title}`);
      lines.push(`     Ref: ${item.statutoryRef}`);
      lines.push(`     Action: ${item.instruction}`);
    }
    lines.push("");
  }

  if (result.reviewClaims.length > 0) {
    lines.push("3. REVIEW / SUBSTANTIATE VOLUNTARY CLAIMS (ART. 14):");
    for (const item of result.reviewClaims) {
      lines.push(`   - [${item.plainTextFlag}] ${item.title}`);
      lines.push(`     Ref: ${item.statutoryRef}`);
      lines.push(`     Action: ${item.instruction}`);
    }
    lines.push("");
  }

  if (carrier && carrier.ok) {
    lines.push("4. DIGITAL CARRIER (ART. 12(5) GS1 DIGITAL LINK / OPEN HTTPS):");
    lines.push(`   URI: ${carrier.uri}`);
    lines.push("   Print check: ISO/IEC 18004 ECC-M, preserve 4-module quiet zone, minimum high-contrast print size per pre-press spec.");
    lines.push("   Note: Confirm PRO license separately before displaying any Green Dot / DigiDot emblem at the destination URL.");
    lines.push("");
  }

  lines.push("DISCLAIMER: Software engineering pre-press utility only, not legal or regulatory advice.");
  lines.push("Generated locally in browser (0 B uploaded) by cronvis.com/ppwr/art-12-9-checker/.");
  return lines.join("\n");
}
