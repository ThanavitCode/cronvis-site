/**
 * Structured data for Wave 1 BOFU SEO routes:
 * - 11 EU EUDR TARIC document codes (/eudr/taric/[code]/)
 * - 10 TRACES NT GeoJSON supplier-side error guides (/eudr/errors/[slug]/)
 * - 6 competitor comparisons (/compare/[slug]/)
 *
 * Notice: No proprietary parser, auto-fixer, or splitter algorithms are exposed here.
 */

export const BOFU_DATE_PUBLISHED = "2026-12-22";
export const BOFU_DATE_MODIFIED = "2026-12-22";

export interface EurLexLink {
  label: string;
  url: string;
}

export interface TaricCodeEntry {
  code: string;
  displayCode: string;
  series: "C" | "Y";
  direction: "Import / Export" | "Export only";
  requiresRef: boolean;
  referenceFormat: string;
  shortLabel: string;
  title: string;
  metaDescription: string;
  officialSummary: string;
  legalBasis: string;
  statusTag: string;
  whenToUse: string[];
  whenNotToUse: string[];
  commonMistakes: string[];
  evidenceToRetain: string[];
  customsNote: string;
  relatedCodes: string[];
  eurLexLinks: EurLexLink[];
}

export const TARIC_CODES_DATA: readonly TaricCodeEntry[] = [
  {
    code: "c716",
    displayCode: "C716",
    series: "C",
    direction: "Import / Export",
    requiresRef: true,
    referenceFormat: "TRACES NT DDS reference number (accompanied by verification token where required by the customs system).",
    shortLabel: "Standard Due Diligence Statement (DDS)",
    title: "TARIC Code C716: EUDR Due Diligence Statement Guide",
    metaDescription:
      "Official meaning, legal basis, reference-number rules, and customs checklist for EUDR TARIC document code C716 (standard Due Diligence Statement).",
    officialSummary:
      "Due diligence statement (DDS) presented for import or export in accordance with Article 3 of Regulation (EU) 2023/1115 on deforestation and forest degradation. Requires the reference number issued by the EU TRACES NT EUDR Information System.",
    legalBasis: "Regulation (EU) 2023/1115, Articles 3 and 4(2); Implementing Regulation (EU) 2026/1565",
    statusTag: "Standard filing",
    whenToUse: [
      "You are placing covered Annex I commodities or derived products on the EU market for the first time (release for free circulation) as an operator.",
      "You are exporting covered Annex I products from the EU as a primary operator obliged to submit a new DDS.",
      "You hold a valid, submitted TRACES NT DDS reference number covering the declared CN/HS code, net mass or supplementary unit, and originating plot geolocation.",
      "Multiple shipments over up to one year rely on the same multi-shipment DDS reference, provided total shipped quantities remain inside the declared volume.",
    ],
    whenNotToUse: [
      "The consignment qualifies as exempt pre-29 June 2023 stock (check Y132), 100% end-of-lifecycle recycled/waste material (check Y133), or filled protective packaging (check Y190).",
      "You are an eligible micro or small primary operator filing a one-time simplified declaration under Article 4a (check C717).",
      "You are an SME or non-SME downstream operator re-exporting goods already covered by upstream references (check Y188 or Y196 on export declarations).",
      "The CN code is an 'ex' heading in Annex I and your specific item is outside EUDR scope (check Y129).",
    ],
    commonMistakes: [
      "Entering a draft or unsubmitted TRACES NT internal ID instead of the final assigned DDS reference number.",
      "Declaring net mass in the customs declaration that exceeds the remaining balance linked to the DDS reference.",
      "Attaching a DDS whose plot geolocation failed WGS 84 validation or mixes risk tiers unintentionally.",
      "Using C716 with a private sustainability certificate ID (such as FSC or PEFC) instead of a TRACES NT reference.",
    ],
    evidenceToRetain: [
      "Submitted TRACES NT DDS confirmation, reference number, and verification number (retained for 5 years under Article 12).",
      "Plot-level WGS 84 geolocation dataset (Point <=4 ha or cattle; Polygon >4 ha) matching the consignment.",
      "Article 10 risk assessment and any Article 11 mitigation records, plus proof of legality under Article 2(40).",
      "Commercial invoice, bill of lading, and customs entry linking the shipment quantity to the DDS.",
    ],
    customsNote:
      "DG TAXUD maintains the Union TARIC measure text, and national customs authorities (for example BLE/Zoll in Germany, Tulli in Finland, Douane in France, or Douane/NVWA in the Netherlands) confirm final code formatting and Data Element 12 03 / Box 44 placement.",
    relatedCodes: ["c717", "y129", "y188", "y196"],
    eurLexLinks: [
      { label: "Regulation (EU) 2023/1115 (EUDR)", url: "https://eur-lex.europa.eu/eli/reg/2023/1115/oj" },
      { label: "Implementing Reg. (EU) 2026/1565 (TRACES NT)", url: "https://eur-lex.europa.eu/eli/reg_impl/2026/1565/oj/eng" },
    ],
  },
  {
    code: "c717",
    displayCode: "C717",
    series: "C",
    direction: "Import / Export",
    requiresRef: true,
    referenceFormat: "Simplified declaration identifier (or previously submitted reference number where mapped by national customs).",
    shortLabel: "Micro/Small Primary Operator Identifier (Art. 4a)",
    title: "TARIC Code C717: EUDR Simplified Declaration Guide",
    metaDescription:
      "How EU customs applies TARIC code C717 under Regulation (EU) 2023/1115 as amended, including Article 4a simplified declarations and verification tips.",
    officialSummary:
      "Identifier of a micro or small primary operator's simplified declaration under Article 4a of Regulation (EU) 2023/1115 (as updated by Regulation (EU) 2025/2650). Note: earlier EU guidance mapped C717 to upstream previously submitted DDS references under Article 4(8), so declarants must confirm current national TARIC text before lodging.",
    legalBasis: "Regulation (EU) 2023/1115, Article 4a (amended by Regulation (EU) 2025/2650)",
    statusTag: "Reference required",
    whenToUse: [
      "The declarant is an eligible micro or small primary operator established in a Low-Risk country submitting a one-time simplified declaration in the Information System under Article 4a.",
      "Your national customs authority's live TARIC table explicitly maps C717 to the simplified declaration identifier or qualifying upstream reference flow for your procedure code.",
      "You hold the active identifier generated by the EUDR Information System before customs clearance.",
    ],
    whenNotToUse: [
      "You are a medium or large enterprise operator placing covered goods on the market (use C716).",
      "The shipment sources from Standard-Risk or High-Risk countries under Implementing Regulation (EU) 2025/1093 where simplified primary declarations are unavailable.",
      "You are claiming a total exemption from EUDR scope rather than declaring a simplified reference (evaluate the Y-series codes instead).",
    ],
    commonMistakes: [
      "Relying on outdated 2024 broker cheat sheets without verifying the post-2025/2650 Article 4a wording in your Member State's TARIC system.",
      "Assuming an SME trader or processor automatically qualifies as a 'primary operator' under Article 4a.",
      "Omitting the required identifier string when lodging C717, causing automatic customs validation rejection.",
    ],
    evidenceToRetain: [
      "Proof of micro or small undertaking status under Directive 2013/34/EU thresholds.",
      "Active simplified declaration confirmation and identifier from the EUDR Information System.",
      "Underlying Low-Risk origin documentation and parcel coordinates required for Article 4a eligibility.",
    ],
    customsNote:
      "Because C717 underwent wording updates alongside the December 2025 EUDR simplification amendments (Regulation (EU) 2025/2650), always verify exact Data Element syntax and eligibility directly with your national customs authority or licensed customs broker.",
    relatedCodes: ["c716", "y141", "y188", "y196"],
    eurLexLinks: [
      { label: "Regulation (EU) 2023/1115 (EUDR)", url: "https://eur-lex.europa.eu/eli/reg/2023/1115/oj" },
      { label: "Implementing Reg. (EU) 2025/1093 (Benchmarking)", url: "https://eur-lex.europa.eu/eli/reg_impl/2025/1093/oj/eng" },
    ],
  },
  {
    code: "y129",
    displayCode: "Y129",
    series: "Y",
    direction: "Import / Export",
    requiresRef: false,
    referenceFormat: "No reference number required (declaration-level exclusion statement).",
    shortLabel: "Goods outside EUDR scope ('ex' CN heading)",
    title: "TARIC Code Y129: Goods Outside EUDR Scope Guide",
    metaDescription:
      "When to declare EU TARIC code Y129 for 'ex' Annex I CN headings outside EUDR scope, common misclassification traps, and audit documentation.",
    officialSummary:
      "Goods other than those falling under the provisions of Regulation (EU) 2023/1115 on deforestation and forest degradation. Used on customs declarations when an imported or exported item shares an 'ex' CN/HS heading with Annex I goods but is legally outside EUDR material or product scope.",
    legalBasis: "Regulation (EU) 2023/1115, Annex I ('ex' prefix scope notes) & DG TAXUD TARIC conditions",
    statusTag: "Out-of-scope declaration",
    whenToUse: [
      "Your customs tariff line starts with 'ex' in EUDR Annex I (meaning only listed sub-products inside that CN code are covered).",
      "The physical product contains no covered EUDR commodity (for example, bamboo or rattan furniture classified under a heading that also covers wood, or synthetic rubber goods where Annex I covers natural rubber only).",
      "The goods fall under a statutory product-line exclusion added in EU amendments (such as printed matter under HS Chapter 49 excluded by Regulation (EU) 2025/2650, where customs requires Y129).",
    ],
    whenNotToUse: [
      "The product is listed under a full (non-'ex') Annex I tariff line and actually contains covered cattle, cocoa, coffee, oil palm, rubber, soya, or wood.",
      "The item is in scope by material, but you are claiming a packaging exemption (check Y190), recycled/waste exemption (check Y133), or pre-29 June 2023 exemption (check Y132).",
      "You simply have not yet received geolocation data from a supplier. Using Y129 to bypass missing data constitutes a false customs declaration.",
    ],
    commonMistakes: [
      "Confusing composite goods containing small quantities of virgin wood or cocoa derivatives with fully non-EUDR items.",
      "Applying Y129 to wood furniture containing bamboo veneer without checking whether the core substrate is covered timber.",
      "Failing to keep technical composition sheets proving why the SKU falls outside the 'ex' description.",
    ],
    evidenceToRetain: [
      "Detailed bill of materials (BOM), material composition sheet, or manufacturer specification confirming zero covered EUDR commodity.",
      "Binding Tariff Information (BTI) or customs broker classification memo for borderline composite goods.",
      "Commercial invoice and product catalog sheet matching the declared CN/TARIC subheading.",
    ],
    customsNote:
      "TARIC 'ex' footnotes change as Annex I is amended (including Delegated Regulation (EU) 2026/2102 changes effective 30 December 2027). Confirm tariff line scope and whether Y129 is accepted on a specific CN code with your national customs authority.",
    relatedCodes: ["y133", "y190", "y191", "c716"],
    eurLexLinks: [
      { label: "Regulation (EU) 2023/1115 (EUDR)", url: "https://eur-lex.europa.eu/eli/reg/2023/1115/oj" },
    ],
  },
  {
    code: "y132",
    displayCode: "Y132",
    series: "Y",
    direction: "Import / Export",
    requiresRef: false,
    referenceFormat: "No reference number required (production-date exemption statement).",
    shortLabel: "Produced before 29 June 2023 (Art. 1(2))",
    title: "TARIC Code Y132: Pre-29 June 2023 EUDR Exemption",
    metaDescription:
      "Guide to EU TARIC document code Y132 for relevant EUDR products produced before 29 June 2023 under Article 1(2), including evidence requirements.",
    officialSummary:
      "Exemption from the provisions of Regulation (EU) 2023/1115 by virtue of Article 1(2). Applies to relevant Annex I products that were produced before 29 June 2023 (prior to the regulation's entry into force).",
    legalBasis: "Regulation (EU) 2023/1115, Article 1(2)",
    statusTag: "Legacy stock exemption",
    whenToUse: [
      "The relevant product (for example, aged timber, vintage furniture, or stored derived inventory) was verifiably produced before 29 June 2023.",
      "You possess objective production-date or manufacturing evidence proving the goods predate the cutoff rather than merely being ordered or contracted earlier.",
      "Former EUTR timber obligations (where applicable during transition) have been properly satisfied and documented.",
    ],
    whenNotToUse: [
      "A framework supply contract was signed before 29 June 2023, but the actual commodity was harvested or manufactured on or after 29 June 2023.",
      "A mixed lot combines pre-29 June 2023 stock with post-29 June 2023 stock and cannot be segregated.",
      "You are referring to the 31 December 2020 deforestation-free land cutoff (that is a separate land-use date under Article 2(13), not the Y132 product-manufacture date).",
    ],
    commonMistakes: [
      "Confusing the 31 December 2020 deforestation land cutoff with the 29 June 2023 product-production cutoff.",
      "Using Y132 based on an invoice date or export date without verifying actual manufacturing or harvest date.",
      "Failing to anticipate Member State customs scrutiny as pre-2023 stock grows increasingly rare in 2026 and 2027.",
    ],
    evidenceToRetain: [
      "Original mill production certificate, harvest permit, kiln-drying log, or batch manufacturing record dated before 29 June 2023.",
      "Warehouse inventory ledger showing continuous segregation from newer batches.",
      "Prior EUTR due-diligence dossier if the shipment involves wood products previously regulated under Regulation (EU) No 995/2010.",
    ],
    customsNote:
      "Customs authorities increasingly flag Y132 declarations for documentary verification as supply chains age past 2023. Confirm Member State evidentiary expectations and any phase-out guidance with national customs before declaring Y132.",
    relatedCodes: ["y129", "y133", "c716"],
    eurLexLinks: [
      { label: "Regulation (EU) 2023/1115 (EUDR)", url: "https://eur-lex.europa.eu/eli/reg/2023/1115/oj" },
    ],
  },
  {
    code: "y133",
    displayCode: "Y133",
    series: "Y",
    direction: "Import / Export",
    requiresRef: false,
    referenceFormat: "No reference number required (recycled / end-of-lifecycle statement).",
    shortLabel: "Waste, second-hand & 100% recycled material",
    title: "TARIC Code Y133: Recycled & Waste Material Exemption",
    metaDescription:
      "When to declare EUDR TARIC code Y133 for 100% recycled fiber, waste, scrap, and second-hand products under Annex I, plus mixed-content traps.",
    officialSummary:
      "Exemption from the provisions of Regulation (EU) 2023/1115 by virtue of the second explanatory paragraph of Annex I. Covers goods produced entirely from material that has completed its lifecycle and would otherwise have been discarded as waste (including qualifying second-hand and recovered products).",
    legalBasis: "Regulation (EU) 2023/1115, Annex I (second explanatory paragraph) & Directive 2008/98/EC waste definition",
    statusTag: "Lifecycle exemption",
    whenToUse: [
      "Paperboard, tissue, pulp, or wood panels are manufactured from 100% post-consumer or qualifying end-of-lifecycle recycled material that would otherwise have been discarded as waste.",
      "The consignment consists of used, second-hand, or recovered wooden pallets, furniture, or tyres that have completed their initial lifecycle.",
      "By-products strictly fall outside the definition of virgin relevant commodity inputs under official EU guidance.",
    ],
    whenNotToUse: [
      "The product contains ANY percentage of virgin covered fiber or timber (for example, 90% recycled cardboard with 10% virgin kraft liner still triggers C716 for the virgin portion).",
      "The input is merely primary manufacturing offcuts or sawmill residues that were never discarded as waste (check official Commission FAQ guidance carefully).",
      "Empty virgin wooden crates or virgin paperboard cartons are imported as standalone goods (these require C716 unless genuinely recycled).",
    ],
    commonMistakes: [
      "Assuming '80% recycled' or 'FSC Mix' qualifies for Y133; the Annex I exclusion requires 100% end-of-lifecycle material.",
      "Applying Y133 to refurbished items where new virgin replacement timber boards were fitted without covering the virgin share.",
      "Skipping supplier written declarations backing the 100% recovered composition claim.",
    ],
    evidenceToRetain: [
      "Supplier material composition declaration certifying 100% recycled / end-of-lifecycle content (zero virgin EUDR fraction).",
      "Waste transfer notes, recovery certificates, or recycled-content chain-of-custody records.",
      "For second-hand goods, invoices and inspection logs confirming prior completed lifecycle use.",
    ],
    customsNote:
      "Boundary cases between manufacturing by-products and waste vary across Member State Competent Authorities. Confirm whether a specific recovered feedstock qualifies for Y133 with your national customs authority or Competent Authority.",
    relatedCodes: ["y129", "y190", "c716"],
    eurLexLinks: [
      { label: "Regulation (EU) 2023/1115 (EUDR)", url: "https://eur-lex.europa.eu/eli/reg/2023/1115/oj" },
    ],
  },
  {
    code: "y141",
    displayCode: "Y141",
    series: "Y",
    direction: "Import / Export",
    requiresRef: false,
    referenceFormat: "No reference number required (transitional operator-size exemption).",
    shortLabel: "Micro/small undertaking deferral (until 29 Jun 2027)",
    title: "TARIC Code Y141: Micro & Small Operator Transition",
    metaDescription:
      "Understand EUDR TARIC code Y141 transitional deferral rules for qualifying micro and small undertakings under Article 38(3), exclusions, and deadline.",
    officialSummary:
      "Transitional exemption for natural persons or micro- or small undertakings established as such by 31 December 2024 under Article 38(3) of Regulation (EU) 2023/1115. Valid during the deferred application window through 29 June 2027 for non-EUTR commodities only.",
    legalBasis: "Regulation (EU) 2023/1115, Article 38(3) (amended by Regulation (EU) 2025/2650)",
    statusTag: "Transitional (to 29 Jun 2027)",
    whenToUse: [
      "The operator or trader qualified as a natural person, micro-undertaking, or small undertaking under EU accounting directive thresholds as of 31 December 2024.",
      "The consignment is declared before the end of the deferral window (29 June 2027, with full SME obligations taking effect 30 June 2027).",
      "The product is NOT a timber commodity previously covered under the EU Timber Regulation (Regulation (EU) No 995/2010), which follows the 30 December 2026 deadline regardless of size.",
    ],
    whenNotToUse: [
      "The enterprise exceeds EU small-undertaking thresholds (medium or large enterprise: 30 December 2026 deadline applies).",
      "The goods are former EUTR-covered wood products (such as sawnwood, plywood, pulp, or wood furniture listed in the EUTR annex).",
      "The shipment takes place on or after 30 June 2027, once the transitional deferral period expires.",
    ],
    commonMistakes: [
      "Applying Y141 to small timber importers whose CN codes were previously regulated by the EUTR.",
      "Ignoring group-level consolidated balance sheet, turnover, and headcount thresholds when checking micro/small status.",
      "Treating Y141 as a permanent exemption rather than a hard-stop transitional window closing before 30 June 2027.",
    ],
    evidenceToRetain: [
      "Audited or filed financial statements proving micro or small undertaking classification as of 31 December 2024 (including group consolidation check).",
      "CN/HS verification showing the declared product was not previously in EUTR annex scope.",
      "Commercial invoice and customs entry date confirming clearance prior to 30 June 2027.",
    ],
    customsNote:
      "Member State customs systems enforce expiry dates on Y141 automatically and may block specific former-EUTR headings. Verify eligibility and cutoff dates with your national customs authority.",
    relatedCodes: ["c717", "c716", "y188"],
    eurLexLinks: [
      { label: "Regulation (EU) 2023/1115 (EUDR)", url: "https://eur-lex.europa.eu/eli/reg/2023/1115/oj" },
    ],
  },
  {
    code: "y142",
    displayCode: "Y142",
    series: "Y",
    direction: "Import / Export",
    requiresRef: false,
    referenceFormat: "No reference number required (non-commercial exemption statement).",
    shortLabel: "Non-commercial / private C2C consignments",
    title: "TARIC Code Y142: Non-Commercial EUDR Exemption",
    metaDescription:
      "When EU TARIC code Y142 applies to private, non-commercial C2C shipments outside EUDR operator definitions, and why B2B samples do not qualify.",
    officialSummary:
      "Exemption for non-commercial activity, such as private consumer-to-consumer (C2C) consignments, that falls outside the commercial operator and trader definitions under Article 2 of Regulation (EU) 2023/1115.",
    legalBasis: "Regulation (EU) 2023/1115, Article 2 (commercial activity, operator, and trader definitions)",
    statusTag: "Non-commercial only",
    whenToUse: [
      "A shipment is strictly a private, occasional consignment between natural persons (for example, a personal gift or household removal) with zero commercial purpose.",
      "Neither the sender nor the recipient is acting in the course of a commercial activity, trade, or business.",
      "The courier or customs broker has confirmed the shipment qualifies as private C2C rather than B2C e-commerce.",
    ],
    whenNotToUse: [
      "Cross-border e-commerce parcels shipped from a business seller to an EU consumer (B2C is commercial activity).",
      "Commercial trade-show samples, free promotional shipments, or R&D inputs imported by a company for business testing.",
      "Dropshipped or marketplace orders routed directly to individual EU shoppers on behalf of a brand or merchant.",
    ],
    commonMistakes: [
      "Declaring Y142 on low-value commercial samples or zero-invoice replacement parts sent to business customers.",
      "Confusing customs de minimis duty thresholds with EUDR scope; EUDR has no commercial low-value de minimis exemption.",
      "Allowing express couriers to apply Y142 routinely on small B2C parcels containing coffee, chocolate, or wooden goods.",
    ],
    evidenceToRetain: [
      "Private declaration or postal/courier waybill clearly documenting personal, non-commercial origin and destination.",
      "Household goods inventory list for personal relocation shipments.",
      "Written confirmation if a customs authority queries the non-commercial character of the parcel.",
    ],
    customsNote:
      "Because 'in the course of a commercial activity' is narrowly interpreted across EU customs unions, verify whether any free sample or small shipment qualifies for Y142 with your national customs authority.",
    relatedCodes: ["y129", "y132", "c716"],
    eurLexLinks: [
      { label: "Regulation (EU) 2023/1115 (EUDR)", url: "https://eur-lex.europa.eu/eli/reg/2023/1115/oj" },
    ],
  },
  {
    code: "y188",
    displayCode: "Y188",
    series: "Y",
    direction: "Export only",
    requiresRef: false,
    referenceFormat: "No new DDS reference number required on the export declaration.",
    shortLabel: "Export by SME downstream operator",
    title: "TARIC Code Y188: SME Downstream Operator Export",
    metaDescription:
      "How SME downstream operators use EU TARIC code Y188 on export declarations without filing a duplicate DDS, plus supply-chain record rules.",
    officialSummary:
      "Export by an unregistered small and medium-sized enterprise (SME) downstream operator. Applies strictly to EU export declarations where the SME downstream operator re-exports relevant products already covered by upstream compliance without submitting a new primary DDS reference.",
    legalBasis: "Regulation (EU) 2023/1115 (amended by Regulation (EU) 2025/2650 downstream rules) & DG TAXUD TARIC",
    statusTag: "Export only (SME)",
    whenToUse: [
      "You are filing an EU export declaration (never an import declaration for release into free circulation).",
      "Your company meets EU SME thresholds and acts as a downstream operator rather than the primary operator placing raw commodities on the EU market for the first time.",
      "The exported products incorporate or derive from relevant goods that were already validly placed on the EU market under upstream due diligence.",
    ],
    whenNotToUse: [
      "The customs procedure is an import into the EU (Y188 is strictly for exports).",
      "Your company is a non-SME (large) downstream operator (use Y196 instead).",
      "Your company harvested, produced, or imported the non-EU commodity directly as the primary operator exporting from the EU without an upstream EU DDS.",
    ],
    commonMistakes: [
      "Attempting to declare Y188 on an import entry instead of C716.",
      "Assuming Y188 removes the obligation to collect and retain supplier/customer traceability records for 5 years.",
      "Failing to distinguish a parent group's non-SME size from a local subsidiary's standalone headcount.",
    ],
    evidenceToRetain: [
      "Supplier invoices, batch links, and upstream DDS reference numbers (or Art. 4a identifiers) where supplied upstream.",
      "SME classification documentation confirming eligibility at the entity/group level.",
      "Export declaration (MRN) and commercial invoice linking outgoing goods to prior EU-placed inputs.",
    ],
    customsNote:
      "National export systems (such as ATLAS Export in Germany or AES in other Member States) enforce strict procedure-code compatibility on Y188. Confirm exact export validation rules with your national customs authority.",
    relatedCodes: ["y196", "c716", "y141"],
    eurLexLinks: [
      { label: "Regulation (EU) 2023/1115 (EUDR)", url: "https://eur-lex.europa.eu/eli/reg/2023/1115/oj" },
    ],
  },
  {
    code: "y190",
    displayCode: "Y190",
    series: "Y",
    direction: "Import / Export",
    requiresRef: false,
    referenceFormat: "No reference number required (packaging-material exclusion).",
    shortLabel: "Packaging solely supporting or protecting goods",
    title: "TARIC Code Y190: EUDR Packaging Material Exemption",
    metaDescription:
      "Exact scope of EU TARIC code Y190 for filled wood and paper packaging under CN 4401, 4405, 4415, 4416, and Chapter 48, plus standalone empty-pack traps.",
    officialSummary:
      "Packaging material and containers used exclusively to support, protect, or carry another product. Limited strictly to the designated wood and paper Annex I headings where EUDR explicitly excludes filled transport, protective, or carrier packaging.",
    legalBasis: "Regulation (EU) 2023/1115, Annex I packaging exclusions & DG TAXUD TARIC conditions",
    statusTag: "Packaging exclusion",
    whenToUse: [
      "Wood pallets, crates, drums, dunnage, or paperboard cartons (under eligible headings such as 4401, 4405, 4415, 4416, or Chapter 48) are used solely to support, protect, or carry another distinct product placed on the market.",
      "The packaging is declared alongside or enclosing the transported product rather than sold independently as a standalone packaging SKU.",
      "You have confirmed the heading carries the Annex I packaging exclusion note in the live TARIC database.",
    ],
    whenNotToUse: [
      "You are importing or exporting EMPTY virgin wooden pallets, crates, boxes, or flat-pack virgin paperboard cartons as standalone commercial products (these require C716 unless 100% recycled under Y133).",
      "The wood or paper item itself is the finished commercial product purchased by the end user (for example, decorative gift boxes or retail packaging stock).",
      "The commodity is not under one of the designated packaging headings eligible for Y190.",
    ],
    commonMistakes: [
      "Applying Y190 to shipments of empty corrugated cartons or empty pallets ordered from a non-EU packaging supplier.",
      "Forgetting that filled packaging may still carry separate PPWR (Regulation (EU) 2025/40) Annex VII/VIII and EPR duties even when exempt from EUDR via Y190.",
      "Declaring Y190 without verifying that the invoice separates primary goods from supporting transport packaging.",
    ],
    evidenceToRetain: [
      "Packing list and commercial invoice demonstrating that the wood or paper material serves solely as protective/transport packaging for another product.",
      "Tariff check confirming the heading matches an eligible Annex I packaging exclusion.",
      "Separate PPWR Art. 16 / Annex VIII packaging records (recall EUDR exemption does not exempt packaging from PPWR).",
    ],
    customsNote:
      "Member State customs authorities strictly audit the distinction between empty standalone packaging and filled carrier packaging. Verify whether your exact CN code permits Y190 in the EU TARIC database or with national customs.",
    relatedCodes: ["y133", "y129", "c716"],
    eurLexLinks: [
      { label: "Regulation (EU) 2023/1115 (EUDR)", url: "https://eur-lex.europa.eu/eli/reg/2023/1115/oj" },
      { label: "Regulation (EU) 2025/40 (PPWR)", url: "https://eur-lex.europa.eu/eli/reg/2025/40/oj" },
    ],
  },
  {
    code: "y191",
    displayCode: "Y191",
    series: "Y",
    direction: "Import / Export",
    requiresRef: false,
    referenceFormat: "No reference number required (specific Annex I use exclusion).",
    shortLabel: "Medicinal-product inputs & correspondence",
    title: "TARIC Code Y191: Medicinal & Correspondence Exclusion",
    metaDescription:
      "Overview of EU TARIC document code Y191 for medicinal-product manufacturing inputs, items of correspondence, and accompanying accessory materials.",
    officialSummary:
      "Products to the extent used in the manufacturing of medicinal products, items of correspondence, or accompanying information and accessory materials, where specifically provided for by Annex I exclusion footnotes.",
    legalBasis: "Regulation (EU) 2023/1115, Annex I specific footnotes & DG TAXUD TARIC conditions",
    statusTag: "Specialized exclusion",
    whenToUse: [
      "The declared consignment qualifies under a specific Annex I footnote covering inputs used in manufacturing authorised medicinal products.",
      "The goods are items of correspondence, user manuals, or printed accessory/information materials strictly accompanying another product (where Y191 applies instead of Y129 in national TARIC tables).",
      "The CN code specifically displays Y191 as a permitted condition code in the live EU TARIC schedule.",
    ],
    whenNotToUse: [
      "The item is a general food supplement, cosmetic, or wellness product rather than a qualifying medicinal product under EU pharmaceutical law.",
      "The shipment consists of standalone commercial brochures, paper stock, or marketing goods sold independently (check Chapter 49 / Y129 rules with customs).",
      "No active Y191 footnote exists for your specific 8-digit CN or 10-digit TARIC code.",
    ],
    commonMistakes: [
      "Assuming all healthcare-adjacent or wellness imports automatically qualify as 'medicinal products' under Y191.",
      "Selecting Y191 when a Member State expects Y129 for excluded printed matter under amended HS Chapter 49 rules.",
      "Omitting end-use documentation demonstrating that inputs enter pharmaceutical manufacturing.",
    ],
    evidenceToRetain: [
      "Pharmaceutical manufacturing licence, end-use specification, or marketing authorisation link proving medicinal-product manufacturing use.",
      "Packing list verifying accompanying correspondence or instruction manuals ship strictly with the primary product.",
      "Broker tariff-note screenshot confirming Y191 applicability on the exact CN/TARIC code at declaration date.",
    ],
    customsNote:
      "Because Y191 overlaps conceptually with Y129 on certain printed and pharmaceutical headings following 2025/2026 amendments, confirm exact footnote mapping with your national customs authority before submission.",
    relatedCodes: ["y129", "y190", "c716"],
    eurLexLinks: [
      { label: "Regulation (EU) 2023/1115 (EUDR)", url: "https://eur-lex.europa.eu/eli/reg/2023/1115/oj" },
    ],
  },
  {
    code: "y196",
    displayCode: "Y196",
    series: "Y",
    direction: "Export only",
    requiresRef: false,
    referenceFormat: "No new DDS reference number required on the export declaration.",
    shortLabel: "Export by non-SME downstream operator",
    title: "TARIC Code Y196: Non-SME Downstream Operator Export",
    metaDescription:
      "How registered non-SME downstream operators declare EU TARIC code Y196 on export declarations, eligibility rules, and audit-trail duties.",
    officialSummary:
      "Export by a registered non-SME (medium or large) downstream operator. Used exclusively on EU export declarations when the downstream operator is registered in the EUDR Information System under Article 5 and exports goods already covered by upstream compliance without creating a new primary DDS.",
    legalBasis: "Regulation (EU) 2023/1115, Article 5 (amended by Regulation (EU) 2025/2650) & DG TAXUD TARIC",
    statusTag: "Export only (Non-SME)",
    whenToUse: [
      "You are filing an EU export declaration (never an import entry).",
      "Your enterprise exceeds SME thresholds (non-SME) and holds an active downstream operator registration in the TRACES NT EUDR Information System.",
      "All covered inputs inside the exported product were already placed on the EU market with upstream due diligence completed.",
    ],
    whenNotToUse: [
      "You are importing covered commodities into the EU for the first time (use C716).",
      "Your company qualifies as an SME downstream operator (check Y188).",
      "Your non-SME entity has not completed its required registration in the EUDR Information System.",
    ],
    commonMistakes: [
      "Using Y196 before confirming active non-SME registration inside the TRACES NT Information System.",
      "Declaring Y196 on direct exports of newly harvested EU primary commodities that require a primary operator DDS (C716).",
      "Discarding upstream supplier references once goods leave the EU; 5-year retention rules still apply.",
    ],
    evidenceToRetain: [
      "Confirmation of non-SME downstream operator registration in the EUDR Information System.",
      "Five-year register of upstream supplier DDS reference numbers (or Art. 4a identifiers) covering input batches.",
      "Export MRN, commercial invoice, and bill of lading tied back to domestic or EU-cleared production batches.",
    ],
    customsNote:
      "Confirm whether your national export customs system cross-checks EORI registration against the TRACES NT registry before declaring Y196.",
    relatedCodes: ["y188", "c716", "c717"],
    eurLexLinks: [
      { label: "Regulation (EU) 2023/1115 (EUDR)", url: "https://eur-lex.europa.eu/eli/reg/2023/1115/oj" },
      { label: "Implementing Reg. (EU) 2026/1565 (TRACES NT)", url: "https://eur-lex.europa.eu/eli/reg_impl/2026/1565/oj/eng" },
    ],
  },
];

export const TARIC_CODES_MAP: Record<string, TaricCodeEntry> = Object.fromEntries(
  TARIC_CODES_DATA.map((entry) => [entry.code, entry]),
);

export interface EudrErrorEntry {
  slug: string;
  code: string;
  severity: "Format fix" | "Hard block" | "Review required" | "Batch split";
  tone: "fix" | "block" | "pass";
  title: string;
  shortTitle: string;
  metaDescription: string;
  symptom: string;
  rejectionImpact: string;
  legalBasis: string;
  whyItTriggers: string;
  supplierFixSteps: string[];
  whatNotToDo: string[];
  verificationChecklist: string[];
  relatedSlugs: string[];
}

export const EUDR_ERRORS_DATA: readonly EudrErrorEntry[] = [
  {
    slug: "area-string-type",
    code: "AREA_STRING_TYPE",
    severity: "Format fix",
    tone: "fix",
    title: "TRACES NT GeoJSON Error: String 'Area' Property",
    shortTitle: "String 'Area' Property",
    metaDescription:
      "Why TRACES NT rejects GeoJSON Area fields formatted as strings or with unit labels, plus plain-English supplier steps to fix numeric hectares.",
    symptom:
      "The GeoJSON feature property 'Area' arrives as text (such as \"4.25\", \"4,25\", or \"4.25 ha\") instead of a plain numeric JSON value representing hectares.",
    rejectionImpact:
      "Schema validation inside TRACES NT fails or skips the plot because automated checks expect a numeric hectare figure when verifying the 4-hectare Polygon requirement. Customs clearance stalls until the supplier re-issues a clean file.",
    legalBasis: "Regulation (EU) 2023/1115, Article 2(28) & Article 9(1)(d); Implementing Reg. (EU) 2026/1565",
    whyItTriggers:
      "Suppliers frequently export CSV files from European or regional spreadsheets using comma decimals, or type unit suffixes such as 'ha', 'acres', or 'rai' directly inside the Area column. When converted straight into GeoJSON, JSON serializes those cells as quoted strings rather than numbers.",
    supplierFixSteps: [
      "Open the source spreadsheet or GIS attribute table used to generate the GeoJSON export.",
      "Convert all non-hectare units (acres, rai, manzanas, square meters) explicitly into hectares first, and verify the conversion factor with the agronomist or cooperative.",
      "Remove text labels such as 'ha', 'hectares', or spaces, and replace regional decimal commas with a period (for example, 4,25 becomes 4.25).",
      "Ensure the Area column is formatted as a plain number (not Text) before re-exporting to RFC 7946 GeoJSON.",
      "Confirm the declared hectare figure reasonably matches the real ground boundary area of the plot (especially near the 4.0 ha Point-vs-Polygon threshold).",
    ],
    whatNotToDo: [
      "Do not leave quotation marks around numeric Area values inside the exported GeoJSON properties object.",
      "Do not mix acres and hectares in the same shipment file without clearly converting every row to hectares.",
      "Do not overwrite a plot's true measured area with 3.99 ha simply to avoid collecting a boundary Polygon.",
    ],
    verificationChecklist: [
      "Every feature's Area value appears as a plain unquoted JSON number in hectares.",
      "Decimal separators use a dot ('.') with no thousands separators or unit text.",
      "Non-cattle plots whose true geodesic area exceeds 4 ha supply a Polygon geometry, not a Point.",
    ],
    relatedSlugs: ["point-over-4-hectares", "low-precision-4-decimals", "payload-over-18-mib"],
  },
  {
    slug: "low-precision-4-decimals",
    code: "LOW_PRECISION_4DEC",
    severity: "Hard block",
    tone: "block",
    title: "TRACES NT GeoJSON Error: 4-Decimal Low Precision",
    shortTitle: "4-Decimal Low Precision",
    metaDescription:
      "Why 4-decimal latitude/longitude pins fail EUDR 6-decimal requirements and why suppliers must never zero-pad missing GPS digits.",
    symptom:
      "Latitude and longitude values arrive with only 4 or 5 decimal places (roughly 11 m grid resolution at 4 decimals) from legacy spreadsheets, web pins, or older mobile forms.",
    rejectionImpact:
      "TRACES NT and buyer compliance audits expect WGS 84 coordinates with at least 6 decimal places (~0.11 m resolution at the equator). Submitting under-specified pins blocks DDS acceptance or creates severe evidentiary exposure during Competent Authority inspections.",
    legalBasis: "Regulation (EU) 2023/1115, Article 9(1)(d) & Article 25; Directive (EU) 2024/1203",
    whyItTriggers:
      "Older Excel formats, manual Google Maps copy-pastes, or village-centroid lookups routinely drop digits beyond 4 decimals. In other cases, spreadsheet software silently rounds or truncates displayed decimals when saved as CSV.",
    supplierFixSteps: [
      "Check the original raw GPS receiver log, GPX file, or field-survey mobile app to see whether 6+ genuine decimal digits already exist and were merely truncated in Excel.",
      "If the original file only recorded 4 decimals, flag the plot as blocked and return the exact plot ID to the upstream cooperative, estate, or farm surveyor.",
      "Request a fresh field measurement captured in WGS 84 (EPSG:4326) with a GPS device or survey app configured to store at least 6 decimal places.",
      "Save coordinates as plain text during spreadsheet handling so Excel does not strip trailing meaningful digits or auto-format numbers.",
      "Archive both the original rejected submission and the corrected supplier survey file for the 5-year audit trail.",
    ],
    whatNotToDo: [
      "Never add trailing zeros ('00') to 4-decimal coordinates to disguise missing survey precision as 6-decimal accuracy.",
      "Never substitute a town center, buying station, or mill entrance pin for the actual plot of production.",
      "Never invent digits using random jitter or interpolation just to pass a file-format validator.",
    ],
    verificationChecklist: [
      "Both latitude and longitude originate from a real survey storing 6 or more genuine decimal digits in WGS 84.",
      "Zero plots rely on village centroids or buyer-warehouse coordinates.",
      "Raw supplier correction email or survey certificate is retained alongside the final GeoJSON.",
    ],
    relatedSlugs: ["6-decimal-truncation-collapse", "swapped-lat-lon", "point-over-4-hectares"],
  },
  {
    slug: "6-decimal-truncation-collapse",
    code: "COORD_TRUNC_COLLAPSE",
    severity: "Format fix",
    tone: "fix",
    title: "TRACES NT GeoJSON Error: 6-Decimal Truncation Collapse",
    shortTitle: "6-Decimal Truncation Collapse",
    metaDescription:
      "Why dense GPS polygon tracks collapse into duplicate vertices or zero-area rings at 6 decimals and how suppliers cleanly re-survey or simplify tracks.",
    symptom:
      "A polygon recorded at 8 to 12 decimal places contains very closely spaced GPS vertices that become identical after trimming to 6 decimal places, producing duplicate consecutive points, zero-length edges, or a collapsed ring.",
    rejectionImpact:
      "Duplicate consecutive coordinates or rings left with fewer than 3 distinct corners trigger invalid-geometry rejections in TRACES NT and break automated satellite land-cover screening.",
    legalBasis: "Implementing Regulation (EU) 2026/1565 & RFC 7946 GeoJSON linear-ring validity rules",
    whyItTriggers:
      "When field teams walk slowly along a fence line with a high-frequency GPS logger, the device records points every few centimeters. At 6 decimal places (~0.11 m grid), neighboring points map onto the exact same coordinate pair. Very narrow strips or tiny accidental polygons can even collapse down to a single line or point.",
    supplierFixSteps: [
      "Ask the GIS technician or survey provider to inspect the raw polygon vertices in standard GIS software (such as QGIS) before exporting to TRACES NT format.",
      "Remove consecutive duplicate vertices created when the surveyor paused in place during walking capture, making sure the true boundary shape stays intact.",
      "Verify that every surviving exterior ring contains at least 3 distinct corner points plus the closing vertex returning to the first point (4 coordinate pairs minimum).",
      "Check the resulting geodesic area after cleaning: if the parcel shrinks unexpectedly or collapses to zero, re-survey the boundary corners accurately in the field.",
      "Re-export using clean WGS 84 (EPSG:4326) geometry with 6 decimal precision.",
    ],
    whatNotToDo: [
      "Do not apply aggressive smoothing or simplification tolerances that shift corners across neighboring forest borders.",
      "Do not keep tiny sliver polygons created accidentally when a surveyor stood still and tapped the screen twice.",
    ],
    verificationChecklist: [
      "No two adjacent vertices in any polygon ring are identical at 6 decimal places.",
      "Each polygon ring still encloses a realistic positive area matching farm records.",
      "The first and last vertex pairs match identically to close the ring.",
    ],
    relatedSlugs: ["low-precision-4-decimals", "unclosed-polygon-ring", "self-intersecting-polygon"],
  },
  {
    slug: "point-over-4-hectares",
    code: "GT_4HA_POINT_GEOM",
    severity: "Hard block",
    tone: "block",
    title: "TRACES NT GeoJSON Error: Point Used Over 4 Hectares",
    shortTitle: "Point Over 4 Hectares",
    metaDescription:
      "Why non-cattle plots larger than 4 hectares cannot use Point coordinates under EUDR and how suppliers supply compliant closed boundary polygons.",
    symptom:
      "A non-cattle plot has a declared or actual area above 4 hectares, yet the GeoJSON feature supplies a single Point (or MultiPoint) coordinate instead of a closed Polygon boundary.",
    rejectionImpact:
      "Regulation (EU) 2023/1115 requires full perimeter Polygons for non-cattle plots above 4 ha. TRACES NT blocks Point submissions linked to >4 ha areas, preventing issuance of a valid DDS reference number (TARIC C716).",
    legalBasis: "Regulation (EU) 2023/1115, Article 9(1)(d)",
    whyItTriggers:
      "Smallholder collection apps often default to saving a single center-point pin for every farm regardless of size. In addition, suppliers sometimes record area in acres or local units (where 3.5 acres is valid as a Point, but 10 acres exceeds 4 ha when converted correctly).",
    supplierFixSteps: [
      "Confirm the commodity first: cattle establishments are legally permitted to use a single Point regardless of acreage under Article 9(1)(d).",
      "For cocoa, coffee, oil palm, rubber, soya, and wood plots, verify the true land area strictly in hectares.",
      "If the plot exceeds 4.0 hectares, pause the submission and ask the farm or cooperative to walk or map the complete closed outer perimeter in WGS 84.",
      "Confirm the returned boundary uses GeoJSON type 'Polygon' (or 'MultiPolygon' for genuinely separate non-contiguous parcels owned by the same producer, each checked cleanly).",
      "Re-check that the perimeter area matches the plot's declared hectares and stays free of crossing edges.",
    ],
    whatNotToDo: [
      "Do not split one contiguous 12-hectare estate into four fake 3-hectare Point pins to dodge the Polygon rule.",
      "Do not apply the cattle establishment Point exemption to wood, soy, palm, rubber, cocoa, or coffee shipments.",
    ],
    verificationChecklist: [
      "Every non-cattle feature with Area > 4.0 ha uses a Polygon or valid MultiPolygon geometry.",
      "Cattle establishment Point exemptions are explicitly tagged with the cattle HS/commodity code.",
      "Declared hectare figures match the calculated ground footprint of the supplied boundary.",
    ],
    relatedSlugs: ["area-string-type", "self-intersecting-polygon", "unclosed-polygon-ring"],
  },
  {
    slug: "self-intersecting-polygon",
    code: "SELF_INTERSECTION",
    severity: "Review required",
    tone: "block",
    title: "TRACES NT GeoJSON Error: Self-Intersecting Polygon",
    shortTitle: "Self-Intersecting Polygon",
    metaDescription:
      "Fix bowtie and figure-eight self-intersecting polygons before uploading to TRACES NT, without distorting forest-edge boundaries via convex hulls.",
    symptom:
      "Edges of a polygon boundary cross over each other, forming a 'bowtie', 'figure-eight', twisted corner loop, or pinched vertex that fails spatial validity checks.",
    rejectionImpact:
      "Spatial ingestion inside TRACES NT rejects topologically invalid polygons because self-intersections make enclosed area and post-2020 deforestation overlap ambiguous.",
    legalBasis: "Implementing Regulation (EU) 2026/1565 & OGC Simple Features / RFC 7946 topology validity",
    whyItTriggers:
      "Most self-intersections happen when a field surveyor records corner coordinates out of clockwise/counter-clockwise sequence (for example, jumping diagonally across a field to tag corner 3 before corner 2), or accidentally loops back over an existing track while turning around a tree line.",
    supplierFixSteps: [
      "Visualize the raw plot on a simple offline map view or in QGIS to spot exactly where edges cross or form a small corner loop.",
      "If the crossing is clearly an accidental corner-order swap from manual typing, verify the correct walking order directly with the surveyor before re-saving.",
      "If the boundary forms a pinched figure-eight around two adjacent parcels, ask the supplier to map them as two separate valid Polygons (or a valid MultiPolygon).",
      "Have the surveyor confirm that the corrected perimeter matches the actual cultivated parcel and excludes neighboring forest land.",
      "Re-verify polygon validity in a GIS viewer before sending the updated GeoJSON file back to the EU buyer.",
    ],
    whatNotToDo: [
      "Never wrap a broken bowtie polygon in a blind 'convex hull', because that artificially inflates the parcel straight across protected neighboring forest or roads.",
      "Never delete crossing vertices blindly without confirming with the local surveyor where the physical boundary actually runs.",
    ],
    verificationChecklist: [
      "Visual map inspection confirms zero crossing boundary edges and zero corner loops.",
      "Topology check reports the polygon ring as simple and valid.",
      "Corrected perimeter area remains consistent with the supplier's original land record.",
    ],
    relatedSlugs: ["interior-hole-doughnut", "unclosed-polygon-ring", "6-decimal-truncation-collapse"],
  },
  {
    slug: "interior-hole-doughnut",
    code: "INVALID_INTERIOR_HOLE",
    severity: "Review required",
    tone: "block",
    title: "TRACES NT GeoJSON Error: Invalid Interior Hole",
    shortTitle: "Interior Hole / Doughnut",
    metaDescription:
      "Why polygon interior holes (enclaves, ponds, protected buffers) cause TRACES NT rejections and how suppliers keep doughnut rings valid.",
    symptom:
      "A polygon contains one or more inner exclusion rings (such as a protected riparian buffer, rocky outcrop, farmhouse compound, or pond), and the file fails geometry validation or is rejected by the receiving portal.",
    rejectionImpact:
      "TRACES NT and strict RFC 7946 parsers reject interior holes that cross outside the outer boundary, share overlapping edge segments with the outer ring, overlap another inner hole, or use conflicting winding order.",
    legalBasis: "Implementing Regulation (EU) 2026/1565 & RFC 7946 GeoJSON right-hand-rule specification",
    whyItTriggers:
      "Suppliers exporting parcels from legacy CAD or desktop GIS packages often attach excluded enclaves incorrectly: inner rings may sit slightly outside the outer ring after coordinate conversion, touch the outer boundary at two points (splitting the polygon into disconnected pieces), or follow an unsupported ring structure.",
    supplierFixSteps: [
      "Inspect the plot visually to see whether the inner ring truly represents an uncultivated enclave (like a building or river patch) completely inside the outer farm boundary.",
      "Confirm whether the receiving buyer or Member State workflow permits polygons with interior holes, or prefers splitting the parcel cleanly around the excluded area without overlapping edges.",
      "Verify that every inner hole lies strictly inside the outer boundary, does not intersect any other inner hole, and touches the outer ring at most at a single point (if at all).",
      "Check ring orientation according to RFC 7946 conventions in GIS software before final export (exterior ring counter-clockwise, interior hole clockwise).",
      "Record a short note explaining the excluded feature so auditors understand why the inner pocket was carved out of the parcel.",
    ],
    whatNotToDo: [
      "Do not simply erase a valid protected-forest exclusion hole to make the upload pass; doing so falsely declares forest area as part of the cultivated plot.",
      "Do not leave inner rings disconnected outside the exterior boundary ring.",
    ],
    verificationChecklist: [
      "Every interior exclusion sits cleanly inside the exterior boundary with zero crossing edges.",
      "Ring winding order conforms to standard GeoJSON rules (RFC 7946).",
      "Declared hectare area reflects the net parcel area excluding carved-out enclaves.",
    ],
    relatedSlugs: ["self-intersecting-polygon", "unclosed-polygon-ring", "point-over-4-hectares"],
  },
  {
    slug: "unclosed-polygon-ring",
    code: "UNCLOSED_RING",
    severity: "Format fix",
    tone: "fix",
    title: "TRACES NT GeoJSON Error: Unclosed Polygon Ring",
    shortTitle: "Unclosed Polygon Ring",
    metaDescription:
      "How unclosed linear rings happen in manual GPS exports and the plain-English supplier steps to ensure first and last coordinates match exactly.",
    symptom:
      "The final coordinate pair of a polygon boundary does not match the starting coordinate pair identically, leaving an open gap in the linear ring.",
    rejectionImpact:
      "RFC 7946 and TRACES NT strictly require closed linear rings where the first and last coordinate arrays are bit-for-bit identical. Any open ring causes immediate upload rejection.",
    legalBasis: "RFC 7946 Section 3.1.6 & Implementing Regulation (EU) 2026/1565",
    whyItTriggers:
      "Field apps and spreadsheet templates commonly record only corners A, B, C, and D without repeating corner A at the end. Minor floating-point rounding between the start and end vertex during format conversion (for example, KML to GeoJSON) can also create a sub-millimeter mismatch.",
    supplierFixSteps: [
      "Check the coordinate list of the affected plot and compare the first coordinate pair with the final coordinate pair digit by digit.",
      "Confirm with the surveyor that the boundary genuinely loops back from the final corner directly to the starting corner (rather than stopping halfway around the field).",
      "If the track is complete and only missing the closing copy, re-export the parcel properly as a closed Polygon in GIS software so the starting vertex repeats identically at the end.",
      "If a long gap appears between the final recorded corner and the start point, collect the missing edge vertices from the field team before closing.",
      "Verify every ring (both exterior and any interior holes) is closed independently.",
    ],
    whatNotToDo: [
      "Do not auto-close an incomplete GPS track where the surveyor stopped halfway along the fence without checking the visual shape.",
      "Do not leave slight trailing-digit mismatches (such as 10.123456 vs 10.123457) between first and last coordinates.",
    ],
    verificationChecklist: [
      "First coordinate pair equals final coordinate pair identically at 6+ decimals.",
      "Visual map preview shows no unintended diagonal shortcut across the parcel.",
      "All interior exclusion rings are closed as well as the exterior ring.",
    ],
    relatedSlugs: ["self-intersecting-polygon", "6-decimal-truncation-collapse", "swapped-lat-lon"],
  },
  {
    slug: "swapped-lat-lon",
    code: "SWAPPED_LAT_LON",
    severity: "Hard block",
    tone: "block",
    title: "TRACES NT GeoJSON Error: Swapped Latitude & Longitude",
    shortTitle: "Swapped Lat / Lon Order",
    metaDescription:
      "Why GeoJSON requires [longitude, latitude] order instead of [latitude, longitude], how swapped plots end up in the ocean, and how suppliers verify origin.",
    symptom:
      "Coordinates appear reversed, placing a plot in the wrong hemisphere, middle of the ocean, or completely different country from the declared ISO country of production.",
    rejectionImpact:
      "Reversed axis order either fails range validation (when longitude exceeds +/-90 degrees) or silently maps a valid tropical farm onto incorrect coordinates, ruining deforestation screening and violating Article 9 accuracy.",
    legalBasis: "RFC 7946 Section 3.1.1 (WGS 84 [lon, lat] axis order) & Regulation (EU) 2023/1115, Article 9",
    whyItTriggers:
      "Human users and Google Maps display coordinates as 'latitude, longitude' (north/south first), whereas GeoJSON strictly mandates '[longitude, latitude]' (east/west first). Manual CSV conversions and custom scripts routinely swap the two columns.",
    supplierFixSteps: [
      "Verify the expected geographic range for your declared country of production (for example, Brazil, Indonesia, Cote d'Ivoire, or Finland each sit in well-defined latitude and longitude bands).",
      "Check column headers in the source spreadsheet carefully: confirm Longitude (X, East/West, -180 to +180) maps to the FIRST position in GeoJSON, and Latitude (Y, North/South, -90 to +90) maps to the SECOND position.",
      "Confirm hemisphere signs as well (South latitudes and West longitudes require a minus sign '-'; dropping '-' flips locations into the wrong hemisphere).",
      "Preview the corrected coordinates against an approved country boundary check to confirm every plot lands inside the declared country of production.",
      "Re-export cleanly as WGS 84 (EPSG:4326) GeoJSON and confirm no local projected coordinate system (like UTM meters) leaked in.",
    ],
    whatNotToDo: [
      "Do not swap axes blindly on an entire multi-country file if only one supplier worksheet had reversed columns.",
      "Do not forget minus signs on South American, southern African, or West African/Atlantic coordinates.",
    ],
    verificationChecklist: [
      "Every GeoJSON coordinate array follows strict [longitude, latitude] order.",
      "Latitude stays within -90 to +90 and Longitude stays within -180 to +180.",
      "Every plot falls geographically inside the declared ISO country of production.",
    ],
    relatedSlugs: ["low-precision-4-decimals", "mixed-country-risk-batch", "unclosed-polygon-ring"],
  },
  {
    slug: "payload-over-18-mib",
    code: "PAYLOAD_GT_18MIB",
    severity: "Batch split",
    tone: "pass",
    title: "TRACES NT GeoJSON Error: Payload Exceeds 18 MiB",
    shortTitle: "Payload Over 18 MiB",
    metaDescription:
      "How large cooperative EUDR GeoJSON files hit practical TRACES NT upload limits around 18 MiB and how suppliers organize clean child-DDS batches.",
    symptom:
      "A single combined FeatureCollection exceeds the practical TRACES NT uncompressed upload ceiling (~18 MiB safe working threshold), causing browser hangs, HTTP timeouts, or hard rejection errors.",
    rejectionImpact:
      "Large multi-cooperative harvest files cannot be uploaded in one shot. Repeated failed upload attempts waste brokerage hours ahead of container arrival and risk port demurrage.",
    legalBasis: "Implementing Regulation (EU) 2026/1565 (grouped child DDS references) & TRACES NT operational limits",
    whyItTriggers:
      "High-frequency GPS tracks with hundreds of redundant vertices per smallholder farm, combined with verbose repeating JSON metadata properties and pretty-printed whitespace across thousands of plots, push file sizes rapidly from 5 MiB past 25 to 60 MiB.",
    supplierFixSteps: [
      "Check whether redundant white space, unused legacy attribute columns (internal IDs, photo URLs, notes), or unneeded third-dimension elevation values are bloating the file.",
      "Keep only essential required properties per feature while preserving full plot traceability IDs in your internal archive.",
      "If the genuine cleaned geometry file still exceeds roughly 18 MiB uncompressed, divide the shipment logically into smaller compliant GeoJSON batch files by commodity, country risk tier, and cooperative or harvest lot.",
      "Coordinate with your EU operator so each child batch receives its own linked DDS submission under a shared shipment reference (groupReference workflow under Implementing Reg. (EU) 2026/1565).",
      "Keep a master manifest spreadsheet linking every plot ID, child file name, net mass share, and assigned TRACES NT DDS reference number.",
    ],
    whatNotToDo: [
      "Do not drop genuine farms or delete necessary boundary corners arbitrarily just to squeeze a single file under 18 MiB.",
      "Do not rely on extreme ZIP compression expecting TRACES NT to bypass uncompressed payload memory limits.",
    ],
    verificationChecklist: [
      "Each individual GeoJSON batch file stays comfortably at or below 18 MiB uncompressed.",
      "Every original valid plot appears exactly once across the split set (no accidental drops or duplicates).",
      "Split batches do not mix conflicting country risk tiers or separate commodities unnecessarily.",
    ],
    relatedSlugs: ["mixed-country-risk-batch", "6-decimal-truncation-collapse", "area-string-type"],
  },
  {
    slug: "mixed-country-risk-batch",
    code: "MIXED_RISK_TIER_BATCH",
    severity: "Review required",
    tone: "block",
    title: "TRACES NT GeoJSON Error: Mixed Country Risk Tiers",
    shortTitle: "Mixed Country Risk Batch",
    metaDescription:
      "Why mixing Low-Risk, Standard-Risk, and High-Risk origins in one EUDR DDS batch forfeits Article 13 simplified due diligence and how to separate shipments.",
    symptom:
      "A single GeoJSON batch combines production plots from countries benchmarked at different risk tiers under Implementing Regulation (EU) 2025/1093 (for example, Low-Risk plots mixed with Standard-Risk or High-Risk plots).",
    rejectionImpact:
      "While TRACES NT may technically ingest valid geometry from multiple countries, mixing risk tiers inside one DDS forfeits the Article 13 simplified due-diligence lane for the entire statement and pulls Low-Risk lots up into stricter Article 10/11 risk-mitigation and inspection floors (3% Standard, 9% High).",
    legalBasis: "Regulation (EU) 2023/1115, Articles 10, 11, and 13; Implementing Regulation (EU) 2025/1093",
    whyItTriggers:
      "Importers and traders often aggregate an entire month's purchase orders across multiple supplier countries into one consolidated export spreadsheet before generating a single GeoJSON upload.",
    supplierFixSteps: [
      "Tag every individual plot with its verified ISO 3166-1 alpha-2 country-of-production code (note: country of production, not transit port or export hub).",
      "Group incoming plots into separate batches aligned with the European Commission country benchmarking tiers under Implementing Regulation (EU) 2025/1093 (Low-Risk, Standard-Risk, High-Risk).",
      "Keep Low-Risk plots strictly isolated if your operator plans to apply Article 13 simplified due diligence (remembering that substantiated concerns override Article 13).",
      "Attach full Article 10 risk assessment and Article 11 mitigation documentation exclusively to Standard-Risk and High-Risk batches.",
      "Double-check that the country code declared in customs paperwork matches the plots contained in each separated batch file.",
    ],
    whatNotToDo: [
      "Do not label a shipment using the transshipment hub country (such as Singapore, Rotterdam, or Antwerp) instead of the actual harvest country.",
      "Do not bundle one High-Risk supplier farm inside a large Low-Risk annual statement without full risk assessment across the entire batch.",
    ],
    verificationChecklist: [
      "Every plot carries a verified ISO alpha-2 country-of-production code matching physical origin.",
      "Low-Risk batches contain zero Standard-Risk or High-Risk parcels.",
      "Each separated risk tier carries its corresponding due-diligence evidence file for 5-year retention.",
    ],
    relatedSlugs: ["payload-over-18-mib", "swapped-lat-lon", "area-string-type"],
  },
];

export const EUDR_ERRORS_MAP: Record<string, EudrErrorEntry> = Object.fromEntries(
  EUDR_ERRORS_DATA.map((entry) => [entry.slug, entry]),
);

export interface ComparisonRow {
  criterion: string;
  vendorValue: string;
  cronvisValue: string;
}

export interface CompetitorComparisonEntry {
  slug: string;
  vendorName: string;
  vendorDomain: string;
  vendorCategory: string;
  pricingSummary: string;
  title: string;
  metaDescription: string;
  heroSummary: string;
  trademarkDisclaimer: string;
  tableRows: ComparisonRow[];
  whenToChooseVendor: string[];
  whenToChooseCronvis: string[];
  neutralBottomLine: string;
  otherSlugs: string[];
}

export const COMPETITOR_COMPARISONS: readonly CompetitorComparisonEntry[] = [
  {
    slug: "liveeo-tradeaware-vs-self-hosted",
    vendorName: "LiveEO TradeAware",
    vendorDomain: "live-eo.com",
    vendorCategory: "Geospatial-First EUDR SaaS Platform",
    pricingSummary:
      "Publicly listed entry tiers (Free Lite tier for downstream DDS consumption; SME/Professional tier publicly listed around €3,990/yr on annual contract; Enterprise custom quote-based). Verify current rates directly with LiveEO.",
    title: "LiveEO TradeAware vs. Self-Hosted EUDR Portal",
    metaDescription:
      "Independent comparison of LiveEO TradeAware vs. Cronvis self-hosted EUDR portals: satellite monitoring vs. zero-upload ownership, pricing, and GDPR.",
    heroSummary:
      "LiveEO TradeAware is a satellite-monitoring-first SaaS platform designed for operators needing continuous geospatial deforestation alerts and legal review workflows. Cronvis builds owned, zero-upload browser intake portals deployed on your own domain for a one-time engineering fee.",
    trademarkDisclaimer:
      "LiveEO and TradeAware are trademarks of LiveEO GmbH. Cronvis is completely independent; no affiliation, partnership, sponsorship, or endorsement is implied. Public positioning reflects publicly accessible information as of December 2026; verify live pricing and features directly with the vendor.",
    tableRows: [
      {
        criterion: "Pricing & License Model",
        vendorValue: "SaaS subscription: Free Lite tier (downstream); SME/Professional ~€3,990/yr; Enterprise quote-based.",
        cronvisValue: "One-time engineering fee: €1,490 (Single), €3,200 (Dual EUDR+PPWR), €9,500 (Custom Multi-Workspace). €0 recurring rent.",
      },
      {
        criterion: "Satellite Deforestation Screening",
        vendorValue: "Core strength: proprietary radar/optical satellite change detection and plot-level risk alerts.",
        cronvisValue: "Not built in on static browser portals; prepares clean GeoJSON ready for downstream screening or satellite APIs.",
      },
      {
        criterion: "Data Residency During Intake",
        vendorValue: "Cloud-hosted multi-tenant SaaS; supplier plots uploaded to vendor cloud servers.",
        cronvisValue: "0 B uploaded on default static portals; parsing & geometry checks run in local browser memory.",
      },
      {
        criterion: "GDPR Art. 28 DPA Overhead",
        vendorValue: "Standard SaaS vendor DPA and sub-processor governance required.",
        cronvisValue: "No Cronvis sub-processor relationship on default static deployments on your domain.",
      },
      {
        criterion: "Source Code & IP Ownership",
        vendorValue: "Vendor-owned proprietary SaaS; access ends when subscription ends.",
        cronvisValue: "100% source code transferred to your firm upon full payment and staging acceptance.",
      },
      {
        criterion: "White-Label Consultancy Rollout",
        vendorValue: "Branded inside vendor workspace/product structure.",
        cronvisValue: "Hosted strictly on portal.yourfirm.eu with €0 per-client royalties (optional €750–€950 per extra standalone domain).",
      },
      {
        criterion: "PPWR Art. 16 & Annex VIII",
        vendorValue: "Focused primarily on EUDR deforestation compliance.",
        cronvisValue: "Optional bundled PPWR Art. 16 / Annex VIII module inside the €3,200 Dual-Module portal.",
      },
    ],
    whenToChooseVendor: [
      "You need continuous proprietary radar/satellite deforestation monitoring directly inside the platform rather than running screening separately.",
      "You are a downstream SME wanting a free Lite tier specifically for consuming upstream DDS reference numbers.",
      "You prefer vendor-managed cloud infrastructure, automated legal-review add-ons, and zero internal domain or static-hosting setup.",
      "You want turnkey TRACES filing automation handled inside a dedicated geospatial SaaS subscription.",
    ],
    whenToChooseCronvis: [
      "You are a compliance consultancy, customs broker, or EPR AR wanting a white-label intake workbench on your own domain with zero vendor logo.",
      "Suppliers resist creating SaaS logins or uploading sensitive farm plots and trade secrets to third-party cloud platforms.",
      "You handle both EUDR pre-flight validation and PPWR Art. 16 / Annex VIII packaging packs and prefer one fixed €3,200 asset.",
      "You want full source-code ownership over a 5-year EU audit horizon with no compounding annual seat or supplier fees.",
    ],
    neutralBottomLine:
      "The two tools can even sit side by side: many teams use a self-hosted pre-flight portal to scrub messy supplier GeoJSON locally with zero login friction, then pass clean <=18 MiB batches into satellite monitoring or TRACES NT platforms chosen by each end client.",
    otherSlugs: [
      "osapiens-vs-self-hosted",
      "coolset-vs-self-hosted",
      "kolum-ai-vs-self-hosted",
      "epoch-blue-vs-self-hosted",
      "specright-vs-self-hosted",
    ],
  },
  {
    slug: "osapiens-vs-self-hosted",
    vendorName: "osapiens HUB",
    vendorDomain: "osapiens.com",
    vendorCategory: "Enterprise Multi-Regulation ESG & Supply Chain Suite",
    pricingSummary:
      "Custom / quote-based enterprise pricing (no standard public self-serve list price; structured partner packages may be offered through associations such as PEFC). Confirm current pricing directly with osapiens.",
    title: "osapiens HUB vs. Self-Hosted EUDR & PPWR Portal",
    metaDescription:
      "Compare osapiens HUB enterprise compliance suites vs. Cronvis self-hosted EUDR/PPWR portals: SAP integration, modular breadth, TCO, and ownership.",
    heroSummary:
      "osapiens HUB is an enterprise-grade, multi-regulation backbone built around 25+ modules (including EUDR, CSRD, CSDDD, and CBAM) with deep SAP/ERP connectors. Cronvis builds focused, fixed-fee self-hosted intake portals for lean EU consultancies, brokers, and mid-sized importers.",
    trademarkDisclaimer:
      "osapiens and osapiens HUB are trademarks of osapiens Services GmbH. Cronvis is completely independent; no affiliation, partnership, sponsorship, or endorsement is implied. Public positioning reflects publicly accessible information as of December 2026; verify live pricing and features directly with the vendor.",
    tableRows: [
      {
        criterion: "Pricing & License Model",
        vendorValue: "Custom / quote-based annual SaaS scoped by modules, data volume, and enterprise entities.",
        cronvisValue: "Fixed one-time build: €1,490 (Single), €3,200 (Dual EUDR+PPWR), €9,500 (Custom Multi-Workspace). €0 recurring rent.",
      },
      {
        criterion: "Regulatory Breadth",
        vendorValue: "25+ enterprise ESG/compliance modules (EUDR, CSRD, CSDDD, CBAM, LkSG, supplier intelligence).",
        cronvisValue: "Focused specifically on EUDR GeoJSON pre-flight and PPWR Art. 16 / Annex VIII supplier packs.",
      },
      {
        criterion: "ERP & SAP Integration",
        vendorValue: "Deep native enterprise connectors, notably across SAP landscapes and automated workflows.",
        cronvisValue: "Clean CSV/JSON/GeoJSON export mappers for staging folders; custom EU-hosted integration in €9,500 tier.",
      },
      {
        criterion: "Deployment Speed",
        vendorValue: "Structured enterprise onboarding and integration project timelines.",
        cronvisValue: "5 business days (single module), 7–10 business days (dual-module), 3–4 weeks (multi-workspace app).",
      },
      {
        criterion: "Data Residency & DPA",
        vendorValue: "Multi-tenant cloud platform requiring enterprise vendor DPA and security review.",
        cronvisValue: "Browser-only static default with 0 B uploaded to vendor servers; zero Cronvis sub-processors.",
      },
      {
        criterion: "Source Code Ownership",
        vendorValue: "Proprietary SaaS platform.",
        cronvisValue: "100% custom source code handed over after payment and staging acceptance.",
      },
      {
        criterion: "Ideal Buyer Profile",
        vendorValue: "Large multinational groups needing one centralized ESG & ERP compliance OS.",
        cronvisValue: "Boutique EU consultancies, customs brokers, EPR ARs, and agile importers avoiding SaaS lock-in.",
      },
    ],
    whenToChooseVendor: [
      "You are a multinational group running SAP and consolidating EUDR alongside CSRD, CSDDD, LkSG, and CBAM inside one enterprise data model.",
      "You need automated supplier outreach campaigns across thousands of global entities with dedicated enterprise customer success.",
      "Your corporate IT policy mandates a single commercial enterprise SaaS vendor holding SOC/ISO certifications across dozens of compliance workflows.",
    ],
    whenToChooseCronvis: [
      "You only need fast, clean EUDR GeoJSON validation and/or PPWR Art. 16 supplier-pack generation without buying an enterprise ESG suite.",
      "You are a consultancy or customs broker whose SME clients balk at complex enterprise SaaS seats and login portals.",
      "You want predictable one-time capital expenditure (€1,490 / €3,200 / €9,500) rather than open-ended annual quote renewals.",
      "Privacy-sensitive suppliers refuse to upload raw plot polygons or packaging BOMs into a shared multi-tenant cloud.",
    ],
    neutralBottomLine:
      "If your organization already runs a broader enterprise ESG transformation centered on SAP, osapiens HUB is engineered for that exact scale. If you want an owned, zero-upload pre-flight layer live in 5 to 10 business days, a self-hosted portal removes unnecessary platform overhead.",
    otherSlugs: [
      "liveeo-tradeaware-vs-self-hosted",
      "coolset-vs-self-hosted",
      "kolum-ai-vs-self-hosted",
      "epoch-blue-vs-self-hosted",
      "specright-vs-self-hosted",
    ],
  },
  {
    slug: "coolset-vs-self-hosted",
    vendorName: "Coolset",
    vendorDomain: "coolset.com",
    vendorCategory: "Sustainability & ESG Compliance SaaS Platform",
    pricingSummary:
      "Custom / quote-based SaaS packaging with modular tiers (no public flat self-serve price list verified). Confirm current accelerator or SME package rates directly with Coolset.",
    title: "Coolset vs. Self-Hosted EUDR & PPWR Portal",
    metaDescription:
      "Honest comparison of Coolset sustainability SaaS vs. Cronvis self-hosted EUDR/PPWR portals covering pricing transparency, ESG scope, and data ownership.",
    heroSummary:
      "Coolset positions itself as a streamlined, sustainability-first SaaS platform helping SMEs and growing teams tackle EUDR alongside broader carbon accounting and CSRD workflows. Cronvis delivers single-purpose, self-hosted EUDR and PPWR intake portals owned outright by your firm.",
    trademarkDisclaimer:
      "Coolset is a trademark of Coolset B.V. (or its respective owner). Cronvis is completely independent; no affiliation, partnership, sponsorship, or endorsement is implied. Public positioning reflects publicly accessible information as of December 2026; verify live pricing and features directly with the vendor.",
    tableRows: [
      {
        criterion: "Pricing & License Model",
        vendorValue: "Custom / quote-based annual SaaS packages (modular pricing tailored by supplier pool and modules).",
        cronvisValue: "Published fixed one-time fees: €1,490 (Single), €3,200 (Dual EUDR+PPWR), €9,500 (Custom Multi-Workspace).",
      },
      {
        criterion: "Broader Carbon / ESG Suite",
        vendorValue: "Strong fit: connects EUDR workflows with GHG/carbon accounting and CSRD sustainability teams.",
        cronvisValue: "Deliberately scoped strictly to EUDR GeoJSON pre-flight and PPWR Art. 16 / Annex VIII packs.",
      },
      {
        criterion: "Onboarding Experience",
        vendorValue: "Guided plug-and-play SaaS onboarding (often positioned around rapid multi-week launches).",
        cronvisValue: "5–10 business days to staging URL + source handover on your own domain.",
      },
      {
        criterion: "Data Upload & Privacy",
        vendorValue: "Cloud SaaS database storing supplier records and filings under vendor DPA.",
        cronvisValue: "Zero-upload static default: supplier GeoJSON and BOMs remain in local browser RAM.",
      },
      {
        criterion: "Consultancy White-Labeling",
        vendorValue: "Multi-tenant vendor interface.",
        cronvisValue: "100% your brand, domain, and colors with €0 per-client royalties forever.",
      },
      {
        criterion: "Code Ownership & Exit",
        vendorValue: "Subscription-based software; ongoing license required for continued platform access.",
        cronvisValue: "Full source code owned outright; runs indefinitely on standard static hosting (€0–€5/mo).",
      },
    ],
    whenToChooseVendor: [
      "Your internal sustainability team wants EUDR inside the same cloud dashboard already managing corporate carbon footprints or CSRD reporting.",
      "You want guided cloud onboarding, built-in n-tier supplier questionnaires, and hosted filing dashboards managed by a SaaS team.",
      "You prefer not to host even a static frontend portal on your own domain.",
    ],
    whenToChooseCronvis: [
      "You do not need CSRD or carbon accounting software and want to avoid paying recurring SaaS rent solely for EUDR/PPWR intake.",
      "You advise multiple EU SME importers and want one owned portal under your firm's domain without per-client license escalators.",
      "You require verifiable 0 B vendor upload so suppliers share raw GPS plots and packaging specs without DPA or login friction.",
      "You value published upfront pricing and a 1-page SOW before committing to sales calls.",
    ],
    neutralBottomLine:
      "Coolset makes strong sense when a lean sustainability team wants unified ESG, carbon, and EUDR SaaS workflows in one place. Cronvis fits better when you want owned operational intake tooling with zero recurring subscription cost and maximum data confidentiality.",
    otherSlugs: [
      "liveeo-tradeaware-vs-self-hosted",
      "osapiens-vs-self-hosted",
      "kolum-ai-vs-self-hosted",
      "epoch-blue-vs-self-hosted",
      "specright-vs-self-hosted",
    ],
  },
  {
    slug: "kolum-ai-vs-self-hosted",
    vendorName: "Kolum (kolum.ai)",
    vendorDomain: "kolum.ai",
    vendorCategory: "AI Trade Compliance SaaS (CBAM, EUDR, PPWR)",
    pricingSummary:
      "Custom / quote-based B2B SaaS subscription (third-party software directories cite starting estimates around €2,500/yr; no fixed public self-serve table on kolum.ai). Confirm current pricing directly with Kolum.",
    title: "Kolum (kolum.ai) vs. Self-Hosted EUDR & PPWR Portal",
    metaDescription:
      "Compare Kolum (kolum.ai) multi-regulation trade compliance SaaS (CBAM, EUDR, PPWR) vs. Cronvis self-hosted fixed-fee portals.",
    heroSummary:
      "Kolum (kolum.ai) is an AI-driven trade compliance platform unifying EU CBAM, EUDR, and PPWR workflows inside one multi-tenant cloud suite. Cronvis focuses on custom, self-hosted EUDR and PPWR intake portals bought once with zero recurring license fees.",
    trademarkDisclaimer:
      "Kolum and kolum.ai are trademarks of their respective owner. Cronvis is completely independent; no affiliation, partnership, sponsorship, or endorsement is implied. Public positioning reflects publicly accessible information as of December 2026; verify live pricing and features directly with the vendor.",
    tableRows: [
      {
        criterion: "Pricing & License Model",
        vendorValue: "Quote-based annual SaaS subscription (directory listings cite ~€2,500/yr entry; confirm with vendor).",
        cronvisValue: "One-time fixed fee: €1,490 (Single), €3,200 (Dual EUDR+PPWR), €9,500 (Custom Multi-Workspace). €0 recurring rent.",
      },
      {
        criterion: "CBAM Module Coverage",
        vendorValue: "Core strength: dedicated CBAM trade-compliance automation alongside EUDR and PPWR.",
        cronvisValue: "CBAM is not included in standard €1,490 / €3,200 packs (scope separately under custom builds if needed).",
      },
      {
        criterion: "AI Automation & Supplier Chasing",
        vendorValue: "AI-first extraction, automated supplier data requests, and centralized risk dashboards.",
        cronvisValue: "Deterministic browser-side validation and draft pack generation; zero opaque AI black boxes altering GPS coordinates.",
      },
      {
        criterion: "Data Residency & Upload",
        vendorValue: "Cloud SaaS platform with supplier master data hosted on vendor infrastructure.",
        cronvisValue: "0 B uploaded on default static portals; local browser RAM processing protects supplier trade secrets.",
      },
      {
        criterion: "ERP / API Connectivity",
        vendorValue: "REST API and cloud integrations for continuous ERP data exchange.",
        cronvisValue: "Clean CSV/JSON/GeoJSON export packs; bespoke EU-hosted API integration scoped in the €9,500 tier.",
      },
      {
        criterion: "Ownership & Multi-Client Economics",
        vendorValue: "Vendor-hosted SaaS license billed annually.",
        cronvisValue: "100% source code ownership; unlimited staff and client submissions on your domain with €0 royalties.",
      },
    ],
    whenToChooseVendor: [
      "Your business actively imports CBAM-covered goods (steel, aluminium, cement, fertilizers) alongside EUDR and PPWR and wants one cloud hub for all three.",
      "You want AI-assisted document parsing and automated cloud email follow-ups to chase dozens of overseas factories.",
      "You need ongoing managed cloud dashboards and REST API sync into an existing ERP without owning frontend code.",
    ],
    whenToChooseCronvis: [
      "You need strict deterministic precision checks (never probabilistic AI rewriting) for EUDR WGS 84 geolocation and PPWR Art. 16 drafts.",
      "You do not need CBAM tooling and want a fixed one-time €1,490 or €3,200 EUDR/PPWR asset instead of compounding yearly SaaS bills.",
      "Your firm requires white-label ownership under your own domain so clients see your brand and zero third-party vendor logins.",
      "You want fast DPO sign-off with zero vendor sub-processor relationship on static builds.",
    ],
    neutralBottomLine:
      "Kolum is a compelling SaaS option for importers juggling CBAM, EUDR, and PPWR together inside one automated cloud suite. Cronvis wins when deterministic zero-upload control, brand ownership, and one-time capital cost outweigh multi-regulation SaaS automation.",
    otherSlugs: [
      "liveeo-tradeaware-vs-self-hosted",
      "osapiens-vs-self-hosted",
      "coolset-vs-self-hosted",
      "epoch-blue-vs-self-hosted",
      "specright-vs-self-hosted",
    ],
  },
  {
    slug: "epoch-blue-vs-self-hosted",
    vendorName: "Epoch Blue",
    vendorDomain: "epoch.blue",
    vendorCategory: "AI-Native Supply Chain Intelligence SaaS",
    pricingSummary:
      "Self-serve entry options alongside custom enterprise quote-based pricing (no verified flat public price matrix; confirm current pricing directly with Epoch Blue).",
    title: "Epoch Blue vs. Self-Hosted EUDR & PPWR Portal",
    metaDescription:
      "Compare Epoch Blue AI-native geospatial compliance SaaS vs. Cronvis deterministic self-hosted EUDR and PPWR portals: privacy, control, and pricing.",
    heroSummary:
      "Epoch Blue emphasizes AI-native supply chain intelligence, agentic workflows, and geospatial plot detection to cut manual questionnaire overhead. Cronvis takes the opposite engineering approach: deterministic, zero-upload, self-hosted portals with 100% client source ownership.",
    trademarkDisclaimer:
      "Epoch Blue is a trademark of its respective owner. Cronvis is completely independent; no affiliation, partnership, sponsorship, or endorsement is implied. Public positioning reflects publicly accessible information as of December 2026; verify live pricing and features directly with the vendor.",
    tableRows: [
      {
        criterion: "Pricing & License Model",
        vendorValue: "Flexible self-serve options plus enterprise custom quotes (verify live tier pricing with vendor).",
        cronvisValue: "Transparent fixed one-time pricing: €1,490 (Single), €3,200 (Dual EUDR+PPWR), €9,500 (Custom Multi-Workspace).",
      },
      {
        criterion: "Core Technical Philosophy",
        vendorValue: "AI-native automation, LLM-assisted data structuring, and geospatial plot intelligence.",
        cronvisValue: "Deterministic browser-side validation rules; transparent audit trail with zero AI guesswork on coordinates.",
      },
      {
        criterion: "Supplier Data Exposure",
        vendorValue: "Data processed inside cloud AI and SaaS infrastructure subject to vendor DPA/terms.",
        cronvisValue: "0 B uploaded to vendor servers on default static builds; supplier files never leave browser RAM.",
      },
      {
        criterion: "Geospatial Plot Detection",
        vendorValue: "Positions automated geospatial AI research and plot-detection workflows.",
        cronvisValue: "Validates supplier-supplied WGS 84 files accurately without fabricating or inferring missing boundaries.",
      },
      {
        criterion: "Code Ownership & Lock-In",
        vendorValue: "Proprietary cloud platform; access stops when subscription terminates.",
        cronvisValue: "100% source code ownership transferred to your firm; inspectable by any internal engineer.",
      },
      {
        criterion: "PPWR Packaging Module",
        vendorValue: "Centered primarily on AI-driven supply chain & EUDR sustainability intelligence.",
        cronvisValue: "Native PPWR Art. 16 & Annex VIII draft pack module included in €3,200 Dual-Module tier.",
      },
    ],
    whenToChooseVendor: [
      "You have unstructured legacy supplier documents (PDFs, emails, mixed reports) and want AI-assisted extraction to save manual triage hours.",
      "You want vendor-managed geospatial AI monitoring rather than purely validating supplier-delivered coordinates.",
      "You prefer a cloud self-serve SaaS tool with ongoing model upgrades instead of hosting your own static web app.",
    ],
    whenToChooseCronvis: [
      "Your legal or DPO policy prohibits feeding confidential supplier coordinates, trade secrets, or BOMs into third-party AI cloud platforms.",
      "You want strictly deterministic, explainable validation (refusing to guess or pad missing coordinate digits) ready for Article 25 scrutiny.",
      "You prefer owning white-label source code once (€1,490 / €3,200 / €9,500) rather than paying recurring SaaS fees.",
      "You also need PPWR Art. 16 & Annex VIII packaging documentation inside the same owned workbench.",
    ],
    neutralBottomLine:
      "AI-native SaaS tools like Epoch Blue aim to automate messy upstream research at cloud scale. Self-hosted deterministic portals like Cronvis trade automated AI inference for zero-upload confidentiality, legal explainability, and permanent code ownership.",
    otherSlugs: [
      "liveeo-tradeaware-vs-self-hosted",
      "osapiens-vs-self-hosted",
      "coolset-vs-self-hosted",
      "kolum-ai-vs-self-hosted",
      "specright-vs-self-hosted",
    ],
  },
  {
    slug: "specright-vs-self-hosted",
    vendorName: "Specright",
    vendorDomain: "specright.com",
    vendorCategory: "Enterprise Specification Management & PLM Platform",
    pricingSummary:
      "Custom / quote-based enterprise tiers (Foundations, Plus, and Enterprise; no public flat list price). Confirm current enterprise licensing directly with Specright.",
    title: "Specright vs. Self-Hosted EUDR & PPWR Portal",
    metaDescription:
      "Compare Specright enterprise PLM and specification data management vs. Cronvis lightweight self-hosted PPWR and EUDR portals for EU firms.",
    heroSummary:
      "Specright is an enterprise Specification Data Management and modern PLM platform tailored to large CPG, food and beverage, and industrial manufacturers managing deep Bills of Materials (BOMs). Cronvis delivers fast, owned EUDR and PPWR intake portals without a multi-quarter PLM rollout.",
    trademarkDisclaimer:
      "Specright is a trademark of Specright, Inc. Cronvis is completely independent; no affiliation, partnership, sponsorship, or endorsement is implied. Public positioning reflects publicly accessible information as of December 2026; verify live pricing and features directly with the vendor.",
    tableRows: [
      {
        criterion: "Pricing & License Model",
        vendorValue: "Enterprise quote-based SaaS tiers (Foundations, Plus, Enterprise) scaled to PLM seats and specs.",
        cronvisValue: "Fixed one-time engineering fee: €1,490 (Single), €3,200 (Dual EUDR+PPWR), €9,500 (Custom Multi-Workspace).",
      },
      {
        criterion: "Full PLM / Spec Management",
        vendorValue: "Core strength: single source of truth across thousands of SKUs, formulas, specs, and packaging BOMs.",
        cronvisValue: "Not a PLM replacement; focused specifically on intake validation and draft PPWR Art. 16 / EUDR packs.",
      },
      {
        criterion: "Time to Live Portal",
        vendorValue: "Enterprise PLM implementation and data-migration project schedule.",
        cronvisValue: "5–10 business days for single/dual static portals; 3–4 weeks for custom EU multi-workspace app.",
      },
      {
        criterion: "Data Residency & Supplier Friction",
        vendorValue: "Centralized cloud PLM requiring supplier network onboarding and corporate security reviews.",
        cronvisValue: "Zero supplier login walls and 0 B uploaded on default static portals deployed on your domain.",
      },
      {
        criterion: "EU Statutory Framing",
        vendorValue: "Global specification management with sustainability, packaging, and EPR reporting capabilities.",
        cronvisValue: "Purpose-built for EU Reg. (EU) 2023/1115 (EUDR) and Reg. (EU) 2025/40 (PPWR Art. 16 / Annex VIII).",
      },
      {
        criterion: "Source Code & IP Ownership",
        vendorValue: "Proprietary enterprise SaaS.",
        cronvisValue: "100% source code ownership transferred after full payment and staging acceptance.",
      },
    ],
    whenToChooseVendor: [
      "You are a large CPG, retail, or food and beverage manufacturer replacing fragmented CAD/Excel specs across engineering, quality, and procurement teams.",
      "You need enterprise PLM change-control, formula management, and multi-region EPR/packaging specs far beyond EU intake portals.",
      "You have dedicated enterprise implementation budget and internal PLM administrators.",
    ],
    whenToChooseCronvis: [
      "You need EU-specific EUDR pre-flight and PPWR Art. 16 / Annex VIII supplier packs right now without launching a full PLM transformation.",
      "You are a boutique consultancy, EPR Authorised Representative, or customs broker serving multiple SME clients with varying ERPs.",
      "You want predictable one-time ownership (€1,490 / €3,200 / €9,500) and zero ongoing per-seat PLM fees.",
      "Suppliers prefer a fast, zero-login browser form under your firm's domain over joining an enterprise supplier network.",
    ],
    neutralBottomLine:
      "Specright solves enterprise-wide specification governance for large manufacturers. For compliance advisors, brokers, and SME importers who need focused EU EUDR and PPWR intake tools deployed in days rather than quarters, a self-hosted portal is dramatically leaner.",
    otherSlugs: [
      "liveeo-tradeaware-vs-self-hosted",
      "osapiens-vs-self-hosted",
      "coolset-vs-self-hosted",
      "kolum-ai-vs-self-hosted",
      "epoch-blue-vs-self-hosted",
    ],
  },
];

export const COMPETITOR_COMPARISONS_MAP: Record<string, CompetitorComparisonEntry> =
  Object.fromEntries(COMPETITOR_COMPARISONS.map((entry) => [entry.slug, entry]));
