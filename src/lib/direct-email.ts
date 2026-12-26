export interface DirectEmailResult {
  ok: boolean;
  message: string;
  messageId?: string;
}

const CLICK_ID_KEYS = ["gclid", "gbraid", "wbraid"] as const;

const AD_ATTR_KEYS = [
  "gclid",
  "gbraid",
  "wbraid",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
] as const;

function sanitizeAdValue(raw: string | null | undefined): string {
  return (raw ?? "")
    .trim()
    .replace(/[^\w.:/@+-]/g, "")
    .slice(0, 128);
}

function readSessionClickId(key: (typeof CLICK_ID_KEYS)[number]): string {
  try {
    return sanitizeAdValue(window.sessionStorage.getItem(key));
  } catch {
    return "";
  }
}

export function hasAdClickAttribution(): boolean {
  if (typeof window === "undefined") return false;

  const stored = window.__cronvisAdAttr;
  if (
    stored &&
    CLICK_ID_KEYS.some((key) => Boolean(sanitizeAdValue(stored[key])))
  ) {
    return true;
  }

  const liveParams = new URLSearchParams(window.location.search);
  if (
    CLICK_ID_KEYS.some((key) => Boolean(sanitizeAdValue(liveParams.get(key))))
  ) {
    return true;
  }

  return CLICK_ID_KEYS.some((key) => Boolean(readSessionClickId(key)));
}

export function readAdAttributionFields(): Record<string, string> {
  if (typeof window === "undefined") return {};

  const stored = window.__cronvisAdAttr ?? {};
  const liveParams = new URLSearchParams(window.location.search);
  const merged: Record<string, string> = {};

  for (const key of AD_ATTR_KEYS) {
    const fromLive = sanitizeAdValue(liveParams.get(key));
    const fromStored = sanitizeAdValue(stored[key]);
    const fromSession =
      key === "gclid" || key === "gbraid" || key === "wbraid"
        ? readSessionClickId(key)
        : "";
    const val = fromLive || fromStored || fromSession;
    if (val) {
      merged[key] = val;
    }
  }

  if (Object.keys(merged).length === 0) {
    return {};
  }

  const out: Record<string, string> = {};
  if (merged.gclid) out.google_gclid = merged.gclid;
  if (merged.gbraid) out.google_gbraid = merged.gbraid;
  if (merged.wbraid) out.google_wbraid = merged.wbraid;

  const utmParts: string[] = [];
  if (merged.utm_source) utmParts.push(`source=${merged.utm_source}`);
  if (merged.utm_medium) utmParts.push(`medium=${merged.utm_medium}`);
  if (merged.utm_campaign) utmParts.push(`campaign=${merged.utm_campaign}`);
  if (merged.utm_term) utmParts.push(`term=${merged.utm_term}`);
  if (utmParts.length > 0) {
    out.ad_utm = utmParts.join(" | ");
  }

  out.ad_landing_page =
    sanitizeAdValue(stored.landing_path) ||
    sanitizeAdValue(window.location.pathname) ||
    "/";
  out.ad_click_utc =
    sanitizeAdValue(stored.captured_utc) || new Date().toISOString();

  return out;
}

export async function submitDirectEmail(params: {
  endpoint: string;
  formType?: "scope" | "booking" | "contact";
  subject: string;
  replyTo?: string;
  fields: Record<string, string>;
  adUserDataConsent?: "Granted" | "Denied";
  honeypot?: string;
}): Promise<DirectEmailResult> {
  const controller = new AbortController();
  const timeoutId =
    typeof setTimeout === "function"
      ? setTimeout(() => controller.abort(), 15_000)
      : undefined;
  try {
    const attrFields = readAdAttributionFields();
    const consentFields: Record<string, string> =
      Object.keys(attrFields).length > 0
        ? {
            ad_user_data_consent: params.adUserDataConsent ?? "Denied",
            ad_personalization_consent: "Denied",
          }
        : {};
    const mergedFields: Record<string, string> = {
      ...params.fields,
      ...attrFields,
      ...consentFields,
    };
    const res = await fetch(params.endpoint, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        formType: params.formType ?? "contact",
        subject: params.subject,
        ...(params.replyTo ? { replyTo: params.replyTo } : {}),
        fields: mergedFields,
        _hp: params.honeypot ?? "",
      }),
    });

    const rawText = await res.text();
    let data: { ok?: boolean; message?: string; messageId?: string } = {};
    if (rawText) {
      try {
        const parsed: unknown = JSON.parse(rawText);
        if (typeof parsed === "object" && parsed !== null) {
          data = parsed as {
            ok?: boolean;
            message?: string;
            messageId?: string;
          };
        }
      } catch {
        // Non-JSON response body
      }
    }

    const msg = typeof data.message === "string" ? data.message.trim() : "";

    if (res.status === 429) {
      return {
        ok: false,
        message:
          msg ||
          "Too many requests. Please wait a few minutes or email customerservice@cronvis.com directly.",
      };
    }

    if (res.ok && data.ok === true) {
      const messageId =
        typeof data.messageId === "string" && data.messageId.trim().length > 0
          ? data.messageId.trim()
          : undefined;
      const isHoneypot = Boolean(params.honeypot?.trim());
      if (
        !isHoneypot &&
        Boolean(messageId) &&
        typeof window !== "undefined" &&
        typeof window.gtag === "function"
      ) {
        if (params.adUserDataConsent === "Granted") {
          window.gtag("consent", "update", { ad_user_data: "granted" });
        }
        window.gtag("event", "conversion", {
          send_to: "AW-18645960562/VsBcCKTGutAdEPKOi7tF",
          value: 1.0,
          currency: "THB",
        });
      }
      return {
        ok: true,
        message: msg || "Sent successfully.",
        ...(messageId ? { messageId } : {}),
      };
    }

    return {
      ok: false,
      message:
        msg ||
        "Could not send directly right now. Use Open in Email App or Copy Email below.",
    };
  } catch {
    return {
      ok: false,
      message:
        "Could not send directly right now. Use Open in Email App or Copy Email below.",
    };
  } finally {
    if (timeoutId !== undefined) clearTimeout(timeoutId);
  }
}
