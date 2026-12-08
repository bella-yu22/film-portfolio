import React from "react";
import { readPortfolioData } from "@/lib/storage";
import { FilmShowcase } from "@/components/FilmShowcase";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await readPortfolioData();
  return <FilmShowcase data={data} />;
}
