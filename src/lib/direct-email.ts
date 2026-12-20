export interface DirectEmailResult {
  ok: boolean;
  message: string;
  messageId?: string;
}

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

export function readAdAttributionFields(): Record<string, string> {
  if (typeof window === "undefined") return {};

  const stored = window.__cronvisAdAttr ?? {};
  const liveParams = new URLSearchParams(window.location.search);
  const merged: Record<string, string> = {};

  for (const key of AD_ATTR_KEYS) {
    const fromLive = sanitizeAdValue(liveParams.get(key));
    const fromStored = sanitizeAdValue(stored[key]);
    const val = fromLive || fromStored;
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
}): Promise<DirectEmailResult> {
  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), 15_000);
  try {
    const mergedFields: Record<string, string> = {
      ...params.fields,
      ...readAdAttributionFields(),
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
        _hp: "",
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
    globalThis.clearTimeout(timeoutId);
  }
}
