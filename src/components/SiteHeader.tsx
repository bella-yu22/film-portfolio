"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@/components/ThemeProvider";

interface SiteHeaderProps {
  brandName: string;
  overlayMode?: boolean;
  onOpenIndex?: () => void;
}

const THEME_LABELS = {
  forest: "FOREST",
  noir: "NOIR",
  paper: "PAPER",
} as const;

export function SiteHeader({
  brandName,
  overlayMode = false,
  onOpenIndex,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const { theme, cycleTheme } = useTheme();

  // Over full-bleed film frames on the homepage, keep header crisp white for maximum contrast
  const textClass = overlayMode ? "text-white" : "text-[var(--fg)]";

  return (
    <header
      className={`no-print fixed top-0 left-0 right-0 z-50 px-5 md:px-8 pt-5 pb-4 transition-colors duration-200 ${textClass}`}
      style={
        overlayMode
          ? {
              background:
                "linear-gradient(to bottom, rgba(11,34,26,0.78) 0%, rgba(11,34,26,0.28) 65%, rgba(11,34,26,0) 100%)",
            }
          : {
              backgroundColor: "color-mix(in srgb, var(--bg) 92%, transparent)",
              backdropFilter: "blur(8px)",
              borderBottom: "1px solid var(--hairline)",
            }
      }
    >
      <div className="flex items-center justify-between gap-6">
        {/* Top-left: Brand & Primary Works Navigation (Truecolor-inspired) */}
        <div className="flex items-center gap-6 md:gap-9">
          <Link
            href="/"
            className="typo-nav text-[18px] md:text-[20px] tracking-[0.06em] font-extrabold hover:opacity-80 transition-opacity"
          >
            {brandName}
          </Link>

          <nav aria-label="Primary navigation" className="hidden sm:flex items-center gap-6">
            <Link
              href="/"
              className={`typo-nav nav-link ${
                pathname === "/" ? "underline underline-offset-4 decoration-2" : "opacity-80 hover:opacity-100"
              }`}
            >
              Works
            </Link>

            {onOpenIndex ? (
              <button
                type="button"
                onClick={onOpenIndex}
                className="typo-nav nav-link opacity-80 hover:opacity-100 cursor-pointer"
              >
                Index
              </button>
            ) : (
              <Link
                href="/#index"
                className="typo-nav nav-link opacity-80 hover:opacity-100"
              >
                Index
              </Link>
            )}
          </nav>
        </div>

        {/* Top-right: Dedicated Resume / Profile Entry + Subtle Theme Toggle */}
        <div className="flex items-center gap-5 md:gap-7">
          {onOpenIndex && (
            <button
              type="button"
              onClick={onOpenIndex}
              className="sm:hidden typo-nav nav-link opacity-85 hover:opacity-100 cursor-pointer"
            >
              Index
            </button>
          )}

          <Link
            href="/resume"
            className={`typo-nav nav-link ${
              pathname === "/resume"
                ? "underline underline-offset-4 decoration-2 text-[var(--accent)]"
                : "opacity-95 hover:opacity-100"
            }`}
          >
            Resume
          </Link>

          <button
            type="button"
            onClick={cycleTheme}
            title={`Switch palette (Current: ${THEME_LABELS[theme]})`}
            aria-label={`Switch visual palette, current theme ${THEME_LABELS[theme]}`}
            className="press-feedback hidden sm:inline-flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.12em] uppercase opacity-75 hover:opacity-100 cursor-pointer"
          >
            <span
              className="inline-block w-2 h-2 border border-current"
              style={{
                backgroundColor:
                  theme === "forest"
                    ? "#0B221A"
                    : theme === "paper"
                    ? "#F4F5F2"
                    : "#080A09",
              }}
            />
            <span>{THEME_LABELS[theme]}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
