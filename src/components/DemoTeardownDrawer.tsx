"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { ArrowRight, Check, Lock, Send } from "lucide-react";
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
import {
  hasAdClickAttribution,
  type DirectEmailResult,
} from "@/lib/direct-email";

export interface DemoTeardownDrawerProps {
  id?: string;
  module: "eudr" | "ppwr";
  firmName?: string;
  diagnosticSummary?: string;
}

type DrawerMode = "teardown" | "call";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INPUT_CLS =
  "w-full rounded-sm border bg-paper px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

export function DemoTeardownDrawer({
  id = "demo-teardown",
  module,
  firmName = "",
  diagnosticSummary = "",
}: DemoTeardownDrawerProps) {
  const uid = useId();
  const hasAdClick = useSyncExternalStore(
    subscribeNoop,
    hasAdClickAttribution,
    () => false,
  );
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

  const [mode, setMode] = useState<DrawerMode>("teardown");
  const [firmOverride, setFirmOverride] = useState<string | null>(null);
  const [workEmail, setWorkEmail] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [includeSummary, setIncludeSummary] = useState<boolean>(true);
  const [dateOverride, setDateOverride] = useState<string>("");
  const [timeCet, setTimeCet] = useState<string>("10:00");
  const [adConsent, setAdConsent] = useState<boolean>(false);
  const [emailError, setEmailError] = useState<string>("");
  const [sending, setSending] = useState<boolean>(false);
  const [submitResult, setSubmitResult] = useState<DirectEmailResult | null>(
    null,
  );
  const [icsDownloaded, setIcsDownloaded] = useState<boolean>(false);
  const [icsError, setIcsError] = useState<string>("");
  const [hp, setHp] = useState<string>("");

  const emailRef = useRef<HTMLInputElement | null>(null);
  const icsTimerRef = useRef<number | null>(null);
  const mountedRef = useRef<boolean>(true);
  const submittingRef = useRef<boolean>(false);
  const requestSeqRef = useRef<number>(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (icsTimerRef.current !== null) {
        window.clearTimeout(icsTimerRef.current);
      }
    };
  }, []);

  const effectiveFirm = firmOverride !== null ? firmOverride : firmName;
  const cleanSummary = diagnosticSummary.trim().slice(0, 1200);
  const selectedDate = dateOverride || defaultDate;
  const moduleLabel =
    module === "eudr"
      ? "EUDR GeoJSON Pre-Flight & Splitter"
      : "PPWR Art. 16 Supplier Pack & Annex VIII Exporter";

  const schedule = useMemo(() => {
    const cleanFirm = effectiveFirm.trim();
    const [yStr, mStr, dStr] = selectedDate.split("-");
    const dst = isEuDst(
      Number(yStr) || 2026,
      Number(mStr) || 12,
      Number(dStr) || 21,
    );
    const tzAbbr = dst ? "CEST" : "CET";
    const times = getSlotTimes(timeCet, dst);
    const cetHour = times.cet.slice(0, 2);
    const slotLine = `${selectedDate} · ${cetHour}:00–${cetHour}:15 ${tzAbbr}`;
    const title = cleanFirm
      ? `Cronvis 15-Min Review: ${cleanFirm} (${module.toUpperCase()})`
      : `Cronvis 15-Min Review: ${moduleLabel}`;
    const details = [
      `Module: ${moduleLabel}`,
      `Firm: ${cleanFirm || "[Your firm name]"}`,
      `Preferred slot: ${slotLine}`,
      ...(includeSummary && cleanSummary
        ? ["", "Anonymized diagnostic summary:", cleanSummary]
        : []),
    ].join("\n");

    const mailSubject =
      mode === "teardown"
        ? `Free ${module.toUpperCase()} Annotated Teardown Pack${cleanFirm ? `: ${cleanFirm}` : ""}`
        : `15-Min ${module.toUpperCase()} Review Call${cleanFirm ? `: ${cleanFirm}` : ""} (${selectedDate} ${times.cet} ${tzAbbr})`;

    const mailBody = [
      "Hi Cronvis team,",
      "",
      mode === "teardown"
        ? `Please send a free Annotated Teardown Pack (written findings + branded preview screenshots) for our ${moduleLabel} workflow (no call needed).`
        : `I would like to confirm a 15-minute live review slot (${slotLine}) for ${moduleLabel}.`,
      `- Firm: ${cleanFirm || "[Your firm name]"}`,
      ...(notes.trim() ? [`- Context: ${notes.trim()}`] : []),
      ...(includeSummary && cleanSummary
        ? ["", "Anonymized counts/flags summary (zero coordinates/BOMs):", cleanSummary]
        : []),
    ].join("\n");

    const mailtoHref = `mailto:${siteConfig.email}?subject=${encodeURIComponent(
      mailSubject,
    )}&body=${encodeURIComponent(mailBody.slice(0, 1750))}`;

    return {
      ...buildCalendarInviteLinks({
        dateStr: selectedDate,
        timeCet,
        title,
        details,
        organizerEmail: siteConfig.email,
      }),
      dst,
      tzAbbr,
      slotLine,
      title,
      details,
      mailSubject,
      mailtoHref,
    };
  }, [
    cleanSummary,
    effectiveFirm,
    includeSummary,
    mode,
    module,
    moduleLabel,
    notes,
    selectedDate,
    timeCet,
  ]);

  function switchMode(next: DrawerMode) {
    requestSeqRef.current += 1;
    submittingRef.current = false;
    setSending(false);
    setMode(next);
    setEmailError("");
    setIcsError("");
    setSubmitResult(null);
  }

  async function handleDownloadIcs() {
    setIcsError("");
    try {
      const { downloadBookingIcs } = await import("@/lib/booking-ics");
      downloadBookingIcs({
        utcStart: schedule.utcStart,
        utcEnd: schedule.utcEnd,
        summary: schedule.title,
        description: schedule.details,
        organizerEmail: siteConfig.email,
        organizerName: `${siteConfig.brandName} Team`,
        filename: `cronvis-${module}-15min-review.ics`,
      });
    } catch {
      if (mountedRef.current) {
        setIcsError("Could not download .ics invite right now.");
      }
      return;
    }

    if (!mountedRef.current) return;
    if (icsTimerRef.current !== null) {
      window.clearTimeout(icsTimerRef.current);
    }
    setIcsDownloaded(true);
    icsTimerRef.current = window.setTimeout(() => {
      if (mountedRef.current) setIcsDownloaded(false);
      icsTimerRef.current = null;
    }, 2500);
  }

  async function handleSubmit() {
    if (submittingRef.current) return;
    const trimmedEmail = workEmail.trim();
    if (!EMAIL_RE.test(trimmedEmail)) {
      setEmailError(
        "Enter your work email so we can reply with your teardown pack or call link.",
      );
      setSubmitResult(null);
      emailRef.current?.focus();
      return;
    }

    submittingRef.current = true;
    const reqSeq = ++requestSeqRef.current;
    setEmailError("");
    setSubmitResult(null);
    setSending(true);

    try {
      const { submitDirectEmail } = await import("@/lib/direct-email");
      const fields: Record<string, string> = {
        "Request Mode":
          mode === "teardown"
            ? "Free 3-Min File Teardown (No Call)"
            : "Live 15-Min Review Call",
        Module: moduleLabel,
        Firm: effectiveFirm.trim() || "(Not provided)",
        "Work Email": trimmedEmail,
        ...(notes.trim() ? { Notes: notes.trim() } : {}),
        ...(mode === "call"
          ? {
              "Preferred Slot": schedule.slotLine,
              "UTC Window": `${schedule.utcStart}/${schedule.utcEnd}`,
            }
          : {}),
        ...(includeSummary && cleanSummary
          ? { "Anonymized Diagnostic Summary": cleanSummary }
          : {}),
      };

      const result = await submitDirectEmail({
        endpoint: siteConfig.formEndpoint,
        formType: "booking",
        subject: schedule.mailSubject,
        replyTo: trimmedEmail,
        fields,
        adUserDataConsent: adConsent ? "Granted" : "Denied",
        honeypot: hp,
      });

      if (!mountedRef.current || reqSeq !== requestSeqRef.current) return;
      setSubmitResult(result);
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

  const firmInputId = `${uid}-firm`;
  const emailInputId = `${uid}-email`;
  const emailErrorId = `${uid}-email-error`;
  const notesInputId = `${uid}-notes`;
  const dateInputId = `${uid}-date`;

  return (
    <section
      id={id}
      aria-labelledby={`${uid}-heading`}
      className="no-print scroll-mt-24 rounded-sm border border-rule bg-sheet p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-rule pb-4">
        <div className="space-y-1">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-brass">
            Zero-Upload Review · €0 · Reply within 1 business day
          </p>
          <h2
            id={`${uid}-heading`}
            className="font-display text-xl font-normal leading-snug text-ink sm:text-2xl"
          >
            Want a free 3-minute branded teardown of this {module.toUpperCase()}{" "}
            workflow?
          </h2>
          <p className="max-w-2xl text-xs leading-relaxed text-ink-secondary">
            Request an async Annotated Teardown Pack (written findings +
            branded preview screenshots tailored to your firm&apos;s domain), or
            switch to a live 15-minute call. Only anonymized issue counts are
            included; never raw coordinates or BOMs.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Review request format"
          className="inline-flex rounded-sm border border-rule bg-paper p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "teardown"}
            onClick={() => switchMode("teardown")}
            className={`cursor-pointer rounded-xs px-3 py-1.5 font-mono text-[11px] font-medium transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              mode === "teardown"
                ? "bg-ink text-sheet"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            Free 3-Min Teardown (No Call)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "call"}
            onClick={() => switchMode("call")}
            className={`cursor-pointer rounded-xs px-3 py-1.5 font-mono text-[11px] font-medium transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              mode === "call"
                ? "bg-ink text-sheet"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            Live 15-Min Call
          </button>
        </div>
      </div>

      <form
        noValidate
        aria-label={`${module.toUpperCase()} demo teardown and review request`}
        onSubmit={(e) => {
          e.preventDefault();
          void handleSubmit();
        }}
        className="mt-4 space-y-4"
      >
        <input type="text" name="website_url" value={hp} onChange={(e) => setHp(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr-only" />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-1">
            <label
              htmlFor={firmInputId}
              className="font-mono text-[10px] font-medium uppercase tracking-wider text-ink-muted"
            >
              Firm Name (Optional)
            </label>
            <input
              id={firmInputId}
              type="text"
              autoComplete="organization"
              maxLength={60}
              value={effectiveFirm}
              onChange={(e) => setFirmOverride(e.target.value)}
              placeholder="e.g. Hanse Zoll GmbH"
              className={`${INPUT_CLS} border-rule-strong`}
            />
          </div>

          <div className="flex min-w-0 flex-col gap-1">
            <label
              htmlFor={emailInputId}
              className="font-mono text-[10px] font-medium uppercase tracking-wider text-ink-muted"
            >
              Your Work Email
            </label>
            <input
              ref={emailRef}
              id={emailInputId}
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
              placeholder="e.g. partner@yourfirm.eu"
              aria-invalid={emailError ? "true" : "false"}
              aria-describedby={emailError ? emailErrorId : undefined}
              className={`cv-field-validated ${INPUT_CLS} ${
                emailError ? "border-status-block" : "border-rule-strong"
              }`}
            />
          </div>
        </div>

        {mode === "call" && (
          <div className="grid gap-3 rounded-sm border border-rule bg-paper/65 p-3.5 sm:grid-cols-12 sm:items-end">
            <div className="flex min-w-0 flex-col gap-1 sm:col-span-4">
              <label
                htmlFor={dateInputId}
                className="font-mono text-[10px] font-medium uppercase tracking-wider text-ink-muted"
              >
                Preferred Date
              </label>
              <input
                id={dateInputId}
                type="date"
                value={selectedDate}
                min={minDate}
                onChange={(e) => setDateOverride(e.target.value)}
                className={`${INPUT_CLS} border-rule-strong bg-sheet font-mono`}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                <span>15-Min Slot ({schedule.tzAbbr})</span>
                <span className="tabular-nums text-accent">
                  {schedule.slotLine}
                </span>
              </div>
              <div
                role="group"
                aria-label="Preferred 15-minute CET time slot"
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
                      className={`cursor-pointer rounded-sm border px-2 py-1.5 text-center font-mono text-[11px] tabular-nums transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                        active
                          ? "border-ink bg-ink font-semibold text-sheet"
                          : "border-rule bg-sheet text-ink-secondary hover:border-rule-strong hover:text-ink"
                      }`}
                    >
                      {times.cet} {schedule.tzAbbr}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <div className="flex min-w-0 flex-col gap-1">
          <label
            htmlFor={notesInputId}
            className="font-mono text-[10px] font-medium uppercase tracking-wider text-ink-muted"
          >
            Workflow Goal or File Edge Case (Optional)
          </label>
          <textarea
            id={notesInputId}
            rows={2}
            maxLength={300}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={
              module === "eudr"
                ? "e.g. Suppliers send Shapefiles with 4-decimal coordinates or >18 MiB batches..."
                : "e.g. Need DE/FR Art. 16 OEM supplier pack + CSV export into our EPR tracker..."
            }
            className={`cv-autosize-textarea ${INPUT_CLS} border-rule-strong`}
          />
        </div>

        {cleanSummary && (
          <div className="rounded-sm border border-rule bg-paper px-3.5 py-2.5 text-xs">
            <label className="flex cursor-pointer items-start gap-2.5 text-ink">
              <input
                type="checkbox"
                checked={includeSummary}
                onChange={(e) => setIncludeSummary(e.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-accent"
              />
              <span className="space-y-1">
                <span className="flex items-center gap-1.5 font-medium">
                  <Lock className="h-3 w-3 text-accent" aria-hidden="true" />
                  <span>
                    Attach anonymized counts &amp; flags summary (zero
                    coordinates or BOM values)
                  </span>
                </span>
                <span className="block font-mono text-[11px] leading-relaxed text-ink-muted">
                  {cleanSummary}
                </span>
              </span>
            </label>
          </div>
        )}

        {hasAdClick && (
          <label className="flex cursor-pointer items-start gap-2 rounded-sm border border-rule bg-paper/70 px-3 py-2 text-[11px] leading-snug text-ink-secondary">
            <input
              type="checkbox"
              checked={adConsent}
              onChange={(e) => setAdConsent(e.target.checked)}
              className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-accent"
            />
            <span>
              Optional (Art. 6(1)(a) GDPR): allow measuring this search-ad click
              (Ad Personalization stays Denied; 0 cookies by default).
            </span>
          </label>
        )}

        {emailError && (
          <p
            id={emailErrorId}
            role="alert"
            className="rounded-sm border border-status-block-border bg-status-block-bg px-3 py-2 text-xs text-status-block"
          >
            {emailError}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="submit"
            disabled={sending}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-sm bg-ink px-4 py-2.5 text-xs font-semibold text-sheet transition-colors hover:bg-ink-hover disabled:cursor-wait disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 motion-reduce:transition-none"
          >
            <Send className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {sending
                ? "Sending request..."
                : mode === "teardown"
                  ? "Request Annotated Teardown Pack"
                  : "Send 15-Min Call Request"}
            </span>
          </button>

          <a
            href={schedule.mailtoHref}
            className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-recessed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none"
          >
            <span>Open in Email App</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>

          <CopyButton
            text={siteConfig.email}
            label="Copy Email"
            copiedLabel="Email copied"
            variant="subtle"
          />
        </div>

        {submitResult && (
          <div
            role={submitResult.ok ? "status" : "alert"}
            aria-live="polite"
            className={`rounded-sm border px-3 py-2.5 text-xs leading-relaxed ${
              submitResult.ok
                ? "border-status-pass-border bg-status-pass-bg text-status-pass"
                : "border-status-block-border bg-status-block-bg text-status-block"
            }`}
          >
            {submitResult.ok
              ? mode === "teardown"
                ? "Teardown request sent. Expect your Annotated Teardown Pack within 1 business day (Finland EET/EEST & Thailand ICT hours)."
                : "Call request sent. Expect your video call link within 1 business day, or save the tentative slot to your calendar below."
              : submitResult.message}
          </div>
        )}

        {submitResult?.ok && mode === "call" && (
          <div className="space-y-2 border-t border-rule pt-3">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
              Save Tentative Slot to Your Calendar
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
              <a
                href={schedule.googleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-between gap-2 rounded-sm border border-rule bg-paper px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-rule-strong hover:bg-recessed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span>Google Calendar</span>
                <span aria-hidden="true" className="font-mono text-xs">
                  ↗
                </span>
              </a>
              <a
                href={schedule.outlook365Url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-between gap-2 rounded-sm border border-rule bg-paper px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-rule-strong hover:bg-recessed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span>Outlook 365</span>
                <span aria-hidden="true" className="font-mono text-xs">
                  ↗
                </span>
              </a>
              <a
                href={schedule.outlookLiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-between gap-2 rounded-sm border border-rule bg-paper px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-rule-strong hover:bg-recessed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span>Outlook.com</span>
                <span aria-hidden="true" className="font-mono text-xs">
                  ↗
                </span>
              </a>
              <button
                type="button"
                onClick={() => void handleDownloadIcs()}
                className="inline-flex cursor-pointer items-center justify-between gap-2 rounded-sm border border-rule bg-paper px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-rule-strong hover:bg-recessed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span>
                  {icsDownloaded ? "Downloaded (.ics)" : "Desktop (.ics)"}
                </span>
                {icsDownloaded ? (
                  <Check
                    className="h-3.5 w-3.5 shrink-0 text-status-pass"
                    aria-hidden="true"
                  />
                ) : (
                  <ArrowRight
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                )}
              </button>
            </div>
            {icsError && (
              <p role="alert" className="text-xs text-status-block">
                {icsError}
              </p>
            )}
          </div>
        )}
      </form>
    </section>
  );
}
