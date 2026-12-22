import { BookOpen, ChevronDown, ExternalLink } from "lucide-react";

export type RegulatorySourcesDomain = "eudr" | "ppwr" | "both";

export interface RegulatorySourcesDrawerProps {
  domain: RegulatorySourcesDomain;
}

interface SourceEntry {
  citation: string;
  description: string;
  href: string;
  badge?: string;
}

const EUDR_LEGAL_SOURCES: readonly SourceEntry[] = [
  {
    citation: "Reg (EU) 2023/1115",
    description: "EU Deforestation Regulation (EUDR): core framework.",
    href: "https://eur-lex.europa.eu/eli/reg/2023/1115/oj/eng",
    badge: "EUR-Lex ELI",
  },
  {
    citation: "Implementing Reg (EU) 2025/1093",
    description:
      "Country benchmarking list (low and high risk; standard risk by default).",
    href: "https://eur-lex.europa.eu/eli/reg_impl/2025/1093/oj/eng",
    badge: "EUR-Lex ELI",
  },
  {
    citation: "Reg (EU) 2025/2650",
    description:
      "2025 EUDR amendment: application dates, downstream simplifications, and Art. 4a MSPO declarations.",
    href: "https://eur-lex.europa.eu/eli/reg/2025/2650/oj/eng",
    badge: "EUR-Lex ELI",
  },
  {
    citation: "Implementing Reg (EU) 2026/1565",
    description:
      "Information system (TRACES NT) rules: DDS grouping, MSPO support, and outage contingency.",
    href: "https://eur-lex.europa.eu/eli/reg_impl/2026/1565/oj/eng",
    badge: "EUR-Lex ELI",
  },
  {
    citation: "Delegated Reg (EU) 2026/2102",
    description:
      "Annex I scope updates: removals from Sep 2026; newly added products apply 30 Dec 2027.",
    href: "https://eur-lex.europa.eu/eli/reg_del/2026/2102/oj/eng",
    badge: "EUR-Lex ELI",
  },
  {
    citation: "Dir (EU) 2024/1203",
    description:
      "Environmental Crime Directive: criminal-law framework covering qualifying intentional EUDR breaches.",
    href: "https://eur-lex.europa.eu/eli/dir/2024/1203/oj/eng",
    badge: "EUR-Lex ELI",
  },
];

const EUDR_REFERENCE_TOOLS: readonly SourceEntry[] = [
  {
    citation: "Open Foris Whisp (FAO)",
    description:
      "Non-binding technical/satellite reference tool for plot-level deforestation risk screening around the 31 Dec 2020 cutoff.",
    href: "https://whisp.openforis.org/",
    badge: "Non-binding tool",
  },
  {
    citation: "JRC EU Forest Observatory",
    description:
      "Non-binding technical/satellite reference tool hosting the 2020 Global Forest Cover (GFC 2020) baseline; carries no standalone legal value.",
    href: "https://forest-observatory.ec.europa.eu/forest",
    badge: "Non-binding tool",
  },
];

const PPWR_LEGAL_SOURCES: readonly SourceEntry[] = [
  {
    citation: "Reg (EU) 2025/40",
    description:
      "Packaging and Packaging Waste Regulation (PPWR), repealing Directive 94/62/EC.",
    href: "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
    badge: "EUR-Lex ELI",
  },
  {
    citation: "Reg (EC) No 1935/2004",
    description:
      "Framework regulation on materials and articles intended to come into contact with food.",
    href: "https://eur-lex.europa.eu/eli/reg/2004/1935/oj/eng",
    badge: "EUR-Lex ELI",
  },
  {
    citation: "Reg (EU) No 10/2011",
    description:
      "Plastic materials and articles intended to come into contact with food.",
    href: "https://eur-lex.europa.eu/eli/reg/2011/10/oj/eng",
    badge: "EUR-Lex ELI",
  },
  {
    citation: "Reg (EU) 2025/351",
    description:
      "Amends Reg (EU) No 10/2011, Reg (EU) 2022/1616, and Reg (EC) No 2023/2006 on plastic FCM quality and purity.",
    href: "https://eur-lex.europa.eu/eli/reg/2025/351/oj/eng",
    badge: "EUR-Lex ELI",
  },
  {
    citation: "Reg (EC) No 1223/2009",
    description: "Cosmetic products regulation (recast).",
    href: "https://eur-lex.europa.eu/eli/reg/2009/1223/oj/eng",
    badge: "EUR-Lex ELI",
  },
  {
    citation: "Reg (EU) 2024/2462",
    description:
      "REACH Annex XVII Entry 79 restriction on PFHxA, its salts, and PFHxA-related substances.",
    href: "https://eur-lex.europa.eu/eli/reg/2024/2462/oj/eng",
    badge: "EUR-Lex ELI",
  },
  {
    citation: "Decision 2001/171/EC",
    description:
      "Conditions for a heavy-metal concentration derogation for glass packaging.",
    href: "https://eur-lex.europa.eu/eli/dec/2001/171/oj/eng",
    badge: "EUR-Lex ELI",
  },
  {
    citation: "Decision 2009/292/EC",
    description:
      "Conditions for a heavy-metal concentration derogation for plastic crates and plastic pallets.",
    href: "https://eur-lex.europa.eu/eli/dec/2009/292/oj/eng",
    badge: "EUR-Lex ELI",
  },
  {
    citation: "OJ C/2026/3084",
    description:
      "Commission Notice: non-binding interpretative guidance on Reg (EU) 2025/40 (PPWR), published 10 Jun 2026.",
    href: "https://eur-lex.europa.eu/eli/C/2026/3084/oj/eng",
    badge: "Non-binding notice",
  },
];

function SourceList({
  heading,
  items,
  tone = "neutral",
}: {
  heading: string;
  items: readonly SourceEntry[];
  tone?: "neutral" | "tool";
}) {
  return (
    <div className="space-y-2.5">
      <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-brass">
        {heading}
      </h3>
      <ul className="grid gap-2 sm:grid-cols-2">
        {items.map((item) => {
          const isNonBinding =
            tone === "tool" || Boolean(item.badge?.startsWith("Non-binding"));
          return (
            <li key={item.href}>
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-full flex-col justify-between gap-1.5 rounded-sm border border-rule-subtle bg-paper/55 p-3 transition-colors hover:border-rule-strong hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-accent">
                    {item.citation}
                  </span>
                  <ExternalLink
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-muted"
                    aria-hidden="true"
                  />
                </div>
                <p className="text-[11px] leading-relaxed text-ink-secondary">
                  {item.description}
                </p>
                {item.badge && (
                  <span
                    className={
                      isNonBinding
                        ? "mt-0.5 inline-flex w-fit rounded-sm border border-status-fix-border bg-status-fix-bg px-1.5 py-0.5 font-mono text-[10px] font-medium text-status-fix"
                        : "mt-0.5 inline-flex w-fit rounded-sm border border-rule bg-sheet px-1.5 py-0.5 font-mono text-[10px] font-medium text-ink-muted"
                    }
                  >
                    {item.badge}
                  </span>
                )}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function RegulatorySourcesDrawer({
  domain,
}: RegulatorySourcesDrawerProps) {
  const showEudr = domain === "eudr" || domain === "both";
  const showPpwr = domain === "ppwr" || domain === "both";

  const totalCount =
    (showEudr ? EUDR_LEGAL_SOURCES.length + EUDR_REFERENCE_TOOLS.length : 0) +
    (showPpwr ? PPWR_LEGAL_SOURCES.length : 0);

  const summaryTitle =
    domain === "eudr"
      ? "EUDR Primary Legal Sources & Reference Tools"
      : domain === "ppwr"
        ? "PPWR & Packaging / FCM Primary Legal Sources"
        : "EUDR & PPWR Primary Legal Sources & Reference Tools";

  return (
    <details className="group cv-details-smooth rounded-sm border border-rule bg-sheet text-xs text-ink-secondary print:hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-medium text-ink transition-colors hover:bg-paper/70 motion-reduce:transition-none [&::-webkit-details-marker]:hidden">
        <span className="flex flex-wrap items-center gap-2">
          <BookOpen
            className="h-4 w-4 shrink-0 text-accent"
            aria-hidden="true"
          />
          <span>{summaryTitle}</span>
          <span className="rounded-sm border border-rule bg-paper px-2 py-0.5 font-mono text-[10px] tabular-nums text-ink-muted">
            {totalCount} {totalCount === 1 ? "source" : "sources"}
          </span>
        </span>
        <ChevronDown
          className="h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150 group-open:rotate-180 motion-reduce:transition-none"
          aria-hidden="true"
        />
      </summary>

      <div className="space-y-4 border-t border-rule px-4 py-4">
        <p className="text-[11px] leading-relaxed text-ink-muted">
          Official Journal (OJ) links open externally in a new tab; no data is
          sent by this preview. Always verify the latest consolidated text on
          EUR-Lex and consult qualified counsel for binding legal decisions.
        </p>

        {showEudr && (
          <>
            <SourceList
              heading="01 · EUDR: Primary EU Legal Acts (EUR-Lex)"
              items={EUDR_LEGAL_SOURCES}
            />
            <SourceList
              heading="02 · EUDR: Non-Binding Technical & Satellite Reference Tools"
              items={EUDR_REFERENCE_TOOLS}
              tone="tool"
            />
          </>
        )}

        {showPpwr && (
          <SourceList
            heading={`${showEudr ? "03" : "01"} · PPWR, Food-Contact & Cosmetics: EU Legal Acts & Guidance`}
            items={PPWR_LEGAL_SOURCES}
          />
        )}
      </div>
    </details>
  );
}
