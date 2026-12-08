import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { readPortfolioData } from "@/lib/storage";
import { SiteHeader } from "@/components/SiteHeader";
import { CinemaPlayer } from "@/components/CinemaPlayer";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await readPortfolioData();
  const film = data.films.find((f) => f.slug === slug);
  if (!film) return { title: "Film Not Found" };
  return {
    title: `${film.title} — ${data.site.brandName}`,
    description: film.logline || film.description,
  };
}

export default async function FilmDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await readPortfolioData();
  const filmIndex = data.films.findIndex((f) => f.slug === slug);

  if (filmIndex === -1) {
    notFound();
  }

  const film = data.films[filmIndex];
  const nextFilm = data.films[(filmIndex + 1) % data.films.length];

  const specEntries = [
    { label: "Format", value: film.specs?.format },
    { label: "Aspect Ratio", value: film.specs?.aspectRatio },
    { label: "Camera & Lenses", value: film.specs?.camera },
    { label: "Sound Mix", value: film.specs?.sound },
    { label: "Color", value: film.specs?.color },
    { label: "Language", value: film.specs?.language },
  ].filter((item) => item.value && item.value.trim().length > 0);

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--fg)]">
      <SiteHeader brandName={data.site.brandName} />

      <main className="mx-auto max-w-[1440px] px-5 md:px-8 pt-24 md:pt-28 pb-24">
        {/* Back link & meta */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--hairline)] pb-4">
          <Link
            href="/"
            className="typo-nav nav-link inline-flex items-center gap-2 text-[var(--fg)]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Works</span>
          </Link>

          <div className="flex flex-wrap items-center gap-4 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
            <span>{film.category}</span>
            <span>{film.year}</span>
            <span>{film.duration}</span>
            <span>{film.role}</span>
          </div>
        </div>

        {/* Title Header */}
        <header className="mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            {film.subtitle && (
              <p className="mb-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
                {film.subtitle}
              </p>
            )}
            <h1 className="typo-display-xl text-[46px] sm:text-[64px] md:text-[82px]">
              {film.title}
            </h1>
          </div>
          <p className="max-w-md text-sm sm:text-[15px] leading-relaxed text-[var(--muted)]">
            {film.logline}
          </p>
        </header>

        {/* Screening Room Player */}
        <section aria-label="Film screening player" className="mb-14">
          <CinemaPlayer
            src={film.fullVideoUrl}
            sourceType={film.videoSourceType}
            poster={film.posterUrl}
            title={film.title}
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[var(--muted)]">
            <span>
              SCREENING COPY · {film.duration}
            </span>
            <span>SHORTCUTS: SPACE PLAY/PAUSE · ←/→ ±10S · M MUTE · F FULLSCREEN</span>
          </div>
        </section>

        {/* Description, Director's Note, Credits & Specs */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 border-t border-[var(--hairline)] pt-12">
          {/* Left Column: Synopsis + Director's Statement + Festivals */}
          <div className="lg:col-span-7 space-y-12">
            <div>
              <h2 className="mb-4 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
                Synopsis
              </h2>
              <p className="max-w-[66ch] text-[16px] sm:text-[17px] leading-[1.7] text-[var(--fg)]/92 whitespace-pre-line">
                {film.description}
              </p>
            </div>

            {film.directorStatement && (
              <div className="border-l-2 border-[var(--accent)] pl-5">
                <h2 className="mb-3 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
                  Director&apos;s Note
                </h2>
                <p className="max-w-[62ch] text-[15px] leading-[1.7] text-[var(--fg)]/85 whitespace-pre-line">
                  {film.directorStatement}
                </p>
              </div>
            )}

            {film.festivals && film.festivals.length > 0 && (
              <div>
                <h2 className="mb-5 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
                  Screenings &amp; Festivals
                </h2>
                <ul className="divide-y divide-[var(--hairline)] border-t border-b border-[var(--hairline)]">
                  {film.festivals.map((fest, i) => (
                    <li
                      key={`${fest.name}-${i}`}
                      className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 py-3.5"
                    >
                      <span className="font-medium text-[15px]">{fest.name}</span>
                      <div className="flex items-center gap-3 font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[var(--muted)]">
                        {fest.distinction && <span>{fest.distinction}</span>}
                        <span>{fest.year}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right Column: Credits & Technical Specifications */}
          <aside className="lg:col-span-5 space-y-12">
            {film.credits && film.credits.length > 0 && (
              <div>
                <h2 className="mb-5 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
                  Credits
                </h2>
                <dl className="divide-y divide-[var(--hairline)] border-t border-b border-[var(--hairline)]">
                  {film.credits.map((credit, i) => (
                    <div
                      key={`${credit.role}-${i}`}
                      className="grid grid-cols-12 gap-3 py-3 text-sm"
                    >
                      <dt className="col-span-5 text-[var(--muted)]">{credit.role}</dt>
                      <dd className="col-span-7 font-medium text-right sm:text-left">
                        {credit.name}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {specEntries.length > 0 && (
              <div>
                <h2 className="mb-5 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
                  Technical Specifications
                </h2>
                <dl className="divide-y divide-[var(--hairline)] border-t border-b border-[var(--hairline)]">
                  {specEntries.map((spec) => (
                    <div
                      key={spec.label}
                      className="grid grid-cols-12 gap-3 py-2.5 text-sm"
                    >
                      <dt className="col-span-5 font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[var(--muted)]">
                        {spec.label}
                      </dt>
                      <dd className="col-span-7 font-mono-tech text-[12px] text-right sm:text-left">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </aside>
        </section>

        {/* Stills Gallery */}
        {film.stills && film.stills.length > 0 && (
          <section className="mt-16 border-t border-[var(--hairline)] pt-12">
            <h2 className="mb-6 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
              Selected Stills
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {film.stills.map((stillUrl, idx) => (
                <figure
                  key={`${stillUrl}-${idx}`}
                  className="aspect-[16/9] overflow-hidden bg-black border border-[var(--hairline)]"
                >
                  <img
                    src={stillUrl}
                    alt={`${film.title} still ${idx + 1}`}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* Next Film Transition Footer */}
        {nextFilm && nextFilm.id !== film.id && (
          <section className="mt-20 border-t border-[var(--hairline)] pt-12">
            <p className="mb-3 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
              Next Film
            </p>
            <Link
              href={`/films/${nextFilm.slug}`}
              className="group flex flex-col sm:flex-row sm:items-end justify-between gap-4"
            >
              <span className="typo-display-xl text-[42px] sm:text-[62px] group-hover:text-[var(--accent)] transition-colors">
                {nextFilm.title}
              </span>
              <span className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-[0.12em] text-[var(--muted)] group-hover:text-[var(--fg)]">
                <span>
                  {nextFilm.category} · {nextFilm.duration} · {nextFilm.year}
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </Link>
          </section>
        )}
      </main>
    </div>
  );
}
