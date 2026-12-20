"use client";

import { useState } from "react";
import { Check, ShareNetwork } from "@phosphor-icons/react";

export function ShareLinkButton({ label = "คัดลอกลิงก์แชร์" }: { label?: string }) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (!url) return;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#F5F7FA] hover:bg-[#E2E8FB] text-[#0A0D16] text-[13px] font-semibold transition-colors cursor-pointer"
    >
      {copied ? (
        <Check size={16} className="text-[#0F633A]" aria-hidden="true" />
      ) : (
        <ShareNetwork size={16} className="text-[#0B2499]" aria-hidden="true" />
      )}
      <span>{copied ? "คัดลอกลิงก์แล้ว" : label}</span>
    </button>
  );
}
