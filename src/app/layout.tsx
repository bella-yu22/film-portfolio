import type { Metadata } from "next";
import { Barlow_Condensed, Inter, JetBrains_Mono } from "next/font/google";
import { readPortfolioData } from "@/lib/storage";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  try {
    const data = await readPortfolioData();
    return {
      title: data.site.seoTitle || data.site.brandName,
      description: data.site.seoDescription,
    };
  } catch {
    return {
      title: "Film Portfolio",
      description: "Director & Cinematographer Portfolio",
    };
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let defaultTheme: "forest" | "noir" | "paper" = "forest";
  try {
    const data = await readPortfolioData();
    defaultTheme = data.site.defaultTheme || "forest";
  } catch {
    defaultTheme = "forest";
  }

  return (
    <html
      lang="en"
      data-theme={defaultTheme}
      className={`${barlowCondensed.variable} ${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh antialiased">
        <ThemeProvider defaultTheme={defaultTheme}>{children}</ThemeProvider>
      </body>
    </html>
  );
}
