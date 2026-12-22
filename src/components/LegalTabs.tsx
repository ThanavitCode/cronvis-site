"use client";

import {
  Suspense,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "next/navigation";
import { Printer } from "lucide-react";
import {
  hasPlaceholderContact,
  hasPlaceholderEmail,
  siteConfig,
} from "@/config/site";

type LegalTab = "terms" | "disclaimer" | "privacy" | "imprint";

const TABS: { id: LegalTab; label: string }[] = [
  { id: "terms", label: "Terms & Scope" },
  { id: "disclaimer", label: "Regulatory Disclaimer" },
  { id: "privacy", label: "Privacy & GDPR" },
  { id: "imprint", label: "Imprint / Legal Notice" },
];

function parseTabParam(raw: string | null): LegalTab | null {
  if (raw === "security") {
    return "privacy";
  }
  if (
    raw === "terms" ||
    raw === "disclaimer" ||
    raw === "privacy" ||
    raw === "imprint"
  ) {
    return raw;
  }
  return null;
}

function parseHashTarget(
  hash: string,
): { tab: LegalTab; scrollToId?: string } | null {
  const raw = hash.replace(/^#/, "").trim().toLowerCase();
  if (!raw) return null;
  if (raw === "cookies") {
    return { tab: "privacy", scrollToId: "cookies" };
  }
  if (raw === "security") {
    return { tab: "privacy" };
  }
  if (
    raw === "terms" ||
    raw === "disclaimer" ||
    raw === "privacy" ||
    raw === "imprint"
  ) {
    return { tab: raw };
  }
  return null;
}

function maskPlaceholder(value: string): string {
  return /\[YOUR\s+|yourdomain\.com|your-handle/i.test(value)
    ? "Pending launch setup"
    : value;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function scrollTargetIntoView(targetId: string, instant: boolean) {
  const target = document.getElementById(targetId);
  if (!target) return;
  void target.offsetHeight;
  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  target.scrollIntoView({
    behavior: instant || prefersReduced ? "instant" : "smooth",
    block: "start",
  });
}

function TabQuerySync({ onSync }: { onSync: (tab: LegalTab) => void }) {
  const searchParams = useSearchParams();
  const raw = searchParams.get("tab");

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      parseHashTarget(window.location.hash)
    ) {
      return;
    }
    const parsed = parseTabParam(raw);
    if (parsed) {
      onSync(parsed);
    }
  }, [raw, onSync]);

  return null;
}

export function LegalTabs() {
  const [activeTab, setActiveTab] = useState<LegalTab>("terms");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const termsPanelRef = useRef<HTMLDivElement | null>(null);
  const disclaimerPanelRef = useRef<HTMLDivElement | null>(null);
  const privacyPanelRef = useRef<HTMLDivElement | null>(null);
  const imprintPanelRef = useRef<HTMLDivElement | null>(null);
  const pendingScrollRef = useRef<{ id: string; instant: boolean } | null>(
    null,
  );
  const userSelectingUntilRef = useRef<number>(0);
  const { pricing } = siteConfig;
  const contactIsPlaceholder = hasPlaceholderContact();
  const emailIsPlaceholder = hasPlaceholderEmail();

  const getPanelEl = useCallback((id: LegalTab): HTMLDivElement | null => {
    if (id === "terms") return termsPanelRef.current;
    if (id === "disclaimer") return disclaimerPanelRef.current;
    if (id === "privacy") return privacyPanelRef.current;
    return imprintPanelRef.current;
  }, []);

  const selectTab = useCallback((next: LegalTab) => {
    userSelectingUntilRef.current = performance.now() + 300;
    pendingScrollRef.current = null;
    setActiveTab(next);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `/legal/#${next}`);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const syncFromHash = (instant: boolean) => {
      const parsed = parseHashTarget(window.location.hash);
      if (!parsed) return;
      if (parsed.scrollToId) {
        pendingScrollRef.current = { id: parsed.scrollToId, instant };
      } else {
        pendingScrollRef.current = null;
      }

      const panel = getPanelEl(parsed.tab);
      if (panel && !panel.hasAttribute("hidden") && parsed.scrollToId) {
        const pending = pendingScrollRef.current;
        pendingScrollRef.current = null;
        if (pending) {
          window.requestAnimationFrame(() => {
            scrollTargetIntoView(pending.id, pending.instant);
          });
        }
        return;
      }

      setActiveTab(parsed.tab);
    };

    const rafId = window.requestAnimationFrame(() => syncFromHash(true));
    const onHashChange = () => syncFromHash(false);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [getPanelEl]);

  useIsomorphicLayoutEffect(() => {
    for (const tab of TABS) {
      const panel = getPanelEl(tab.id);
      if (!panel) continue;
      if (activeTab === tab.id) {
        panel.removeAttribute("hidden");
      } else {
        panel.setAttribute("hidden", "until-found");
      }
    }

    const pending = pendingScrollRef.current;
    if (!pending) return;
    const activePanel = getPanelEl(activeTab);
    const target = document.getElementById(pending.id);
    if (!activePanel || !target || !activePanel.contains(target)) return;

    pendingScrollRef.current = null;
    if (pending.instant) {
      scrollTargetIntoView(pending.id, true);
    }
    const rafId = window.requestAnimationFrame(() => {
      scrollTargetIntoView(pending.id, pending.instant);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [activeTab, getPanelEl]);

  useEffect(() => {
    const cleanups: Array<() => void> = [];
    for (const tab of TABS) {
      const panel = getPanelEl(tab.id);
      if (!panel) continue;
      const onBeforeMatch = () => {
        if (performance.now() < userSelectingUntilRef.current) return;
        setActiveTab(tab.id);
        if (typeof window !== "undefined") {
          const currentTarget = parseHashTarget(window.location.hash);
          if (currentTarget?.tab !== tab.id) {
            window.history.replaceState(null, "", `/legal/#${tab.id}`);
          }
        }
      };
      panel.addEventListener("beforematch", onBeforeMatch);
      cleanups.push(() => {
        panel.removeEventListener("beforematch", onBeforeMatch);
      });
    }
    return () => {
      for (const cleanup of cleanups) {
        cleanup();
      }
    };
  }, [getPanelEl]);

  function handleTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") {
      nextIdx = (idx + 1) % TABS.length;
    } else if (e.key === "ArrowLeft") {
      nextIdx = (idx - 1 + TABS.length) % TABS.length;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = TABS.length - 1;
    }
    if (nextIdx !== null) {
      e.preventDefault();
      const targetTab = TABS[nextIdx];
      selectTab(targetTab.id);
      tabRefs.current[nextIdx]?.focus();
    }
  }

  const activeLabel = TABS.find((t) => t.id === activeTab)?.label ?? TABS[0].label;

  return (
    <div className="space-y-6 print:space-y-0">
      <Suspense fallback={null}>
        <TabQuerySync onSync={setActiveTab} />
      </Suspense>
      {/* Editorial Underline Tab Bar */}
      <div
        role="tablist"
        aria-label="Legal sections"
        className="no-print flex flex-wrap gap-x-5 gap-y-1 border-b border-rule"
      >
        {TABS.map((tab, idx) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={`legal-tab-${tab.id}`}
              type="button"
              role="tab"
              tabIndex={active ? 0 : -1}
              aria-selected={active}
              aria-controls={tab.id}
              onClick={() => selectTab(tab.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={`-mb-px cursor-pointer border-b-2 pb-2.5 pt-1 text-xs font-medium transition-colors sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${
                active
                  ? "border-ink font-semibold text-ink"
                  : "border-transparent text-ink-muted hover:border-rule-strong hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Document Sheet */}
      <div className="print-sheet min-w-0 overflow-hidden rounded-md border border-rule bg-sheet">
        {/* Document-Control Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule bg-paper px-6 py-4 sm:px-8 print:bg-white print:px-0">
          <div className="min-w-0 space-y-0.5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink">
              Terms &amp; Policies · Reference Sheet
            </p>
            <p className="font-mono text-[11px] text-ink-muted">
              Section: {activeLabel} · Rev. 2.0 · Effective 18 Dec 2026
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="no-print inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-sm border border-rule bg-sheet px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-rule-strong hover:bg-recessed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Printer className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>Print / Save A4</span>
          </button>
        </div>

        <div className="min-w-0 p-6 text-sm leading-relaxed text-ink-secondary sm:p-8 print:px-0 print:py-5">
          <div
            ref={termsPanelRef}
            id="terms"
            role="tabpanel"
            tabIndex={activeTab === "terms" ? 0 : -1}
            aria-labelledby="legal-tab-terms"
            className="max-w-[68ch] space-y-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xs"
          >
              <div>
                <h2 className="text-base font-semibold tracking-tight text-ink sm:text-lg">
                  1. B2B Software Engineering Scope Only
                </h2>
                <p className="mt-2">
                  {siteConfig.brandName} ({maskPlaceholder(siteConfig.legalEntity)}) provides
                  business-to-business (B2B only) custom Next.js, React, and
                  TypeScript frontend and portal software engineering services.
                  We deliver source code, build scripts, and technical
                  configuration directly to the client&apos;s repository and
                  hosting environment.
                </p>
              </div>

              <div className="border-t border-rule-subtle pt-5">
                <h2 className="text-base font-semibold tracking-tight text-ink sm:text-lg">
                  2. Entry Evaluation, Payment Terms &amp; VAT
                </h2>
                <p className="mt-2">
                  Subject to the individually signed SOW order form, each
                  engagement is billed as a{" "}
                  <strong className="font-semibold text-ink">
                    single 100% upfront EUR B2B invoice
                  </strong>
                  . Payment constitutes a{" "}
                  <strong className="font-semibold text-ink">
                    non-refundable booking and kickoff fee
                  </strong>{" "}
                  reserving sprint capacity and starter architecture (except as
                  set out under our on-time staging commitment in Section 3).
                </p>
                <ul className="mt-3 list-disc space-y-2 pl-5">
                  <li>
                    <strong className="font-semibold text-ink">
                      Free Self-Serve Branded Workbenches &amp; Optional Free
                      15-Min Sample-File Review (€0):
                    </strong>{" "}
                    prospective B2B buyers can test the live browser-only EUDR
                    &amp; PPWR workbenches in their firm&apos;s palette and
                    request an optional 15-minute review on one anonymized
                    supplier file (live screenshare or 3-minute walkthrough
                    video) prior to signing any SOW.
                  </li>
                  <li>
                    <strong className="font-semibold text-ink">
                      Direct Full Builds (€
                      {pricing.portal.toLocaleString("en-IE")} introductory /
                      standard {pricing.portalStandardRange}, €
                      {pricing.dualModule.toLocaleString("en-IE")} Dual-Module
                      static bundle cap, optional +€900 direct TRACES NT
                      Acceptance bridge billed outside the static cap, €
                      {pricing.customApp.toLocaleString("en-IE")} Custom
                      Multi-Workspace):
                    </strong>{" "}
                    100% upfront in one EUR invoice per signed SOW order form.
                  </li>
                  <li>
                    <strong className="font-semibold text-ink">
                      Post-Launch Optional Maintenance:
                    </strong>{" "}
                    €{pricing.maintenancePerUpdate.toLocaleString("en-IE")}
                    /update (100% upfront); €
                    {pricing.maintenanceHourly.toLocaleString("en-IE")}/hr billed
                    as prepaid 5h (€750) or 10h (€1,500) blocks (or 100% upfront
                    for 1–4h spot work).
                  </li>
                </ul>
                <p className="mt-3">
                  <strong className="font-semibold text-ink">
                    Payment method:
                  </strong>{" "}
                  <strong className="font-semibold text-ink">
                    Wise EUR bank transfer only
                  </strong>{" "}
                  against a single 100% upfront EUR B2B invoice per signed SOW
                  order form. {siteConfig.vatNote}
                </p>
              </div>

              <div className="border-t border-rule-subtle pt-5">
                <h2 className="text-base font-semibold tracking-tight text-ink sm:text-lg">
                  3. Staging Gate, Acceptance, Cure Period &amp; Stalled Sprints
                </h2>
                <p className="mt-2">
                  <strong className="font-semibold text-ink">
                    Clock-start rule:
                  </strong>{" "}
                  all delivery timelines (5 business days single portal; 7–10
                  business days dual-module; 3–4 weeks multi-workspace) begin
                  only once the signed SOW order form, cleared Wise EUR bank
                  transfer, and all required intake assets are received.
                </p>
                <p className="mt-2.5">
                  Each SOW deliverable is reviewed on a staging URL against an
                  agreed{" "}
                  <strong className="font-semibold text-ink">
                    3–6 bullet SOW checklist
                  </strong>
                  .{" "}
                  <strong className="font-semibold text-ink">
                    Deemed acceptance
                  </strong>{" "}
                  occurs after{" "}
                  <strong className="font-semibold text-ink">
                    14 calendar days (10 business days)
                  </strong>{" "}
                  if we receive no written notice of{" "}
                  <em>material non-conformance</em> (excluding new features,
                  subjective aesthetic preferences, and legal/regulatory
                  sign-off).
                </p>
                <p className="mt-2.5">
                  <strong className="font-semibold text-ink">
                    Staging gate &amp; repository transfer:
                  </strong>{" "}
                  private GitHub repository transfer (and any agreed deployment
                  credentials) takes place upon staging acceptance and cleared
                  Wise EUR transfer; unaccepted staging previews expire after 14
                  calendar days. Sprints paused or silent for more than 14
                  calendar days are archived and may incur a €250–€490 restart
                  fee to re-book studio capacity.
                </p>
                <p className="mt-2.5">
                  <strong className="font-semibold text-ink">
                    Cure period &amp; on-time commitment:
                  </strong>{" "}
                  we do not offer unconditional money-back guarantees. Instead,
                  delivered code carries a{" "}
                  <strong className="font-semibold text-ink">
                    5-business-day cure period
                  </strong>{" "}
                  for documented material specification defects, plus an{" "}
                  <strong className="font-semibold text-ink">
                    on-time staging commitment
                  </strong>
                  : if we miss the agreed staging date after receiving all
                  required intake assets, the client may cancel{" "}
                  <em>prior to</em> staging delivery for a refund of unstarted or
                  undelivered work.
                </p>
              </div>

              <div className="border-t border-rule-subtle pt-5">
                <h2 className="text-base font-semibold tracking-tight text-ink sm:text-lg">
                  4. Source Code Ownership, Usage Scope &amp; Bug-Fix Window
                </h2>
                <p className="mt-2">
                  Upon full payment and staging acceptance, the client receives
                  100% ownership of custom
                  code created for their engagement with zero recurring licensing
                  fees. We structure custom deliverables and starter-architecture
                  rights for{" "}
                  <strong className="font-semibold text-ink">
                    internal business and client-portal operation
                  </strong>{" "}
                  (excluding broad commercial resale or re-licensing of the
                  underlying starter framework unless separately agreed in the
                  SOW; cross-border buyers, including in Germany such as § 50a
                  EStG, should confirm any withholding-tax or treaty-exemption
                  requirements with their tax advisor). Every full build (€
                  {pricing.portal.toLocaleString("en-IE")}–€
                  {pricing.customApp.toLocaleString("en-IE")}) includes a
                  30-calendar-day regression bug-fix window covering defects in
                  delivered code against the agreed Statement of Work.
                </p>
              </div>

              <div className="border-t border-rule-subtle pt-5">
                <h2 className="text-base font-semibold tracking-tight text-ink sm:text-lg">
                  5. Limitation of Liability &amp; Governing Law
                </h2>
                <p className="mt-2">
                  To the maximum extent permitted by applicable law, except in
                  cases of gross negligence or wilful misconduct (or where
                  liability cannot be excluded by mandatory law), total aggregate
                  liability arising from any engagement is capped at the total
                  fees actually paid by the client for that specific engagement
                  (or the prior 12 months, whichever is less), excluding
                  indirect, consequential, or lost-profit damages, customs
                  demurrage, and regulatory fines. Governing jurisdiction:{" "}
                  <span className="font-mono text-ink">
                    {maskPlaceholder(siteConfig.governingJurisdiction)}
                  </span>
                  . English is the controlling contract and repository language;
                  any optional localized DE/FR/NL UI labels use client-reviewed
                  copy.
                </p>
              </div>
            </div>

          <div
            ref={disclaimerPanelRef}
            id="disclaimer"
            role="tabpanel"
            tabIndex={activeTab === "disclaimer" ? 0 : -1}
            aria-labelledby="legal-tab-disclaimer"
            hidden
            className="max-w-[68ch] space-y-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xs"
          >
              <div>
                <h2 className="text-base font-semibold tracking-tight text-ink sm:text-lg">
                  Not Legal Advice, Auditing, or Regulatory Representation
                </h2>
                <p className="mt-2">
                  {siteConfig.brandName} is not a law firm, accredited
                  verification body, EUDR operator/trader, or PPWR Authorised
                  Representative (Art. 17 or Art. 45). All pre-flight checks,
                  TARIC references, and Art. 16 / Annex VIII exports are
                  technical data-formatting assistance utilities only, not
                  compliance verdicts.
                </p>
              </div>

              <div className="border-t border-rule-subtle pt-5">
                <h2 className="text-base font-semibold tracking-tight text-ink sm:text-lg">
                  Client Sole Responsibility &amp; AI-Assisted Tooling
                </h2>
                <p className="mt-2">
                  The client firm and its EU operators retain sole legal
                  responsibility for reviewing all delivered code and outputs,
                  verifying deforestation-free cutoffs, Art. 2(40)
                  country-of-origin legality, TRACES NT Due Diligence Statement
                  accuracy, packaging lab testing, PPWR Art. 15(3)/18(7)
                  5/10-year retention, Art. 39(2) DoC updates, Art. 12(9) artwork
                  transitions, Declaration of Conformity signing, and national
                  PRO trademark licenses (including any Green Dot / DigiDot
                  usage). We may use modern AI-assisted development tools during
                  drafting, and we review and build-verify all deliverables prior
                  to handoff.
                </p>
              </div>

              <div className="border-t border-rule-subtle pt-5">
                <h2 className="text-base font-semibold tracking-tight text-ink sm:text-lg">
                  Synthetic Demos
                </h2>
                <p className="mt-2">
                  All sample plots, companies, and presets in{" "}
                  <span className="font-mono text-ink">
                    /demos/eudr-preflight
                  </span>{" "}
                  and{" "}
                  <span className="font-mono text-ink">/demos/ppwr-pack</span>{" "}
                  are synthetic specimens we created solely to demonstrate
                  engineering quality.
                </p>
              </div>
            </div>

          <div
            ref={privacyPanelRef}
            id="privacy"
            role="tabpanel"
            tabIndex={activeTab === "privacy" ? 0 : -1}
            aria-labelledby="legal-tab-privacy"
            hidden
            className="min-w-0 max-w-[68ch] space-y-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xs"
          >
              <div>
                <h2 className="text-base font-semibold tracking-tight text-ink sm:text-lg">
                  Zero Server Uploads &amp; Consent-First Measurement
                </h2>
                <p className="mt-2">
                  We serve this website as static HTML/CSS/JS with no backend
                  database and self-hosted{" "}
                  <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-xs text-ink">
                    .woff2
                  </code>{" "}
                  fonts (zero external Google Fonts runtime calls). On{" "}
                  <span className="font-mono text-ink">cronvis.com</span>, we
                  load Google tag{" "}
                  <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-xs text-ink">
                    GTM-TF7JMN9M
                  </code>{" "}
                  (linked to Google Ads destination{" "}
                  <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-xs text-ink">
                    AW-18645960562
                  </code>
                  ) strictly in Google Consent Mode v2 default-denied mode (0
                  cookies set by default;{" "}
                  <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-xs text-ink">
                    ad_personalization
                  </code>{" "}
                  always denied).{" "}
                  <strong className="font-semibold text-ink">
                    Client-delivered portals ship with zero Google tags and zero
                    cookies.
                  </strong>
                </p>
              </div>

              <div className="border-t border-rule-subtle pt-5">
                <h2 className="text-base font-semibold tracking-tight text-ink sm:text-lg">
                  Client-Side Processing of GeoJSON &amp; Packaging Data
                </h2>
                <p className="mt-2">
                  All{" "}
                  <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-xs text-ink">
                    .geojson
                  </code>
                  ,{" "}
                  <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-xs text-ink">
                    .kml
                  </code>
                  ,{" "}
                  <code className="rounded-xs bg-recessed px-1 py-0.5 font-mono text-xs text-ink">
                    .csv
                  </code>
                  , and PPWR Art. 16 inputs loaded into our live demos execute
                  100% locally in your browser memory: nothing is uploaded to or
                  logged on any external server, avoiding cross-border GDPR
                  exposure for farmer coordinates or supplier BOMs.
                </p>
              </div>

              <div className="border-t border-rule-subtle pt-5">
                <h2 className="text-base font-semibold tracking-tight text-ink sm:text-lg">
                  Hosting Access Logs &amp; External Calendar Links
                </h2>
                <p className="mt-2">
                  Static hosting infrastructure (your chosen EU web server or
                  Cloudflare Pages) processes standard transient HTTP request
                  metadata (IP address, user agent, timestamp) for network
                  delivery and abuse prevention. If you open an optional
                  external calendar link (Google Calendar, Outlook 365, or
                  Outlook.com) or send an inquiry via your own email client,
                  that provider&apos;s own privacy notice governs data submitted
                  there.
                </p>
              </div>

              <div className="border-t border-rule-subtle pt-5">
                <h2 className="text-base font-semibold tracking-tight text-ink sm:text-lg">
                  Client Deployments
                </h2>
                <p className="mt-2">
                  Custom portals we build for your firm ship with{" "}
                  <strong className="font-semibold text-ink">
                    zero Google tags and zero cookies
                  </strong>{" "}
                  and are delivered directly into your chosen infrastructure
                  (browser-only static hosting or your EU-region cloud) under
                  your own privacy policy and Data Processing Agreements.
                </p>
              </div>

              <div
                id="cookies"
                className="scroll-mt-24 border-t border-rule-subtle pt-5"
              >
                <h2 className="text-base font-semibold tracking-tight text-ink sm:text-lg">
                  Cookie &amp; Browser Storage Disclosure (§ 25 TDDDG / Art.
                  5(3) ePrivacy)
                </h2>
                <p className="mt-2">
                  {siteConfig.brandName} sets{" "}
                  <strong className="font-semibold text-ink">
                    0 HTTP cookies by default
                  </strong>
                  . Our Google tag (
                  <span className="font-mono text-ink">GTM-TF7JMN9M</span> /{" "}
                  <span className="font-mono text-ink">AW-18645960562</span>)
                  initializes in Consent Mode v2 with{" "}
                  <span className="font-mono text-ink">ad_storage</span>,{" "}
                  <span className="font-mono text-ink">analytics_storage</span>,{" "}
                  <span className="font-mono text-ink">ad_user_data</span>, and{" "}
                  <span className="font-mono text-ink">ad_personalization</span>{" "}
                  all set to{" "}
                  <span className="font-mono text-ink">denied</span>. An
                  optional first-party ad-click measurement cookie (
                  <span className="font-mono text-ink">_gcl_au</span>) is set
                  only if you explicitly click{" "}
                  <strong className="font-semibold text-ink">
                    Allow Ad Measurement
                  </strong>{" "}
                  under{" "}
                  <strong className="font-semibold text-ink">
                    Art. 6(1)(a) GDPR
                  </strong>{" "}
                  and{" "}
                  <strong className="font-semibold text-ink">
                    § 25(1) TDDDG
                  </strong>{" "}
                  (
                  <span className="font-mono text-ink">ad_personalization</span>{" "}
                  remains permanently{" "}
                  <span className="font-mono text-ink">denied</span>). You can
                  change your choice, reset consent to denied, or clear local
                  storage and{" "}
                  <span className="font-mono text-ink">_gcl_au</span> at any
                  time via{" "}
                  <strong className="font-semibold text-ink">
                    Cookie &amp; Storage Notice
                  </strong>{" "}
                  in the site footer. Client-delivered portals ship with zero
                  Google tags and zero cookies.
                </p>

                <div
                  tabIndex={0}
                  role="region"
                  aria-label="Cookie and browser storage inventory"
                  className="cv-table-scroll mt-4 rounded-sm border border-rule"
                >
                  <table className="w-full min-w-[540px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-rule bg-paper font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                        <th scope="col" className="px-3.5 py-2.5">
                          Key / Mechanism
                        </th>
                        <th scope="col" className="px-3.5 py-2.5">
                          Storage
                        </th>
                        <th scope="col" className="px-3.5 py-2.5">
                          Purpose &amp; Basis
                        </th>
                        <th scope="col" className="px-3.5 py-2.5">
                          Retention
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-rule-subtle bg-sheet">
                      <tr className="align-top">
                        <th
                          scope="row"
                          className="px-3.5 py-2.5 font-mono font-semibold text-ink"
                        >
                          HTTP Cookies (_gcl_au)
                        </th>
                        <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-[11px] font-semibold text-status-pass">
                          0 by default (opt-in)
                        </td>
                        <td className="px-3.5 py-2.5 text-ink-secondary">
                          0 cookies set by default (Consent Mode v2 denied).
                          Optional Google Ads click-measurement cookie via
                          GTM-TF7JMN9M / AW-18645960562 only upon explicit
                          Art. 6(1)(a) GDPR / § 25(1) TDDDG opt-in;
                          ad_personalization always denied.
                        </td>
                        <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-[11px] text-ink-muted">
                          90 days on opt-in
                        </td>
                      </tr>
                      <tr className="align-top">
                        <th
                          scope="row"
                          className="px-3.5 py-2.5 font-mono font-semibold text-ink"
                        >
                          cronvis:ad-consent:v1
                        </th>
                        <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-[11px] text-ink-secondary">
                          localStorage
                        </td>
                        <td className="px-3.5 py-2.5 text-ink-secondary">
                          Stores your Essential Only (denied) or Allow Ad
                          Measurement (granted) choice (§ 25(2) Nr. 2 TDDDG /
                          strictly necessary).
                        </td>
                        <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-[11px] text-ink-muted">
                          Clears on manual reset
                        </td>
                      </tr>
                      <tr className="align-top">
                        <th
                          scope="row"
                          className="px-3.5 py-2.5 font-mono font-semibold text-ink"
                        >
                          cronvis:whitelabel:v1
                        </th>
                        <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-[11px] text-ink-secondary">
                          sessionStorage
                        </td>
                        <td className="px-3.5 py-2.5 text-ink-secondary">
                          Optional demo branding preview (firm name &amp; accent
                          color); strictly necessary for explicit preview
                          choice.
                        </td>
                        <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-[11px] text-ink-muted">
                          Clears on tab close
                        </td>
                      </tr>
                      <tr className="align-top">
                        <th
                          scope="row"
                          className="px-3.5 py-2.5 font-mono font-semibold text-ink"
                        >
                          cronvis:cookie-notice:v1
                        </th>
                        <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-[11px] text-ink-secondary">
                          localStorage
                        </td>
                        <td className="px-3.5 py-2.5 text-ink-secondary">
                          Remembers dismissal of the consent notice (§ 25(2) Nr.
                          2 TDDDG / strictly necessary).
                        </td>
                        <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-[11px] text-ink-muted">
                          Clears on manual reset
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="border-t border-rule-subtle pt-5">
                <h2 className="text-base font-semibold tracking-tight text-ink sm:text-lg">
                  Direct Scope &amp; Booking Submissions
                </h2>
                <p className="mt-2">
                  When you click{" "}
                  <strong className="font-semibold text-ink">
                    Send Scope Brief
                  </strong>{" "}
                  or{" "}
                  <strong className="font-semibold text-ink">
                    Send Booking Request
                  </strong>
                  , only the contact and project-scoping fields you voluntarily
                  entered (never raw supplier farm files or packaging BOMs) are
                  transmitted via Cronvis&apos;s first-party submission endpoint
                  (<span className="font-mono text-ink">api.cronvis.com</span>,
                  running on Cloudflare Workers &amp; Cloudflare Email Service,
                  zero cookies, zero third-party form vendors) directly to{" "}
                  <span className="font-mono text-ink">
                    {siteConfig.email}
                  </span>{" "}
                  and handled by the {siteConfig.brandName} team operating
                  across Finland (EU) and Thailand to respond to your
                  pre-contractual inquiry under{" "}
                  <strong className="font-semibold text-ink">
                    Art. 6(1)(b) GDPR
                  </strong>
                  . If you arrive from a paid search link (
                  <span className="font-mono text-ink">gclid</span> /{" "}
                  <span className="font-mono text-ink">utm_*</span>), that URL
                  referral identifier is held transiently in page memory only
                  (zero cookies, zero browser storage) and transmitted solely if
                  you click{" "}
                  <strong className="font-semibold text-ink">
                    Send Scope Brief
                  </strong>{" "}
                  or{" "}
                  <strong className="font-semibold text-ink">
                    Send Booking Request
                  </strong>{" "}
                  so our team can measure ad effectiveness. Where a paid search
                  click identifier is present, an optional unchecked consent box
                  lets you opt in under{" "}
                  <strong className="font-semibold text-ink">
                    Art. 6(1)(a) GDPR
                  </strong>{" "}
                  to EEA ad-click measurement (Ad Personalization is always
                  Denied; browser-side Google Ads conversion events respect your
                  Consent Mode v2 choice with 0 cookies by default). All live
                  EUDR &amp; PPWR workbenches remain 100% browser-only with{" "}
                  <strong className="font-semibold text-ink">
                    0 B uploaded
                  </strong>
                  .
                </p>
              </div>

              <div className="border-t border-rule-subtle pt-5">
                <h2 className="text-base font-semibold tracking-tight text-ink sm:text-lg">
                  Private Security &amp; DPIA Briefings (Under NDA)
                </h2>
                <p className="mt-2">
                  Detailed system architecture diagrams, browser-isolation
                  header configurations, and our internal validation rule
                  specifications are treated as proprietary engineering IP. Upon
                  request, we share a private DPIA &amp; security briefing with
                  your firm&apos;s IT team or Data Protection Officer during
                  your 15-minute scoping review or under NDA.
                </p>
              </div>
            </div>

          <div
            ref={imprintPanelRef}
            id="imprint"
            role="tabpanel"
            tabIndex={activeTab === "imprint" ? 0 : -1}
            aria-labelledby="legal-tab-imprint"
            hidden
            className="max-w-[68ch] space-y-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xs"
          >
              <div>
                <h2 className="text-base font-semibold tracking-tight text-ink sm:text-lg">
                  Imprint / Legal Provider Notice (Aligned with § 5 DDG
                  Conventions)
                </h2>
                <p className="mt-1.5 text-xs text-ink-muted">
                  Provided for transparency when serving B2B clients across the
                  EU and DACH market (aligned with § 5 DDG conventions, effective
                  May 2024).
                </p>
              </div>

              {contactIsPlaceholder && (
                <div className="rounded-sm border border-status-fix-border bg-status-fix-bg px-3.5 py-2.5 font-mono text-[11px] text-ink">
                  Pre-launch preview: legal operator details are finalized prior
                  to live deployment.
                </div>
              )}

              <dl className="divide-y divide-rule border-y border-rule text-xs sm:text-sm">
                <div className="grid gap-1 py-3 sm:grid-cols-3">
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Provider / Legal Entity
                  </dt>
                  <dd className="font-medium text-ink sm:col-span-2">
                    {maskPlaceholder(siteConfig.legalEntity)}
                  </dd>
                </div>
                <div className="grid gap-1 py-3 sm:grid-cols-3">
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Responsible Principal
                  </dt>
                  <dd className="font-medium text-ink sm:col-span-2">
                    {maskPlaceholder(siteConfig.founderName)}
                  </dd>
                </div>
                <div className="grid gap-1 py-3 sm:grid-cols-3">
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Postal Address
                  </dt>
                  <dd className="font-medium text-ink sm:col-span-2">
                    {maskPlaceholder(siteConfig.postalAddress) ===
                      "Pending launch setup" ||
                    maskPlaceholder(siteConfig.country) ===
                      "Pending launch setup"
                      ? "Pending launch setup"
                      : `${siteConfig.postalAddress}, ${siteConfig.country}`}
                  </dd>
                </div>
                <div className="grid gap-1 py-3 sm:grid-cols-3">
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Electronic Contact
                  </dt>
                  <dd className="font-mono text-ink sm:col-span-2">
                    {emailIsPlaceholder ? (
                      <span className="text-ink-muted">
                        Pending launch setup
                      </span>
                    ) : (
                      <a
                        href={`mailto:${siteConfig.email}`}
                        className="text-accent hover:text-accent-hover hover:underline"
                      >
                        {siteConfig.email}
                      </a>
                    )}
                  </dd>
                </div>
              </dl>
            </div>
        </div>
      </div>
    </div>
  );
}
