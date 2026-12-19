export interface DirectEmailResult {
  ok: boolean;
  needsActivation?: boolean;
  message: string;
}

export async function submitDirectEmail(params: {
  endpoint: string;
  subject: string;
  replyTo?: string;
  fields: Record<string, string>;
}): Promise<DirectEmailResult> {
  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), 20_000);
  try {
    const res = await fetch(params.endpoint, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        _subject: params.subject,
        _template: "table",
        _captcha: "false",
        ...(params.replyTo ? { _replyto: params.replyTo } : {}),
        ...params.fields,
      }),
    });

    const rawText = await res.text();
    let data: { success?: boolean | string; message?: string } = {};
    if (rawText) {
      try {
        const parsed: unknown = JSON.parse(rawText);
        if (typeof parsed === "object" && parsed !== null) {
          data = parsed as { success?: boolean | string; message?: string };
        }
      } catch {
        // Non-JSON response body
      }
    }

    const msg = typeof data.message === "string" ? data.message : "";
    if (/activat/i.test(msg) || /activat/i.test(rawText)) {
      return {
        ok: false,
        needsActivation: true,
        message:
          msg ||
          "First-time FormSubmit activation pending: check Gmail inbox to activate.",
      };
    }

    if (res.ok && (data.success === true || data.success === "true")) {
      return {
        ok: true,
        message: msg || "Sent successfully.",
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
