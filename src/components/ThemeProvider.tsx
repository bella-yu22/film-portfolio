"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { SiteTheme } from "@/types/portfolio";

interface ThemeContextValue {
  theme: SiteTheme;
  setTheme: (theme: SiteTheme) => void;
  cycleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "forest",
  setTheme: () => undefined,
  cycleTheme: () => undefined,
});

const ORDER: SiteTheme[] = ["forest", "noir", "paper"];

export function ThemeProvider({
  defaultTheme = "forest",
  children,
}: {
  defaultTheme?: SiteTheme;
  children: React.ReactNode;
}) {
  const [theme, setThemeState] = useState<SiteTheme>(defaultTheme);

  useEffect(() => {
    const stored = window.localStorage.getItem("film-portfolio-theme") as SiteTheme | null;
    if (stored && ORDER.includes(stored)) {
      setThemeState(stored);
      document.documentElement.setAttribute("data-theme", stored);
    } else {
      document.documentElement.setAttribute("data-theme", defaultTheme);
    }
  }, [defaultTheme]);

  const setTheme = (next: SiteTheme) => {
    setThemeState(next);
    document.documentElement.setAttribute("data-theme", next);
    window.localStorage.setItem("film-portfolio-theme", next);
  };

  const cycleTheme = () => {
    const idx = ORDER.indexOf(theme);
    const next = ORDER[(idx + 1) % ORDER.length];
    setTheme(next);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, cycleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
