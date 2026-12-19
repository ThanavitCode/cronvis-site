export interface DirectEmailResult {
  ok: boolean;
  message: string;
  messageId?: string;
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
        fields: params.fields,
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
