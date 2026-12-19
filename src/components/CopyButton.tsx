"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

interface CopyButtonProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  variant?: "default" | "light" | "dark" | "subtle";
  className?: string;
}

export function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Copied",
  variant = "default",
  className = "",
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    let ok = false;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok && typeof document !== "undefined") {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        ok = document.execCommand("copy");
        document.body.removeChild(textarea);
      } catch {
        ok = false;
      }
    }

    if (ok) {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
      setCopied(true);
      timeoutRef.current = window.setTimeout(() => {
        setCopied(false);
        timeoutRef.current = null;
      }, 2000);
    }
  }

  const baseStyles =
    "inline-flex items-center justify-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors motion-reduce:transition-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2";

  const variantStyles =
    variant === "dark"
      ? "border-obsidian-rule bg-obsidian-raised text-obsidian-ink hover:border-obsidian-muted hover:bg-obsidian focus-visible:ring-obsidian-link focus-visible:ring-offset-obsidian"
      : variant === "subtle"
        ? "border-rule bg-recessed/70 text-ink-secondary hover:border-rule-strong hover:bg-recessed hover:text-ink"
        : "border-rule bg-sheet text-ink hover:border-rule-strong hover:bg-paper";

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`${baseStyles} ${variantStyles} ${className}`}
      aria-live="polite"
    >
      {copied ? (
        <>
          <Check
            className={`h-3.5 w-3.5 ${
              variant === "dark" ? "text-status-pass-bg" : "text-status-pass"
            }`}
            aria-hidden="true"
          />
          <span>{copiedLabel}</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
