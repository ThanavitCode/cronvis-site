"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ShieldCheck, X } from "lucide-react";

const NOTICE_KEY = "cronvis:cookie-notice:v1";
const NOTICE_EVENT = "cronvis:cookie-notice-change";
const OPEN_EVENT = "cronvis:open-cookie-notice";
const WHITE_LABEL_STORAGE_KEY = "cronvis:whitelabel:v1";
const WHITE_LABEL_EVENT = "cronvis:whitelabel-change";

declare global {
  interface Window {
    __cronvisAdAttr?: Record<string, string>;
  }
}

function subscribeNotice(cb: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  const handleCustom = () => cb();
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === NOTICE_KEY) {
      cb();
    }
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

function persistAcknowledged(): void {
  try {
    window.localStorage.setItem(NOTICE_KEY, "acknowledged");
  } catch {
    // Ignore privacy-mode or storage quota errors
  }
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
    return () => {
      window.removeEventListener(OPEN_EVENT, handleOpen);
    };
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        persistAcknowledged();
        setManualOpen(false);
        setClearedFeedback(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isVisible]);

  if (!isVisible) {
    return null;
  }

  function handleAcknowledge() {
    persistAcknowledged();
    setManualOpen(false);
    setClearedFeedback(false);
  }

  function handleClearStorage() {
    try {
      window.localStorage.removeItem(NOTICE_KEY);
    } catch {
      // Ignore storage access errors
    }
    try {
      window.sessionStorage.removeItem(WHITE_LABEL_STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
    delete window.__cronvisAdAttr;
    window.dispatchEvent(new Event(NOTICE_EVENT));
    window.dispatchEvent(new Event(WHITE_LABEL_EVENT));
    setClearedFeedback(true);
  }

  return (
    <aside
      aria-label="Zero-cookie and browser storage disclosure"
      className="fixed inset-x-3 bottom-3 z-50 no-print sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-[26rem] max-w-[calc(100vw-1.5rem)]"
    >
      <div className="rounded-sm border border-rule-strong border-t-2 border-t-ink bg-sheet p-4 text-ink shadow-lg shadow-ink/10">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <ShieldCheck
              className="h-3.5 w-3.5 shrink-0 text-status-pass"
              aria-hidden="true"
            />
            <span className="truncate font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-status-pass">
              Zero Cookies · Zero Trackers
            </span>
          </div>
          <button
            type="button"
            onClick={handleAcknowledge}
            aria-label="Acknowledge and close cookie notice"
            className="shrink-0 cursor-pointer rounded-xs p-1 text-ink-muted transition-colors hover:bg-recessed hover:text-ink motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
          Cronvis sets zero analytics, advertising, or third-party cookies.
          Optional demo branding preferences (session) and hiding this notice
          stay locally in your browser.
        </p>

        {showDetails && (
          <div className="mt-3 space-y-2">
            <dl className="divide-y divide-rule-subtle border-y border-rule py-1 text-[11px]">
              <div className="py-1.5">
                <dt className="flex flex-wrap items-baseline justify-between gap-x-2 font-mono font-semibold text-ink">
                  <span>HTTP Cookies</span>
                  <span className="text-[10px] font-semibold text-status-pass">
                    0 set
                  </span>
                </dt>
                <dd className="mt-0.5 leading-snug text-ink-secondary">
                  Zero session, analytics, advertising, or third-party cookies.
                </dd>
              </div>
              <div className="py-1.5">
                <dt className="flex flex-wrap items-baseline justify-between gap-x-2 font-mono font-semibold text-ink">
                  <span className="break-all">cronvis:whitelabel:v1</span>
                  <span className="text-[10px] font-normal text-ink-muted">
                    sessionStorage
                  </span>
                </dt>
                <dd className="mt-0.5 leading-snug text-ink-secondary">
                  Optional demo brand/color preview only; clears when tab
                  closes.
                </dd>
              </div>
              <div className="py-1.5">
                <dt className="flex flex-wrap items-baseline justify-between gap-x-2 font-mono font-semibold text-ink">
                  <span className="break-all">cronvis:cookie-notice:v1</span>
                  <span className="text-[10px] font-normal text-ink-muted">
                    localStorage
                  </span>
                </dt>
                <dd className="mt-0.5 leading-snug text-ink-secondary">
                  Remembers you dismissed this notice (§ 25(2) Nr. 2 TDDDG /
                  Art. 5(3) ePrivacy).
                </dd>
              </div>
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
                  Cleared (0 cookies, 0 keys)
                </span>
              )}
            </div>
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleAcknowledge}
            className="inline-flex cursor-pointer items-center justify-center rounded-sm bg-ink px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-ink-hover motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1"
          >
            Acknowledge
          </button>
          <button
            type="button"
            aria-expanded={showDetails}
            onClick={() => setShowDetails((prev) => !prev)}
            className="inline-flex cursor-pointer items-center justify-center rounded-sm border border-rule bg-paper px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-rule-strong hover:bg-recessed motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Storage details
          </button>
          <Link
            href="/legal/?tab=privacy#cookies"
            onClick={() => setManualOpen(false)}
            className="ml-auto text-xs font-medium text-accent transition-colors hover:text-accent-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
