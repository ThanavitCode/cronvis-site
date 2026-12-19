import type { FaqItem } from "@/components/FaqAccordion";

export const EUDR_FAQS: FaqItem[] = [
  {
    question: "What is the EUDR?",
    answer:
      "The EU Deforestation Regulation, Regulation (EU) 2023/1115 (entered into force 29 June 2023, updated by Regulation (EU) 2025/2650 and Delegated Regulation (EU) 2026/2102), requires relevant commodities and derived products placed on the EU market or exported from the EU to be deforestation-free after the 31 December 2020 land cutoff (Art. 2(13)), legally produced under producer-country laws, and covered by a Due Diligence Statement (DDS) or qualifying simplified declaration.",
  },
  {
    question: "Which products are affected by the EUDR?",
    answer:
      "Seven core commodities (cattle, cocoa, coffee, oil palm, rubber, soya, and wood) plus derived Annex I products identified by CN/HS customs code (such as chocolate, roasted coffee, palm oil fractions, plywood, furniture, tyres, and Chapter 48 paper/paperboard). Under Regulation (EU) 2025/2650, printed books, newspapers, and other HS Chapter 49 printed matter are excluded, and 100% recycled waste fiber plus filled packaging solely protecting another product remain exempt. Delegated Regulation (EU) 2026/2102 also removed cattle leather and select vulcanized rubber belts while adding soluble coffee and select palm-oil derivatives from 30 December 2027.",
  },
  {
    question: "Who is affected by the EUDR?",
    answer:
      "Upstream operators placing covered goods on the EU market for the first time, or exporting them, hold primary duty to complete due diligence and file a DDS in TRACES NT. Under Regulation (EU) 2025/2650, downstream operators and traders no longer submit duplicate DDSs for inputs already covered upstream; they collect and retain upstream DDS reference numbers and maintain direct supplier/buyer records (non-SME downstream operators still register in the EUDR Information System). Qualifying micro and small primary operators in low-risk countries may submit a one-time simplified declaration under Article 4a (TARIC C717).",
  },
  {
    question: "When does the EUDR come into effect?",
    answer:
      "Under Regulation (EU) 2025/2650, hard statutory application dates apply with no soft grace period: 30 December 2026 for medium and large operators, downstream operators, and traders (plus micro/small timber operators previously under the EUTR); 30 June 2027 for qualifying micro and small enterprises for non-EUTR commodities; and 30 December 2027 for newly added Annex I products under Delegated Regulation (EU) 2026/2102 (soluble coffee and select palm-oil derivatives).",
  },
  {
    question: "What sanctions threaten in the event of non-compliance?",
    answer:
      "Article 25 requires EU Member States to enforce effective, proportionate, and dissuasive penalties: maximum fines for legal entities of at least 4% of total EU-wide annual turnover (raised where needed to exceed economic benefit), confiscation of non-qualifying products and transaction revenues, temporary exclusion for up to 12 months from public procurement and public funding, and temporary bans on placing or exporting covered goods in the EU. Serious intentional breaches can also carry criminal liability under Directive (EU) 2024/1203.",
  },
  {
    question: "How does the EUDR work in practice?",
    answer:
      "Operators follow three steps before customs release: (1) collect supply-chain data and exact WGS 84 geolocation (a coordinate point for plots up to 4 ha or cattle establishments, and a closed perimeter polygon for non-cattle plots above 4 ha); (2) run a risk assessment (Art. 10) guided by the EU country risk benchmarks under Implementing Regulation (EU) 2025/1093; and (3) mitigate any non-negligible risk to negligible (Art. 11) before submitting a DDS in TRACES NT (Implementing Regulation (EU) 2026/1565) to obtain a reference number (TARIC C716, or C717 for Art. 4a declarations) for customs.",
  },
  {
    question: "Does the EUDR also apply to goods produced in the EU?",
    answer:
      "Yes. The regulation is non-discriminatory and covers EU-produced timber, cattle, and soy placed on the EU market or exported on equal terms. Because all 27 EU Member States are benchmarked Low Risk under Implementing Regulation (EU) 2025/1093, domestic EU supply chains qualify for simplified due diligence (Art. 13), a 1% baseline authority check floor, and (for qualifying micro and small farmers or foresters) the one-time Article 4a declaration, while the 31 December 2020 deforestation cutoff and legality requirements still apply.",
  },
  {
    question: "Can one Due Diligence Statement cover multiple shipments?",
    answer:
      "Yes. Under European Commission EUDR FAQ guidance, a single DDS may cover multiple physical shipments or batches of the same relevant product over up to 1 year under one customs reference (C716), provided due diligence is already complete for every declared plot, total shipped quantities stay within declared volumes, and the operator accepts full legal responsibility. For bulked or mixed streams, 'declaration in excess' is permitted only when every plot in the declared pool has been verified deforestation-free and legal; Implementing Regulation (EU) 2026/1565 also enables grouping split plot files via a shared groupReference.",
  },
  {
    question: "What happens if there are substantiated concerns?",
    answer:
      "Under Article 31, any natural or legal person may submit objective, verifiable substantiated concerns of non-compliance to a national Competent Authority. Authorities must evaluate the submission promptly and impartially, carry out targeted checks or interim suspension measures where warranted, and inform the submitter of follow-up actions and reasons within 30 days (unless national law sets another timeframe). Substantiated concerns also override simplified Low-Risk due diligence under Article 13(2).",
  },
  {
    question:
      "Are certifications like FSC, PEFC, RSPO, or Rainforest Alliance enough?",
    answer:
      "No. There is no 'EUDR certificate' and no automatic green lane. Private certification and third-party verification schemes can serve as helpful supporting evidence during Article 10 risk assessment and mitigation, but they never replace plot-level WGS 84 geolocation, TRACES NT DDS filing, customs reference checks, or the operator’s own statutory liability.",
  },
  {
    question: "Who is implementing the EUDR?",
    answer:
      "Implementation is split between the EU and Member States: the European Commission manages policy, country benchmarking (Reg. 2025/1093), and the TRACES NT EUDR Information System (Reg. 2026/1565), while each Member State designates national Competent Authorities (such as the BLE in Germany and the NVWA in the Netherlands) to audit due-diligence systems, meet annual inspection floors (1% Low-Risk, 3% Standard-Risk, 9% High-Risk plus 9% volume), and apply penalties alongside national customs authorities checking C716/C717 references at EU borders.",
  },
];

export const PPWR_FAQS: FaqItem[] = [
  {
    question: "What is the PPWR?",
    answer:
      "The Packaging and Packaging Waste Regulation is Regulation (EU) 2025/40 (published 22 January 2025, entered into force 11 February 2025, and directly applicable across all 27 EU Member States since 12 August 2026, replacing Directive 94/62/EC). It establishes uniform EU-wide rules for packaging design, restricted substances, harmonized labeling, Extended Producer Responsibility (EPR), and declarations of conformity.",
  },
  {
    question: "Which packaging and products are covered?",
    answer:
      "The PPWR covers all packaging placed on the EU market regardless of material, including sales (primary), grouped (secondary), transport (tertiary), e-commerce, and service packaging, whether filled or empty and whether produced inside the EU or imported.",
  },
  {
    question:
      "Who is legally responsible: manufacturer, supplier, or importer?",
    answer:
      "The regulation separates three roles: Art. 3(1)(13) and Art. 15 own-brand manufacturers (including companies selling packaged goods under their own name or trademark), Art. 16 upstream packaging suppliers who must supply technical specifications and conformity inputs, and Art. 18 EU importers who must verify manufacturer conformity and assume manufacturer duties whenever they place packaging on the market under their own brand.",
  },
  {
    question: "When do the main PPWR deadlines take effect?",
    answer:
      "12 August 2026: general application (PFAS and heavy-metal limits, Annex VII technical files, and Annex VIII Declarations of Conformity). 12 February 2027: Member State penalty regimes take effect alongside the Art. 12(9) bar on standalone printed voluntary EPR symbols. 12 August 2028: harmonized EU sorting and material labels under Art. 12 (reusable packaging labels from February 2029). 1 January 2030: Art. 6 A/B/C recyclability grades, Art. 7 minimum recycled plastic content, Art. 24 50% empty-space cap, and Annex V single-use format bans.",
  },
  {
    question: "What penalties apply for non-compliance?",
    answer:
      "Under Article 68, there is no single EU-wide turnover percentage; each Member State must enact effective, proportionate, and dissuasive national penalties by 12 February 2027 (for example, national implementing frameworks such as Germany’s VerpackDG set administrative fines up to €200,000 plus confiscation of economic gains). Missing Annex VII or Annex VIII documentation also triggers Article 62 formal non-compliance, exposing packaging to immediate sales bans, market withdrawals, or recalls.",
  },
  {
    question:
      "What are the chemical limits, especially PFAS and heavy metals?",
    answer:
      "Enforceable since 12 August 2026: Article 5(4) caps lead, cadmium, mercury, and hexavalent chromium combined at ≤100 mg/kg (with targeted glass and closed-loop plastic crate/pallet derogations under Decisions 2001/171/EC and 2009/292/EC). Article 5(5) sets strict food-contact limits of <25 ppb per targeted PFAS, <250 ppb sum of targeted PFAS including precursor degradation, and <50 ppm (50 mg/kg) total PFAS including polymeric PFAS (with Commission notice OJ C/2026/3084 clarifying total fluorine screening). Non-food packaging such as cosmetics also faces REACH Entry 79 PFHxA restrictions under Regulation (EU) 2024/2462.",
  },
  {
    question:
      "What is the Annex VIII Declaration of Conformity, and does packaging need a CE mark?",
    answer:
      "Under Article 39 and Annex VIII, manufacturers sign an 8-point EU Declaration of Conformity backed by Annex VII technical files, kept for 5 years for single-use packaging or 10 years for reusable packaging and produced within 10 calendar days upon authority request (Art. 15). No CE marking applies (Recital 109), no Notified Body is required, no qualified electronic signature is mandated, and declarations are retained internally rather than filed in a central EU registry (Art. 39(5)).",
  },
  {
    question:
      "Can we still print the Green Dot or national EPR logos on packaging?",
    answer:
      "Displaying voluntary EPR symbols is optional across the EU and always requires an active trademark license from the national Producer Responsibility Organization (such as Duales System or CITEO). From 12 February 2027, Article 12(9) bars standalone printed voluntary EPR-scheme symbols on new packaging; scheme information may only be provided via a QR code or other open digital carrier.",
  },
  {
    question: "When does empty wood or paper packaging also trigger the EUDR?",
    answer:
      "Filled packaging used solely to support or protect another product inside, as well as packaging made from 100% recycled waste fiber (TARIC Y133), are exempt from the EUDR. By contrast, empty virgin wooden crates or pallets (CN 4415) and empty virgin paper or paperboard packaging (HS Chapter 48) placed on or exported from the EU market as standalone products are in EUDR scope.",
  },
  {
    question:
      "What do non-EU exporters and cross-border sellers need for EPR & Authorised Representatives?",
    answer:
      "Under Articles 44 and 45, producers selling packaged goods directly to end-users in an EU Member State where they are not established must register in that Member State’s EPR register and appoint an EPR Authorised Representative (Art. 17 / Art. 45) by written mandate. In standard B2B cross-border shipments, the EU importer normally carries destination-country EPR registration and reporting duties.",
  },
  {
    question: "Who enforces the PPWR?",
    answer:
      "Enforcement is led by designated national Market Surveillance Authorities and national EPR registries in each Member State (such as ZSVR / LUCID and regional authorities in Germany, CITEO / ADEME in France, and Verpact / ILT in the Netherlands) working alongside EU customs authorities and the European Commission.",
  },
];
