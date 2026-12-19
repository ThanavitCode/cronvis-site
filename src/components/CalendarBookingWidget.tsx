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
import {
  CALENDAR_TIME_SLOTS,
  DEFAULT_SERVER_DATE,
  DEFAULT_SERVER_MIN_DATE,
  buildCalendarInviteLinks,
  getClientNextWeekday,
  getClientTodayIso,
  getSlotTimes,
  isEuDst,
  subscribeNoop,
} from "@/lib/calendar-links";
import type { DirectEmailResult } from "@/lib/direct-email";

const fmt = (n: number) => n.toLocaleString("en-IE");

const TOPICS = [
  "Free 15-Min Sample-File Review (€0)",
  `Single-Module Portal (€${fmt(siteConfig.pricing.portal)})`,
  `Dual-Module Sovereign Portal (€${fmt(siteConfig.pricing.dualModule)})`,
  `Custom Multi-Workspace EU Web App (€${fmt(siteConfig.pricing.customApp)})`,
] as const;

type TopicOption = (typeof TOPICS)[number];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function CalendarBookingWidget() {
  const defaultDate = useSyncExternalStore(
    subscribeNoop,
    getClientNextWeekday,
    () => DEFAULT_SERVER_DATE,
  );
  const minDate = useSyncExternalStore(
    subscribeNoop,
    getClientTodayIso,
    () => DEFAULT_SERVER_MIN_DATE,
  );

  const [dateOverride, setDateOverride] = useState<string>("");
  const [timeCet, setTimeCet] = useState<string>("10:00");
  const [firmName, setFirmName] = useState<string>("");
  const [workEmail, setWorkEmail] = useState<string>("");
  const [topic, setTopic] = useState<TopicOption>(TOPICS[0]);
  const [icsDownloaded, setIcsDownloaded] = useState<boolean>(false);
  const [sending, setSending] = useState<boolean>(false);
  const [emailError, setEmailError] = useState<string>("");
  const [submitResult, setSubmitResult] = useState<DirectEmailResult | null>(
    null,
  );

  const downloadTimerRef = useRef<number | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const mountedRef = useRef<boolean>(true);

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
    const [yStr, mStr, dStr] = selectedDate.split("-");
    const dst = isEuDst(
      Number(yStr) || 2026,
      Number(mStr) || 12,
      Number(dStr) || 21,
    );
    const tzAbbr = dst ? "CEST" : "CET";
    const fiTzAbbr = dst ? "EEST" : "EET";
    const times = getSlotTimes(timeCet, dst);
    const cetHour = times.cet.slice(0, 2);
    const fiHour = times.fi.slice(0, 2);
    const thHour = times.th.slice(0, 2);
    const cetRange = `${cetHour}:00–${cetHour}:15 ${tzAbbr}`;
    const fiRange = `${fiHour}:00–${fiHour}:15 ${fiTzAbbr} (FI)`;
    const thRange = `${thHour}:00–${thHour}:15 ICT (TH)`;
    const fullSlotLine = `${selectedDate} · ${cetRange} / ${fiRange} / ${thRange}`;
    const teamLabel = `${siteConfig.brandName} Team`;

    const eventTitle = cleanFirm
      ? `Cronvis 15-Min Review: ${cleanFirm} (${topic})`
      : `Cronvis 15-Min Review: ${topic}`;

    const eventDetails = [
      `Topic: ${topic}`,
      `Firm: ${cleanFirm || "[Your firm name]"}`,
      ...(cleanEmail ? [`Work email: ${cleanEmail}`] : []),
      `Preferred slot: ${fullSlotLine}`,
      `Host: ${teamLabel} (${siteConfig.email})`,
      "Notes: Share 1 anonymized sample file (.geojson, .kml, .csv, .shp.zip, or PPWR spec) or walk through scope questions live. Never include confidential personal data in calendar invites.",
    ].join("\n");

    const invite = buildCalendarInviteLinks({
      dateStr: selectedDate,
      timeCet,
      title: eventTitle,
      details: eventDetails,
      organizerEmail: siteConfig.email,
    });

    const mailSubject = cleanFirm
      ? `15-Min Review Slot: ${cleanFirm} (${selectedDate} ${times.cet} ${tzAbbr})`
      : `15-Min Review Slot (${selectedDate} ${times.cet} ${tzAbbr})`;

    const mailBody = [
      "Hi Cronvis team,",
      "",
      "I'd like to confirm a 15-minute review slot:",
      `- Date: ${selectedDate}`,
      `- Time: ${cetRange} / ${fiRange} / ${thRange}`,
      `- Firm: ${cleanFirm || "[Your firm name]"}`,
      ...(cleanEmail ? [`- Work email: ${cleanEmail}`] : []),
      `- Topic: ${topic}`,
      "",
      "Please send a video call link when confirmed.",
    ].join("\n");

    const mailtoHref = `mailto:${siteConfig.email}?subject=${encodeURIComponent(
      mailSubject,
    )}&body=${encodeURIComponent(mailBody)}`;

    return {
      ...invite,
      dst,
      cetRange,
      fiRange,
      thRange,
      fullSlotLine,
      eventTitle,
      eventDetails,
      mailSubject,
      mailtoHref,
    };
  }, [firmName, selectedDate, timeCet, topic, workEmail]);

  async function handleDownloadIcs() {
    const { downloadBookingIcs } = await import("@/lib/booking-ics");
    downloadBookingIcs({
      utcStart: schedule.utcStart,
      utcEnd: schedule.utcEnd,
      summary: schedule.eventTitle,
      description: schedule.eventDetails,
      organizerEmail: siteConfig.email,
      organizerName: `${siteConfig.brandName} Team`,
      filename: "cronvis-15min-review.ics",
    });

    if (!mountedRef.current) return;
    if (downloadTimerRef.current !== null) {
      window.clearTimeout(downloadTimerRef.current);
    }
    setIcsDownloaded(true);
    downloadTimerRef.current = window.setTimeout(() => {
      if (mountedRef.current) {
        setIcsDownloaded(false);
      }
      downloadTimerRef.current = null;
    }, 2500);
  }

  async function handleDirectSubmit() {
    const trimmedEmail = workEmail.trim();
    if (!EMAIL_RE.test(trimmedEmail)) {
      setEmailError(
        "Enter your work email so our team can reply with your video link.",
      );
      setSubmitResult(null);
      emailInputRef.current?.focus();
      return;
    }

    setEmailError("");
    setSubmitResult(null);
    setSending(true);

    try {
      const { submitDirectEmail } = await import("@/lib/direct-email");
      const result = await submitDirectEmail({
        endpoint: siteConfig.formEndpoint,
        subject: schedule.mailSubject,
        replyTo: trimmedEmail,
        fields: {
          Firm: firmName.trim() || "(Not provided)",
          "Work Email": trimmedEmail,
          Topic: topic,
          "Preferred Slot": schedule.fullSlotLine,
          "UTC Window": `${schedule.utcStart}/${schedule.utcEnd}`,
        },
      });
      if (!mountedRef.current) return;
      setSubmitResult(result);
    } catch {
      if (!mountedRef.current) return;
      setSubmitResult({
        ok: false,
        message:
          "Could not send directly right now. Use Open in Email App or Copy Email below.",
      });
    } finally {
      if (mountedRef.current) {
        setSending(false);
      }
    }
  }

  return (
    <div className="min-w-0 rounded-sm border border-obsidian-rule bg-obsidian-raised p-5 text-obsidian-ink sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-obsidian-rule pb-3.5">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-brass-light">
          Direct Booking &amp; Calendar Invite · Zero Cookies
        </p>
        <span className="font-mono text-[11px] text-obsidian-muted">
          15 min · EU, Finland &amp; Thailand overlap
        </span>
      </div>

      {/* Firm, Email, Date & Topic Inputs */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="flex min-w-0 flex-col gap-1 text-xs">
          <span className="font-mono text-[10px] uppercase tracking-wider text-obsidian-muted">
            Firm Name (Optional)
          </span>
          <input
            type="text"
            maxLength={60}
            value={firmName}
            onChange={(e) => setFirmName(e.target.value)}
            placeholder="e.g. Hanse Zoll GmbH"
            className="w-full rounded-sm border border-obsidian-rule bg-obsidian px-3 py-2 text-xs text-obsidian-ink placeholder:text-obsidian-muted/70 focus-visible:border-obsidian-link focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link"
          />
        </label>

        <label className="flex min-w-0 flex-col gap-1 text-xs">
          <span className="font-mono text-[10px] uppercase tracking-wider text-obsidian-muted">
            Your Work Email
          </span>
          <input
            ref={emailInputRef}
            id="booking-work-email"
            type="email"
            autoComplete="email"
            maxLength={120}
            value={workEmail}
            onChange={(e) => {
              setWorkEmail(e.target.value);
              if (emailError) setEmailError("");
            }}
            placeholder="e.g. partner@yourfirm.eu"
            aria-invalid={Boolean(emailError)}
            className={`w-full rounded-sm border bg-obsidian px-3 py-2 text-xs text-obsidian-ink placeholder:text-obsidian-muted/70 focus-visible:border-obsidian-link focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link ${
              emailError ? "border-brass-light" : "border-obsidian-rule"
            }`}
          />
        </label>

        <label className="flex min-w-0 flex-col gap-1 text-xs">
          <span className="font-mono text-[10px] uppercase tracking-wider text-obsidian-muted">
            Preferred Date
          </span>
          <input
            type="date"
            value={selectedDate}
            min={minDate}
            onChange={(e) => setDateOverride(e.target.value)}
            className="w-full rounded-sm border border-obsidian-rule bg-obsidian px-3 py-2 font-mono text-xs text-obsidian-ink [color-scheme:dark] focus-visible:border-obsidian-link focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link"
          />
        </label>

        <label className="flex min-w-0 flex-col gap-1 text-xs">
          <span className="font-mono text-[10px] uppercase tracking-wider text-obsidian-muted">
            Review Topic
          </span>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value as TopicOption)}
            className="w-full rounded-sm border border-obsidian-rule bg-obsidian px-3 py-2 text-xs text-obsidian-ink focus-visible:border-obsidian-link focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link"
          >
            {TOPICS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* 15-Min Time Slot Selector */}
      <div className="mt-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-obsidian-muted">
            Select 15-Min Slot ({schedule.tzAbbr} · FI · TH)
          </span>
          <span className="font-mono text-[10.5px] tabular-nums text-obsidian-link">
            {schedule.fullSlotLine}
          </span>
        </div>

        <div
          role="group"
          aria-label="Preferred 15-minute time slot"
          className="grid grid-cols-2 gap-1.5 sm:grid-cols-4"
        >
          {CALENDAR_TIME_SLOTS.map((slot) => {
            const active = timeCet === slot.cet;
            const times = getSlotTimes(slot.cet, schedule.dst);
            return (
              <button
                key={slot.cet}
                type="button"
                aria-pressed={active}
                onClick={() => setTimeCet(slot.cet)}
                className={`cursor-pointer rounded-sm border px-2 py-1.5 text-center font-mono text-[11px] tabular-nums transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link ${
                  active
                    ? "border-sheet bg-sheet font-semibold text-ink"
                    : "border-obsidian-rule bg-obsidian text-obsidian-ink hover:border-obsidian-muted"
                }`}
              >
                <span className="block">
                  {times.cet} {schedule.tzAbbr}
                </span>
                <span
                  className={`block text-[10px] ${
                    active ? "text-ink-muted" : "text-obsidian-muted"
                  }`}
                >
                  {times.fi} FI · {times.th} TH
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1-Click Direct Send + Fallback Email Row */}
      <div className="mt-4 space-y-2.5 border-t border-obsidian-rule pt-4">
        <button
          type="button"
          disabled={sending}
          onClick={() => void handleDirectSubmit()}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-sheet px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-paper disabled:cursor-wait disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
        >
          <span>
            {sending
              ? "Sending booking request..."
              : "Send Booking Request to Our Team"}
          </span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </button>

        {emailError && (
          <p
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
                : submitResult.needsActivation
                  ? "border-brass-light/50 bg-obsidian text-brass-light"
                  : "border-status-block-border bg-status-block-bg text-status-block"
            }`}
          >
            {submitResult.ok
              ? "Booking request sent to the Cronvis team. Expect your video link reply within 1 business day (Finland EET/EEST & Thailand ICT hours)."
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

      {/* 4 Calendar Service Actions */}
      <div className="mt-4 space-y-2 border-t border-obsidian-rule pt-4">
        <p className="font-mono text-[10px] uppercase tracking-wider text-obsidian-muted">
          Or Add Directly to Your Calendar
        </p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <a
            href={schedule.googleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-between gap-2 rounded-sm border border-obsidian-rule bg-obsidian px-3 py-2 text-xs font-semibold text-obsidian-ink transition-colors hover:border-obsidian-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link"
          >
            <span>Google Calendar</span>
            <span aria-hidden="true" className="font-mono text-xs leading-none">
              ↗
            </span>
          </a>

          <a
            href={schedule.outlook365Url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-between gap-2 rounded-sm border border-obsidian-rule bg-obsidian px-3 py-2 text-xs font-semibold text-obsidian-ink transition-colors hover:border-obsidian-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link"
          >
            <span>Outlook 365</span>
            <span aria-hidden="true" className="font-mono text-xs leading-none">
              ↗
            </span>
          </a>

          <a
            href={schedule.outlookLiveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-between gap-2 rounded-sm border border-obsidian-rule bg-obsidian px-3 py-2 text-xs font-semibold text-obsidian-ink transition-colors hover:border-obsidian-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link"
          >
            <span>Outlook.com</span>
            <span aria-hidden="true" className="font-mono text-xs leading-none">
              ↗
            </span>
          </a>

          <button
            type="button"
            onClick={() => void handleDownloadIcs()}
            className="inline-flex cursor-pointer items-center justify-between gap-2 rounded-sm border border-obsidian-rule bg-obsidian px-3 py-2 text-xs font-semibold text-obsidian-ink transition-colors hover:border-obsidian-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link"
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
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-obsidian-muted">
        Zero cookies: only the contact fields you click Send on are transmitted
        to{" "}
        <span className="font-mono text-obsidian-ink">{siteConfig.email}</span>.
        Never paste confidential farmer coordinates or BOMs here.
      </p>
    </div>
  );
}
