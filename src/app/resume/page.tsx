import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { readPortfolioData } from "@/lib/storage";
import { SiteHeader } from "@/components/SiteHeader";
import { PrintResumeButton } from "@/components/PrintResumeButton";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const data = await readPortfolioData();
  return {
    title: `Resume — ${data.resume.fullName}`,
    description: `${data.resume.headline} — Filmography, education, experience, and festival screenings.`,
  };
}

export default async function ResumePage() {
  const data = await readPortfolioData();
  const { resume, films, site } = data;

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--fg)]">
      <SiteHeader brandName={site.brandName} />

      <main className="print-clean mx-auto max-w-[1280px] px-5 md:px-8 pt-24 md:pt-28 pb-24">
        {/* Top Utility Strip */}
        <div className="no-print mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--hairline)] pb-4">
          <Link
            href="/"
            className="typo-nav nav-link inline-flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Works</span>
          </Link>

          <PrintResumeButton />
        </div>

        {/* Hero Profile Identity */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 border-b border-[var(--hairline)] pb-12">
          <div className="lg:col-span-8">
            <p className="mb-3 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
              Curriculum Vitae &amp; Profile
            </p>
            <h1 className="typo-display-xl text-[52px] sm:text-[72px] md:text-[92px]">
              {resume.fullName}
            </h1>
            <p className="mt-4 typo-display-lg text-[24px] sm:text-[30px] text-[var(--fg)]/90">
              {resume.headline}
            </p>
            <p className="mt-6 max-w-[62ch] text-[17px] sm:text-[19px] leading-[1.6] text-[var(--fg)]/92">
              {resume.statement}
            </p>
          </div>

          {/* Direct Contact & Links */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-6 border-t lg:border-t-0 lg:border-l border-[var(--hairline)] pt-6 lg:pt-0 lg:pl-8">
            <div className="space-y-4">
              <div>
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">
                  Base
                </p>
                <p className="mt-1 text-sm font-medium">{resume.location}</p>
              </div>

              <div>
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">
                  Direct Contact
                </p>
                <a
                  href={`mailto:${resume.email}`}
                  className="mt-1 inline-block text-sm font-medium underline underline-offset-4 decoration-[var(--hairline-strong)] hover:decoration-[var(--fg)]"
                >
                  {resume.email}
                </a>
              </div>

              {resume.availability && (
                <div>
                  <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">
                    Availability
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
                    {resume.availability}
                  </p>
                </div>
              )}
            </div>

            {resume.socials && resume.socials.length > 0 && (
              <div className="pt-4 border-t border-[var(--hairline)]">
                <p className="mb-2.5 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">
                  Links
                </p>
                <ul className="space-y-1.5">
                  {resume.socials.map((soc, i) => (
                    <li key={`${soc.label}-${i}`}>
                      <a
                        href={soc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-2 text-sm hover:underline underline-offset-4"
                      >
                        <span className="font-mono-tech text-[11px] uppercase text-[var(--muted)] w-24">
                          {soc.label}
                        </span>
                        <span>{soc.handle}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 opacity-50 group-hover:opacity-100" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* Biography */}
        {resume.bio && resume.bio.length > 0 && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-b border-[var(--hairline)] py-12">
            <div className="lg:col-span-3">
              <h2 className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
                Biography
              </h2>
            </div>
            <div className="lg:col-span-9 space-y-5 max-w-[68ch] text-[15px] sm:text-[16px] leading-[1.72] text-[var(--fg)]/90">
              {resume.bio.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </section>
        )}

        {/* Selected Filmography (linked directly to full screening pages) */}
        {films && films.length > 0 && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-b border-[var(--hairline)] py-12">
            <div className="lg:col-span-3">
              <h2 className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
                Selected Filmography
              </h2>
            </div>
            <div className="lg:col-span-9 divide-y divide-[var(--hairline)] border-t border-b border-[var(--hairline)]">
              {films.map((film) => (
                <Link
                  key={film.id}
                  href={`/films/${film.slug}`}
                  className="group grid grid-cols-1 sm:grid-cols-12 items-baseline gap-2 py-4 transition-colors hover:bg-[var(--surface)]/60 px-2 -mx-2"
                >
                  <span className="sm:col-span-1 font-mono-tech text-xs text-[var(--muted)]">
                    {film.year}
                  </span>
                  <span className="sm:col-span-5 typo-display-lg text-[24px] group-hover:text-[var(--accent)] transition-colors">
                    {film.title}
                  </span>
                  <span className="sm:col-span-3 text-sm text-[var(--muted)]">
                    {film.role}
                  </span>
                  <span className="sm:col-span-3 flex items-center sm:justify-end gap-2 font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[var(--muted)]">
                    <span>
                      {film.category} · {film.duration}
                    </span>
                    <ArrowUpRight className="no-print h-3.5 w-3.5 opacity-60 group-hover:opacity-100" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Production & Crew Experience */}
        {resume.experience && resume.experience.length > 0 && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-b border-[var(--hairline)] py-12">
            <div className="lg:col-span-3">
              <h2 className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
                Experience
              </h2>
            </div>
            <div className="lg:col-span-9 space-y-10">
              {resume.experience.map((exp) => (
                <article key={exp.id} className="space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <h3 className="typo-display-lg text-[26px]">{exp.role}</h3>
                    <span className="font-mono-tech text-xs tracking-[0.08em] text-[var(--muted)]">
                      {exp.period}
                    </span>
                  </div>
                  <p className="font-mono-tech text-xs uppercase tracking-[0.1em] text-[var(--muted)]">
                    {exp.organization} — {exp.location}
                  </p>
                  {exp.highlights && exp.highlights.length > 0 && (
                    <ul className="mt-3 space-y-1.5 text-[15px] leading-relaxed text-[var(--fg)]/88 list-disc pl-4 max-w-[68ch]">
                      {exp.highlights.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Education */}
        {resume.education && resume.education.length > 0 && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-b border-[var(--hairline)] py-12">
            <div className="lg:col-span-3">
              <h2 className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
                Education
              </h2>
            </div>
            <div className="lg:col-span-9 space-y-7">
              {resume.education.map((edu) => (
                <div key={edu.id}>
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <h3 className="typo-display-lg text-[24px]">{edu.institution}</h3>
                    <span className="font-mono-tech text-xs text-[var(--muted)]">
                      {edu.period}
                    </span>
                  </div>
                  <p className="mt-1 text-[15px] font-medium">
                    {edu.degree}
                    <span className="text-[var(--muted)] font-normal"> · {edu.location}</span>
                  </p>
                  {edu.details && (
                    <p className="mt-1.5 text-sm text-[var(--muted)] max-w-[64ch]">
                      {edu.details}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Festivals & Awards */}
        {resume.awards && resume.awards.length > 0 && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-b border-[var(--hairline)] py-12">
            <div className="lg:col-span-3">
              <h2 className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
                Festivals &amp; Recognition
              </h2>
            </div>
            <div className="lg:col-span-9 divide-y divide-[var(--hairline)] border-t border-b border-[var(--hairline)]">
              {resume.awards.map((aw) => (
                <div
                  key={aw.id}
                  className="grid grid-cols-1 sm:grid-cols-12 items-baseline gap-2 py-3.5 text-sm"
                >
                  <span className="sm:col-span-1 font-mono-tech text-xs text-[var(--muted)]">
                    {aw.year}
                  </span>
                  <span className="sm:col-span-5 font-medium">{aw.festival}</span>
                  <span className="sm:col-span-4 text-[var(--muted)]">{aw.title}</span>
                  <span className="sm:col-span-2 sm:text-right font-mono-tech text-xs text-[var(--muted)]">
                    {aw.filmTitle}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Technical Skills, Equipment & Languages */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-12">
          <div className="lg:col-span-3">
            <h2 className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
              Craft &amp; Equipment
            </h2>
          </div>
          <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-8">
            {resume.skills.map((group) => (
              <div key={group.id} className="space-y-2">
                <h3 className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
                  {group.label}
                </h3>
                <p className="text-[15px] leading-relaxed text-[var(--fg)]/92">
                  {group.items.join(" · ")}
                </p>
              </div>
            ))}

            {resume.languages && resume.languages.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
                  Languages
                </h3>
                <p className="text-[15px] leading-relaxed text-[var(--fg)]/92">
                  {resume.languages.join(" · ")}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--hairline)] pt-6 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
          <span>{site.copyright}</span>
          {resume.representation && <span>{resume.representation}</span>}
        </footer>
      </main>
    </div>
  );
}
