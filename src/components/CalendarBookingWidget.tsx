"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { ArrowRight, Check } from "lucide-react";
import { siteConfig } from "@/config/site";
import { CopyButton } from "@/components/CopyButton";
import type { BuiltCalendarInvite } from "@/lib/calendar-links";
import type { DirectEmailResult } from "@/lib/direct-email";

const fmt = (n: number) => n.toLocaleString("en-IE");
const SLOTS = ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"] as const;
const SERVER_DATE = "2026-12-23";
const SERVER_MIN_DATE = "2026-12-18";

const subscribeNoop = () => () => {};
const pad2 = (n: number) => String(n).padStart(2, "0");
const isoDate = (d: Date) =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

let cachedToday: string | null = null;
let cachedWeekday: string | null = null;

function getClientToday(): string {
  if (typeof window === "undefined") return SERVER_MIN_DATE;
  return (cachedToday ??= isoDate(new Date()));
}

function getClientWeekday(): string {
  if (typeof window === "undefined") return SERVER_DATE;
  if (cachedWeekday) return cachedWeekday;
  const d = new Date();
  d.setDate(d.getDate() + 1);
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
  return (cachedWeekday = isoDate(d));
}

function isEuDstDate(iso: string): boolean {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d || m < 3 || m > 10) return false;
  if (m > 3 && m < 10) return true;
  const lastSun = (mo: number) => {
    const dt = new Date(Date.UTC(y, mo + 1, 0));
    return dt.getUTCDate() - dt.getUTCDay();
  };
  return m === 3 ? d >= lastSun(2) : d < lastSun(9);
}

function hasClickId(): boolean {
  if (typeof window === "undefined") return false;
  const s = window.__cronvisAdAttr;
  const q = new URLSearchParams(window.location.search);
  for (const k of ["gclid", "gbraid", "wbraid"]) {
    if (s?.[k]?.trim() || q.get(k)?.trim()) return true;
    try {
      if (window.sessionStorage.getItem(k)?.trim()) return true;
    } catch {
      // Ignore storage access errors
    }
  }
  try {
    const raw = window.sessionStorage.getItem("cronvis_ad_attr");
    if (raw && /gclid|gbraid|wbraid/.test(raw)) return true;
  } catch {
    // Ignore storage access errors
  }
  return false;
}

const TOPICS = [
  "Free 3-Min File Teardown / Review (€0)",
  `Single-Module Portal (€${fmt(siteConfig.pricing.portal)})`,
  `Dual-Module Sovereign Portal (€${fmt(siteConfig.pricing.dualModule)})`,
  "Priority 48–72h Fast-Track Portal (€2,490 / €4,400)",
  "24h Emergency Batch Rescue (€950 EUDR / €1,490 PPWR)",
  `Custom Multi-Workspace EU Web App (€${fmt(siteConfig.pricing.customApp)})`,
] as const;

type TopicOption = (typeof TOPICS)[number];
type BookingMode = "teardown" | "call";

const MODES: readonly { id: BookingMode; label: string }[] = [
  { id: "teardown", label: "Free 3-Min File Teardown (No Call)" },
  { id: "call", label: "Live 15-Min Review Call" },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FIELD_WRAP = "flex min-w-0 flex-col gap-1 text-xs";
const FIELD_LABEL =
  "font-mono text-[10px] uppercase tracking-wider text-obsidian-muted";
const INPUT_BASE =
  "w-full rounded-sm border bg-obsidian px-3 py-2 text-xs text-obsidian-ink placeholder:text-obsidian-muted/70 focus-visible:border-obsidian-link focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link";
const CAL_LINK_CLS =
  "inline-flex items-center justify-between gap-2 rounded-sm border border-obsidian-rule bg-obsidian px-3 py-2 text-xs font-semibold text-obsidian-ink transition-colors hover:border-obsidian-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link";

export function CalendarBookingWidget() {
  const hasAdClick = useSyncExternalStore(
    subscribeNoop,
    hasClickId,
    () => false,
  );
  const defaultDate = useSyncExternalStore(
    subscribeNoop,
    getClientWeekday,
    () => SERVER_DATE,
  );
  const minDate = useSyncExternalStore(
    subscribeNoop,
    getClientToday,
    () => SERVER_MIN_DATE,
  );

  const [mode, setMode] = useState<BookingMode>("teardown");
  const [dateOverride, setDateOverride] = useState<string>("");
  const [timeCet, setTimeCet] = useState<string>("10:00");
  const [firmName, setFirmName] = useState<string>("");
  const [workEmail, setWorkEmail] = useState<string>("");
  const [topic, setTopic] = useState<TopicOption>(TOPICS[0]);
  const [fileNote, setFileNote] = useState<string>("");
  const [adConsent, setAdConsent] = useState<boolean>(false);
  const [icsDownloaded, setIcsDownloaded] = useState<boolean>(false);
  const [icsErr, setIcsErr] = useState("");
  const [hp, setHp] = useState("");
  const [sending, setSending] = useState<boolean>(false);
  const [emailError, setEmailError] = useState<string>("");
  const [submitResult, setSubmitResult] = useState<DirectEmailResult | null>(
    null,
  );
  const [calInvite, setCalInvite] = useState<BuiltCalendarInvite | null>(null);

  const downloadTimerRef = useRef<number | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const mountedRef = useRef<boolean>(true);
  const submittingRef = useRef(false);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (downloadTimerRef.current !== null) {
        window.clearTimeout(downloadTimerRef.current);
      }
    };
  }, []);

  const selectedDate = dateOverride || defaultDate;

  const schedule = useMemo(() => {
    const cleanFirm = firmName.trim();
    const cleanEmail = workEmail.trim();
    const cleanNote = fileNote.trim();
    const tzAbbr = isEuDstDate(selectedDate) ? "CEST" : "CET";
    const cetHour = timeCet.slice(0, 2);
    const slotLine = `${selectedDate} · ${cetHour}:00–${cetHour}:15 ${tzAbbr}`;
    const eventTitle = cleanFirm
      ? `Cronvis 15-Min Review: ${cleanFirm} (${topic})`
      : `Cronvis 15-Min Review: ${topic}`;

    const eventDetails = [
      `Topic: ${topic}`,
      `Firm: ${cleanFirm || "[Your firm name]"}`,
      ...(cleanEmail ? [`Work email: ${cleanEmail}`] : []),
      `Preferred slot: ${slotLine}`,
      `Host: ${siteConfig.brandName} Team (${siteConfig.email})`,
    ].join("\n");

    const mailSubject =
      mode === "teardown"
        ? `Free 3-Min File Teardown${cleanFirm ? `: ${cleanFirm}` : ""} (${topic})`
        : `15-Min Review Slot${cleanFirm ? `: ${cleanFirm}` : ""} (${selectedDate} ${timeCet} ${tzAbbr})`;

    const mailBody = [
      "Hi Cronvis team,",
      "",
      mode === "teardown"
        ? "Please send a free Annotated Teardown Pack (written findings + preview):"
        : `I'd like to confirm a 15-minute review slot (${slotLine}):`,
      `- Firm: ${cleanFirm || "[Your firm name]"}`,
      ...(cleanEmail ? [`- Work email: ${cleanEmail}`] : []),
      `- Topic: ${topic}`,
      ...(cleanNote ? [`- Context: ${cleanNote}`] : []),
    ].join("\n");

    const mailtoHref = `mailto:${siteConfig.email}?subject=${encodeURIComponent(
      mailSubject,
    )}&body=${encodeURIComponent(mailBody)}`;

    return {
      tzAbbr,
      slotLine,
      eventTitle,
      eventDetails,
      mailSubject,
      mailtoHref,
    };
  }, [fileNote, firmName, mode, selectedDate, timeCet, topic, workEmail]);

  function switchMode(next: BookingMode) {
    requestSeqRef.current += 1;
    submittingRef.current = false;
    setSending(false);
    setMode(next);
    setEmailError("");
    setIcsErr("");
    setSubmitResult(null);
    setCalInvite(null);
  }

  async function handleDownloadIcs() {
    if (!calInvite) return;
    setIcsErr("");
    try {
      const { downloadBookingIcs } = await import("@/lib/booking-ics");
      downloadBookingIcs({
        utcStart: calInvite.utcStart,
        utcEnd: calInvite.utcEnd,
        summary: schedule.eventTitle,
        description: schedule.eventDetails,
        organizerEmail: siteConfig.email,
        organizerName: `${siteConfig.brandName} Team`,
        filename: "cronvis-15min-review.ics",
      });
    } catch {
      if (mountedRef.current) setIcsErr("Could not download .ics file.");
      return;
    }

    if (!mountedRef.current) return;
    if (downloadTimerRef.current !== null) {
      window.clearTimeout(downloadTimerRef.current);
    }
    setIcsDownloaded(true);
    downloadTimerRef.current = window.setTimeout(() => {
      if (mountedRef.current) setIcsDownloaded(false);
      downloadTimerRef.current = null;
    }, 2500);
  }

  async function handleDirectSubmit() {
    if (submittingRef.current) return;
    const trimmedEmail = workEmail.trim();
    if (!EMAIL_RE.test(trimmedEmail)) {
      setEmailError(
        "Enter your work email so our team can reply with your teardown or call link.",
      );
      setSubmitResult(null);
      setCalInvite(null);
      emailInputRef.current?.focus();
      return;
    }

    submittingRef.current = true;
    const reqSeq = ++requestSeqRef.current;
    setEmailError("");
    setSubmitResult(null);
    setCalInvite(null);
    setSending(true);

    try {
      let builtInvite: BuiltCalendarInvite | null = null;
      const { submitDirectEmail } = await import("@/lib/direct-email");
      if (mode === "call") {
        const { buildCalendarInviteLinks } = await import("@/lib/calendar-links");
        builtInvite = buildCalendarInviteLinks({
          dateStr: selectedDate,
          timeCet,
          title: schedule.eventTitle,
          details: schedule.eventDetails,
          organizerEmail: siteConfig.email,
        });
      }

      const result = await submitDirectEmail({
        endpoint: siteConfig.formEndpoint,
        formType: "booking",
        subject: schedule.mailSubject,
        replyTo: trimmedEmail,
        adUserDataConsent: adConsent ? "Granted" : "Denied",
        honeypot: hp,
        fields: {
          "Request Mode":
            mode === "teardown"
              ? "Free 3-Min File Teardown (No Call)"
              : "Live 15-Min Review Call",
          Firm: firmName.trim() || "(Not provided)",
          "Work Email": trimmedEmail,
          Topic: topic,
          ...(mode === "teardown" && fileNote.trim()
            ? { "File Context": fileNote.trim() }
            : {}),
          ...(mode === "call" && builtInvite
            ? {
                "Preferred Slot": schedule.slotLine,
                "UTC Window": `${builtInvite.utcStart}/${builtInvite.utcEnd}`,
              }
            : {}),
        },
      });
      if (!mountedRef.current || reqSeq !== requestSeqRef.current) return;
      setSubmitResult(result);
      if (result.ok && builtInvite) {
        setCalInvite(builtInvite);
      }
    } catch {
      if (!mountedRef.current || reqSeq !== requestSeqRef.current) return;
      setSubmitResult({
        ok: false,
        message:
          "Could not send directly right now. Use Open in Email App or Copy Email below.",
      });
    } finally {
      if (reqSeq === requestSeqRef.current) {
        submittingRef.current = false;
        if (mountedRef.current) setSending(false);
      }
    }
  }

  return (
    <div className="min-w-0 rounded-sm border border-obsidian-rule bg-obsidian-raised p-5 text-obsidian-ink sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-obsidian-rule pb-3.5">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-brass-light">
          0 Cookies by Default · Reply in 1 Business Day
        </p>
        <span className="font-mono text-[11px] text-obsidian-muted">
          EU CET/CEST (Finland &amp; Thailand team)
        </span>
      </div>

      {/* 2-Tab Mode Switch */}
      <div
        role="tablist"
        aria-label="Review request format"
        className="mt-4 grid grid-cols-1 gap-1.5 rounded-sm border border-obsidian-rule bg-obsidian p-1 sm:grid-cols-2"
      >
        {MODES.map((m) => {
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => switchMode(m.id)}
              className={`cursor-pointer rounded-xs px-3 py-2 text-center font-mono text-[11px] font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link ${
                active
                  ? "bg-sheet text-ink"
                  : "text-obsidian-muted hover:text-obsidian-ink"
              }`}
            >
              {m.label}
            </button>
          );
        })}
      </div>

      <form
        noValidate
        aria-label="Direct review and teardown request"
        onSubmit={(e) => {
          e.preventDefault();
          void handleDirectSubmit();
        }}
      >
        <input type="text" name="website_url" value={hp} onChange={(e) => setHp(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr-only" />
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className={FIELD_WRAP}>
            <label htmlFor="booking-firm-name" className={FIELD_LABEL}>
              Company / Firm Name (Optional)
            </label>
            <input
              id="booking-firm-name"
              type="text"
              autoComplete="organization"
              maxLength={60}
              value={firmName}
              onChange={(e) => setFirmName(e.target.value)}
              placeholder="Company / Firm name"
              className={`${INPUT_BASE} border-obsidian-rule`}
            />
          </div>

          <div className={FIELD_WRAP}>
            <label htmlFor="booking-work-email" className={FIELD_LABEL}>
              Your Work Email
            </label>
            <input
              ref={emailInputRef}
              id="booking-work-email"
              type="email"
              autoComplete="email"
              inputMode="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={120}
              value={workEmail}
              onChange={(e) => {
                setWorkEmail(e.target.value);
                if (emailError) setEmailError("");
              }}
              placeholder="name@company.eu"
              aria-invalid={emailError ? "true" : "false"}
              aria-describedby={emailError ? "booking-email-error" : undefined}
              className={`cv-field-validated-dark ${INPUT_BASE} ${
                emailError ? "border-brass-light" : "border-obsidian-rule"
              }`}
            />
          </div>

          <div
            className={`${FIELD_WRAP} ${mode === "teardown" ? "sm:col-span-2" : ""}`}
          >
            <label htmlFor="booking-topic" className={FIELD_LABEL}>
              Review Topic
            </label>
            <select
              id="booking-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value as TopicOption)}
              className={`${INPUT_BASE} border-obsidian-rule`}
            >
              {TOPICS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {mode === "call" && (
            <div className={FIELD_WRAP}>
              <label htmlFor="booking-date" className={FIELD_LABEL}>
                Preferred Date
              </label>
              <input
                id="booking-date"
                type="date"
                value={selectedDate}
                min={minDate}
                onChange={(e) => setDateOverride(e.target.value)}
                className={`${INPUT_BASE} border-obsidian-rule font-mono [color-scheme:dark]`}
              />
            </div>
          )}

          {mode === "teardown" && (
            <div className={`${FIELD_WRAP} sm:col-span-2`}>
              <label htmlFor="booking-file-note" className={FIELD_LABEL}>
                What Should We Check? (Optional; Never Paste GPS/BOMs)
              </label>
              <input
                id="booking-file-note"
                type="text"
                maxLength={180}
                value={fileNote}
                onChange={(e) => setFileNote(e.target.value)}
                placeholder="e.g. TRACES NT 4-decimal errors, >18 MiB split, or PPWR Art. 16 pack"
                className={`${INPUT_BASE} border-obsidian-rule`}
              />
            </div>
          )}
        </div>

        {mode === "call" && (
          <div className="mt-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={FIELD_LABEL}>
                Select 15-Min Slot ({schedule.tzAbbr})
              </span>
              <span className="font-mono text-[10.5px] tabular-nums text-obsidian-link">
                {schedule.slotLine}
              </span>
            </div>

            <div
              role="group"
              aria-label="Preferred 15-minute CET time slot"
              className="grid grid-cols-2 gap-1.5 sm:grid-cols-4"
            >
              {SLOTS.map((cet) => {
                const active = timeCet === cet;
                return (
                  <button
                    key={cet}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTimeCet(cet)}
                    className={`cursor-pointer rounded-sm border px-2 py-2 text-center font-mono text-[11px] tabular-nums transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link ${
                      active
                        ? "border-sheet bg-sheet font-semibold text-ink"
                        : "border-obsidian-rule bg-obsidian text-obsidian-ink hover:border-obsidian-muted"
                    }`}
                  >
                    {cet} {schedule.tzAbbr}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {hasAdClick && (
          <label className="mt-4 flex cursor-pointer items-start gap-2 rounded-sm border border-obsidian-rule bg-obsidian px-3 py-2 text-[11px] leading-snug text-obsidian-muted">
            <input
              type="checkbox"
              checked={adConsent}
              onChange={(e) => setAdConsent(e.target.checked)}
              className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-brass-light"
            />
            <span>
              Optional (Art. 6(1)(a) GDPR): allow measuring this search-ad click
              (Ad Personalization stays Denied; 0 cookies by default).
            </span>
          </label>
        )}

        <div className="mt-4 space-y-2.5 border-t border-obsidian-rule pt-4">
          <button
            type="submit"
            disabled={sending}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-sheet px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-paper disabled:cursor-wait disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
          >
            <span>
              {sending
                ? "Sending request..."
                : mode === "teardown"
                  ? "Request Free 3-Min File Teardown"
                  : "Send Booking Request to Our Team"}
            </span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </button>

          {emailError && (
            <p
              id="booking-email-error"
              role="alert"
              className="rounded-sm border border-brass-light/50 bg-obsidian px-3 py-2 text-xs text-brass-light"
            >
              {emailError}
            </p>
          )}

          {submitResult && (
            <div
              role={submitResult.ok ? "status" : "alert"}
              className={`rounded-sm border px-3 py-2 text-xs leading-relaxed ${
                submitResult.ok
                  ? "border-status-pass-border bg-status-pass-bg text-status-pass"
                  : "border-status-block-border bg-status-block-bg text-status-block"
              }`}
            >
              {submitResult.ok
                ? mode === "teardown"
                  ? "Teardown request sent. Expect your Annotated Teardown Pack within 1 business day."
                  : "Booking request sent. Expect your video link within 1 business day, or save the tentative slot below."
                : submitResult.message}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={schedule.mailtoHref}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-sm border border-obsidian-rule bg-obsidian px-3 py-1.5 text-xs font-medium text-obsidian-ink transition-colors hover:border-obsidian-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link"
            >
              <span>Open in Email App</span>
              <ArrowRight
                className="h-3.5 w-3.5 shrink-0 text-obsidian-muted"
                aria-hidden="true"
              />
            </a>
            <CopyButton
              text={siteConfig.email}
              label="Copy Email"
              copiedLabel="Email copied"
              variant="dark"
            />
          </div>
        </div>
      </form>

      {submitResult?.ok && mode === "call" && calInvite && (
        <div className="mt-4 space-y-2 border-t border-obsidian-rule pt-4">
          <p className={FIELD_LABEL}>Add Tentative Slot to Your Calendar</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {[
              { label: "Google Calendar", href: calInvite.googleUrl },
              { label: "Outlook 365", href: calInvite.outlook365Url },
              { label: "Outlook.com", href: calInvite.outlookLiveUrl },
            ].map((c) => (
              <a
                key={c.label}
                href={c.href}
                target="_blank"
                rel="noopener noreferrer"
                className={CAL_LINK_CLS}
              >
                <span>{c.label}</span>
                <span aria-hidden="true" className="font-mono text-xs leading-none">
                  ↗
                </span>
              </a>
            ))}

            <button
              type="button"
              onClick={() => void handleDownloadIcs()}
              className={`${CAL_LINK_CLS} cursor-pointer`}
            >
              <span>
                {icsDownloaded ? "Downloaded (.ics)" : "Apple / Desktop (.ics)"}
              </span>
              {icsDownloaded ? (
                <Check
                  className="h-3.5 w-3.5 shrink-0 text-status-pass-bg"
                  aria-hidden="true"
                />
              ) : (
                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
            </button>
          </div>
          {icsErr && <p role="alert" className="text-xs text-brass-light">{icsErr}</p>}
        </div>
      )}

      <p className="mt-3 text-[11px] leading-relaxed text-obsidian-muted">
        0 cookies by default: only the fields you Send are transmitted
        to{" "}
        <span className="font-mono text-obsidian-ink">{siteConfig.email}</span>.
        Never paste confidential farmer coordinates or BOMs here.
      </p>
    </div>
  );
}
