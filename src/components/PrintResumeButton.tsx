"use client";

import React from "react";
import { Printer } from "lucide-react";

export function PrintResumeButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print press-feedback inline-flex items-center gap-2 border border-[var(--hairline-strong)] px-4 py-2 typo-nav text-[14px] tracking-[0.08em] transition-colors hover:border-[var(--fg)] hover:bg-[var(--fg)] hover:text-[var(--bg)] cursor-pointer"
    >
      <Printer className="h-3.5 w-3.5" />
      <span>Download / Print CV</span>
    </button>
  );
}
