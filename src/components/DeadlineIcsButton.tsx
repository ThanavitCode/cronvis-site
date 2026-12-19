"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarPlus, Check } from "lucide-react";

interface IcsMilestone {
  uid: string;
  startDate: string;
  endDate: string;
  summary: string;
  description: string;
  categories: string;
}

const DTSTAMP = "20261218T000000Z";
const ICS_FILENAME = "cronvis-eudr-ppwr-deadlines-2026-2030.ics";

const ICS_MILESTONES: readonly IcsMilestone[] = [
  {
    uid: "ppwr-20260812-general@cronvis.com",
    startDate: "20260812",
    endDate: "20260813",
    summary: "PPWR General Application (Reg. (EU) 2025/40)",
    description:
      "Art. 5(5) & Art. 67: Food-contact PFAS limits (<25 ppb single, <250 ppb sum, <50 ppm total incl. polymers), Art. 5(4) heavy-metals cap (<=100 mg/kg), Annex VII technical files, and Annex VIII Declarations of Conformity apply across all 27 EU Member States.",
    categories: "PPWR,EU Compliance",
  },
  {
    uid: "eudr-20261230-wave1@cronvis.com",
    startDate: "20261230",
    endDate: "20261231",
    summary: "EUDR Main Wave 1 Application (Reg. (EU) 2025/2650)",
    description:
      "Reg. (EU) 2023/1115 as amended by Reg. (EU) 2025/2650: Main enforcement date for medium and large operators, downstream operators, traders, and micro/small timber operators previously under the EUTR (no soft grace period).",
    categories: "EUDR,EU Compliance",
  },
  {
    uid: "ppwr-20270212-penalties-artwork@cronvis.com",
    startDate: "20270212",
    endDate: "20270213",
    summary: "PPWR Penalties & Art. 12(9) Artwork Cutoff (Reg. (EU) 2025/40)",
    description:
      "Art. 12(9) & Art. 68: National Member State penalty regimes apply; standalone printed voluntary EPR-scheme symbols end on new packaging (open digital carrier / QR only if used with a valid PRO license).",
    categories: "PPWR,EU Compliance",
  },
  {
    uid: "eudr-20270630-sme@cronvis.com",
    startDate: "20270630",
    endDate: "20270701",
    summary: "EUDR Micro & Small Non-EUTR Enterprises (Art. 38(3))",
    description:
      "Reg. (EU) 2025/2650 / Art. 38(3): Deferred application date for natural persons and micro/small enterprises established on or before 31 Dec 2024 covering non-EUTR commodities.",
    categories: "EUDR,EU Compliance",
  },
  {
    uid: "eudr-20271230-annex1-additions@cronvis.com",
    startDate: "20271230",
    endDate: "20271231",
    summary: "EUDR Annex I Additions Enforceable (Delegated Reg. (EU) 2026/2102)",
    description:
      "Delegated Reg. (EU) 2026/2102: Newly added Annex I products enter application, including soluble coffee (CN 2101 11 00), frozen cattle tongues (ex 0206 21 00), and 16 additional oil-palm derivative codes.",
    categories: "EUDR,EU Compliance",
  },
  {
    uid: "ppwr-20300101-circularity@cronvis.com",
    startDate: "20300101",
    endDate: "20300102",
    summary: "PPWR Recyclability, PCR & 50% Empty-Space Cap (Art. 6, 7 & 24)",
    description:
      "Reg. (EU) 2025/40 Art. 6, 7 & 24: Mandatory recyclability performance grades (A/B/C), minimum recycled plastic content (PCR) targets, and the 50% empty-space ceiling for grouped, transport, and e-commerce packaging.",
    categories: "PPWR,EU Compliance",
  },
];

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

function foldIcsLine(line: string): string {
  // RFC 5545 Section 3.1: fold lines longer than 75 octets using CRLF + single space
  if (line.length <= 75) return line;
  const parts: string[] = [];
  let cursor = 0;
  while (cursor < line.length) {
    const limit = cursor === 0 ? 75 : 74;
    parts.push((cursor === 0 ? "" : " ") + line.slice(cursor, cursor + limit));
    cursor += limit;
  }
  return parts.join("\r\n");
}

function buildDeadlinesIcs(): string {
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Cronvis//EUDR and PPWR Statutory Deadlines 2026-2030//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:EU EUDR & PPWR Statutory Deadlines (2026-2030)",
  ];

  for (const item of ICS_MILESTONES) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${item.uid}`,
      `DTSTAMP:${DTSTAMP}`,
      `DTSTART;VALUE=DATE:${item.startDate}`,
      `DTEND;VALUE=DATE:${item.endDate}`,
      `SUMMARY:${escapeIcsText(item.summary)}`,
      `DESCRIPTION:${escapeIcsText(item.description)}`,
      `CATEGORIES:${item.categories}`,
      "STATUS:CONFIRMED",
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
    );
  }

  lines.push("END:VCALENDAR");
  return `${lines.map(foldIcsLine).join("\r\n")}\r\n`;
}

export function DeadlineIcsButton() {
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
    const ics = buildDeadlinesIcs();
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = ICS_FILENAME;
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
      className="no-print inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-rule-strong bg-sheet px-3 py-1.5 font-mono text-[11px] font-semibold text-ink transition-colors hover:bg-recessed motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
    >
      {downloaded ? (
        <Check className="h-3.5 w-3.5 shrink-0 text-status-pass" aria-hidden="true" />
      ) : (
        <CalendarPlus className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
      )}
      <span>
        {downloaded ? "Downloaded" : "Download 2026–2030 .ics Calendar"}
      </span>
    </button>
  );
}
