"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ShieldCheck, X } from "lucide-react";

const NOTICE_KEY = "cronvis:cookie-notice:v1";
const AD_CONSENT_KEY = "cronvis:ad-consent:v1";
const NOTICE_EVENT = "cronvis:cookie-notice-change";
const OPEN_EVENT = "cronvis:open-cookie-notice";
const WHITE_LABEL_STORAGE_KEY = "cronvis:whitelabel:v1";
const WHITE_LABEL_EVENT = "cronvis:whitelabel-change";

const DENIED_CONSENT = {
  ad_storage: "denied",
  analytics_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
} as const;

const STORAGE_ROWS = [
  [
    "HTTP Cookies",
    "0 by default",
    "0 cookies by default; optional _gcl_au only if you opt in.",
  ],
  [
    "cronvis:ad-consent:v1",
    "localStorage",
    "Stores your Essential Only or Allow Ad Measurement choice.",
  ],
  [
    "cronvis:whitelabel:v1",
    "sessionStorage",
    "Optional demo brand/color preview; clears on tab close.",
  ],
  [
    "cronvis:cookie-notice:v1",
    "localStorage",
    "Remembers notice dismissal (§ 25(2) Nr. 2 TDDDG / strictly necessary).",
  ],
] as const;

const CHOICE_BTN_CLS =
  "inline-flex flex-1 cursor-pointer items-center justify-center rounded-sm border border-ink bg-ink px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-ink-hover motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1";

declare global {
  interface Window {
    __cronvisAdAttr?: Record<string, string>;
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function subscribeNotice(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handleCustom = () => cb();
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === NOTICE_KEY) cb();
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(NOTICE_EVENT, handleCustom);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(NOTICE_EVENT, handleCustom);
  };
}

function getNoticeSnapshot(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(NOTICE_KEY) === "acknowledged";
  } catch {
    return true;
  }
}

function getNoticeServerSnapshot(): boolean {
  return true;
}

function saveConsentChoice(granted: boolean): void {
  try {
    window.localStorage.setItem(AD_CONSENT_KEY, granted ? "granted" : "denied");
    window.localStorage.setItem(NOTICE_KEY, "acknowledged");
  } catch {
    // Ignore privacy-mode or storage quota errors
  }
  window.gtag?.(
    "consent",
    "update",
    granted
      ? { ...DENIED_CONSENT, ad_storage: "granted", ad_user_data: "granted" }
      : DENIED_CONSENT,
  );
  window.dispatchEvent(new Event(NOTICE_EVENT));
}

export function CookieNotice() {
  const acknowledged = useSyncExternalStore(
    subscribeNotice,
    getNoticeSnapshot,
    getNoticeServerSnapshot,
  );
  const [manualOpen, setManualOpen] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [clearedFeedback, setClearedFeedback] = useState(false);

  const isVisible = !acknowledged || manualOpen;

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const found: Record<string, string> = {};
    let has = 0;
    for (const k of [
      "gclid",
      "gbraid",
      "wbraid",
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_term",
    ]) {
      const v = q
        .get(k)
        ?.trim()
        .replace(/[^\w.:/@+-]/g, "")
        .slice(0, 128);
      if (v) {
        found[k] = v;
        has = 1;
      }
    }
    if (has) {
      window.__cronvisAdAttr = {
        ...found,
        landing_path: window.location.pathname,
        captured_utc: new Date().toISOString(),
      };
    }

    const handleOpen = () => {
      setManualOpen(true);
      setShowDetails(true);
      setClearedFeedback(false);
    };
    window.addEventListener(OPEN_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_EVENT, handleOpen);
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        saveConsentChoice(false);
        setManualOpen(false);
        setClearedFeedback(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isVisible]);

  if (!isVisible) return null;

  function handleChoice(granted: boolean) {
    saveConsentChoice(granted);
    setManualOpen(false);
    setClearedFeedback(false);
  }

  function handleClearStorage() {
    try {
      window.localStorage.removeItem(NOTICE_KEY);
      window.localStorage.removeItem(AD_CONSENT_KEY);
    } catch {
      // Ignore storage access errors
    }
    try {
      window.sessionStorage.removeItem(WHITE_LABEL_STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
    delete window.__cronvisAdAttr;
    window.gtag?.("consent", "update", DENIED_CONSENT);
    const h = window.location.hostname;
    document.cookie = "_gcl_au=; Max-Age=0; path=/";
    document.cookie = "_gcl_au=; Max-Age=0; domain=.cronvis.com; path=/";
    if (h.includes(".")) {
      document.cookie = `_gcl_au=; Max-Age=0; domain=.${h}; path=/`;
    }
    window.dispatchEvent(new Event(NOTICE_EVENT));
    window.dispatchEvent(new Event(WHITE_LABEL_EVENT));
    setClearedFeedback(true);
  }

  return (
    <aside
      aria-label="Cookie and Consent Mode v2 disclosure"
      className="fixed inset-x-3 bottom-3 z-50 no-print sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-[26rem] max-w-[calc(100vw-1.5rem)]"
    >
      <div className="rounded-sm border border-rule-strong border-t-2 border-t-ink bg-sheet p-4 text-ink shadow-lg shadow-ink/10">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <ShieldCheck
              className="h-3.5 w-3.5 shrink-0 text-status-pass"
              aria-hidden="true"
            />
            <span className="truncate font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-status-pass">
              Cookies Off by Default · Consent Mode v2
            </span>
          </div>
          <button
            type="button"
            onClick={() => handleChoice(false)}
            aria-label="Close and keep essential only (0 cookies)"
            className="shrink-0 cursor-pointer rounded-xs p-1 text-ink-muted transition-colors hover:bg-recessed hover:text-ink motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
          0 cookies set by default. Cronvis loads Google Ads tag (GTM-TF7JMN9M)
          in Consent Mode v2 with storage and personalization denied unless you
          opt in. Live EUDR &amp; PPWR demo files still run 100% locally (0 B
          uploaded).
        </p>

        {showDetails && (
          <div className="mt-3 space-y-2">
            <dl className="divide-y divide-rule-subtle border-y border-rule py-1 text-[11px]">
              {STORAGE_ROWS.map(([name, kind, desc]) => (
                <div key={name} className="py-1.5">
                  <dt className="flex flex-wrap items-baseline justify-between gap-x-2 font-mono font-semibold text-ink">
                    <span className="break-all">{name}</span>
                    <span className="text-[10px] font-normal text-ink-muted">
                      {kind}
                    </span>
                  </dt>
                  <dd className="mt-0.5 leading-snug text-ink-secondary">
                    {desc}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <button
                type="button"
                onClick={handleClearStorage}
                className="cursor-pointer font-mono text-[11px] font-medium text-accent underline-offset-2 transition-colors hover:text-accent-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Clear local storage
              </button>
              {clearedFeedback && (
                <span
                  role="status"
                  className="font-mono text-[10px] font-semibold text-status-pass"
                >
                  Cleared (consent reset to denied)
                </span>
              )}
            </div>
          </div>
        )}

        <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => handleChoice(false)}
            className={CHOICE_BTN_CLS}
          >
            Essential Only (0 Cookies)
          </button>
          <button
            type="button"
            onClick={() => handleChoice(true)}
            className={CHOICE_BTN_CLS}
          >
            Allow Ad Measurement
          </button>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 text-xs">
          <button
            type="button"
            aria-expanded={showDetails}
            onClick={() => setShowDetails((prev) => !prev)}
            className="cursor-pointer font-mono text-[11px] font-medium text-ink-secondary underline decoration-rule-strong underline-offset-2 transition-colors hover:text-ink motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Storage details
          </button>
          <Link
            href="/legal/#cookies"
            onClick={() => setManualOpen(false)}
            className="font-medium text-accent transition-colors hover:text-accent-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Privacy &amp; Cookies
          </Link>
        </div>
      </div>
    </aside>
  );
}

export function CookieSettingsButton() {
  return (
    <button
      type="button"
      onClick={() => {
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event(OPEN_EVENT));
        }
      }}
      className="cursor-pointer text-left transition-colors hover:text-obsidian-link motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-obsidian-link"
    >
      Cookie &amp; Storage Notice
    </button>
  );
}
