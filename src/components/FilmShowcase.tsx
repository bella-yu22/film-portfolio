"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Film, PortfolioData } from "@/types/portfolio";
import { SiteHeader } from "@/components/SiteHeader";

interface FilmShowcaseProps {
  data: PortfolioData;
}

interface FilmstripCardProps {
  film: Film;
  index: number;
  isActive: boolean;
  isHovered: boolean;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  onSelectOrOpen: (e: React.MouseEvent) => void;
}

function FilmstripCard({
  film,
  index,
  isActive,
  isHovered,
  onHoverStart,
  onHoverEnd,
  onSelectOrOpen,
}: FilmstripCardProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [previewProgress, setPreviewProgress] = useState(0);
  const previewLimit = film.previewDurationSeconds || 5;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isHovered && film.previewVideoUrl) {
      video.currentTime = 0;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // Ignore autoplay restriction errors gracefully
        });
      }
    } else {
      video.pause();
      video.currentTime = 0;
      setPreviewProgress(0);
      setVideoReady(false);
    }
  }, [isHovered, film.previewVideoUrl]);

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    const effectiveLimit =
      video.duration && Number.isFinite(video.duration)
        ? Math.min(previewLimit, video.duration)
        : previewLimit;

    if (effectiveLimit > 0) {
      setPreviewProgress(Math.min(1, video.currentTime / effectiveLimit));
      if (video.currentTime >= effectiveLimit) {
        video.currentTime = 0;
      }
    }
  };

  const seq = String(index + 1).padStart(2, "0");

  return (
    <Link
      href={`/films/${film.slug}`}
      onClick={onSelectOrOpen}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      onFocus={onHoverStart}
      onBlur={onHoverEnd}
      draggable={false}
      aria-label={`${film.title} (${film.year}, ${film.duration}) — Watch film`}
      className={`group relative block shrink-0 select-none overflow-hidden bg-[#102E24] transition-[transform,border-color,opacity] duration-200 ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${
        isActive
          ? "w-[228px] sm:w-[260px] md:w-[292px] border border-white opacity-100"
          : "w-[210px] sm:w-[238px] md:w-[264px] border border-white/20 opacity-75 hover:opacity-100 hover:border-white/70"
      }`}
    >
      {/* 16:9 Filmstrip Frame */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0B221A]">
        <img
          src={film.posterUrl}
          alt={film.title}
          draggable={false}
          className={`h-full w-full object-cover transition-transform duration-500 ease-[var(--ease-out)] ${
            isHovered ? "scale-[1.03]" : "scale-100"
          }`}
        />

        {/* Auto-playing muted 5-second hover preview video */}
        {isHovered && film.previewVideoUrl && (
          <video
            ref={videoRef}
            src={film.previewVideoUrl}
            muted
            playsInline
            preload="auto"
            onPlaying={() => setVideoReady(true)}
            onTimeUpdate={handleTimeUpdate}
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-250 ${
              videoReady ? "opacity-100" : "opacity-0"
            }`}
          />
        )}

        {/* Scrim gradient for legibility */}
        <div
          className={`pointer-events-none absolute inset-0 transition-opacity duration-200 ${
            isHovered || isActive ? "opacity-100" : "opacity-70"
          }`}
          style={{
            background:
              "linear-gradient(to top, rgba(11,34,26,0.92) 0%, rgba(11,34,26,0.22) 52%, rgba(11,34,26,0.35) 100%)",
          }}
        />

        {/* Top row: sequence + duration / live preview indicator */}
        <div className="pointer-events-none absolute top-2 left-2.5 right-2.5 flex items-center justify-between text-[10px] font-mono-tech tracking-[0.12em] text-[#F3F1EC]/85">
          <span className="flex items-center gap-1.5">
            {isHovered && (
              <span className="rec-dot inline-block h-1.5 w-1.5 bg-[var(--accent)]" />
            )}
            <span>{seq}</span>
            {isHovered && <span className="text-[var(--accent)]">PREVIEW</span>}
          </span>
          <span>{film.duration}</span>
        </div>

        {/* Bottom overlay: Film title appears clearly on hover / active */}
        <div className="pointer-events-none absolute bottom-2 left-2.5 right-2.5 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <p
              className={`font-display text-[17px] md:text-[19px] font-bold uppercase leading-[0.95] tracking-[0.02em] text-[#F3F1EC] truncate transition-transform duration-200 ease-[var(--ease-out)] ${
                isHovered ? "translate-y-0" : "translate-y-[1px]"
              }`}
            >
              {film.title}
            </p>
            <p
              className={`mt-0.5 font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#F3F1EC]/70 truncate transition-opacity duration-200 ${
                isHovered || isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"
              }`}
            >
              {film.category} / {film.year}
            </p>
          </div>
          <ArrowUpRight
            className={`h-3.5 w-3.5 shrink-0 text-[#F3F1EC] transition-transform duration-200 ${
              isHovered ? "translate-x-0.5 -translate-y-0.5 opacity-100" : "opacity-50"
            }`}
          />
        </div>

        {/* 5-second hover preview progress bar */}
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] bg-white/15">
          <div
            className="h-full bg-[var(--accent)] transition-[width] duration-75 ease-linear"
            style={{
              width: isHovered
                ? `${Math.max(previewProgress * 100, videoReady ? 6 : 0)}%`
                : isActive
                ? "100%"
                : "0%",
              opacity: isHovered ? 1 : isActive ? 0.5 : 0,
            }}
          />
        </div>
      </div>
    </Link>
  );
}

export function FilmShowcase({ data }: FilmShowcaseProps) {
  const router = useRouter();
  const films = data.films;
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredThumbIndex, setHoveredThumbIndex] = useState<number | null>(null);
  const [stageHovered, setStageHovered] = useState(false);
  const [stageVideoReady, setStageVideoReady] = useState(false);
  const [indexOpen, setIndexOpen] = useState(false);
  const [indexHoverId, setIndexHoverId] = useState<string | null>(null);

  const stageVideoRef = useRef<HTMLVideoElement | null>(null);
  const dockRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    didDrag: false,
  });

  const activeFilm = films[activeIndex] || films[0];
  const shouldPlayStagePreview =
    Boolean(activeFilm?.previewVideoUrl) && (stageHovered || hoveredThumbIndex !== null) && !indexOpen;

  // Open index drawer if arriving via /#index
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash === "#index") {
      setIndexOpen(true);
    }
  }, []);

  // Control fullscreen hero stage hover preview video (loops first N seconds)
  useEffect(() => {
    const video = stageVideoRef.current;
    if (!video) return;

    if (shouldPlayStagePreview) {
      video.currentTime = 0;
      const p = video.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => undefined);
      }
    } else {
      video.pause();
      video.currentTime = 0;
      setStageVideoReady(false);
    }
  }, [shouldPlayStagePreview, activeFilm?.id]);

  const handleStageTimeUpdate = () => {
    const video = stageVideoRef.current;
    if (!video || !activeFilm) return;
    const limit = activeFilm.previewDurationSeconds || 5;
    if (video.currentTime >= limit) {
      video.currentTime = 0;
    }
  };

  const scrollCardIntoView = useCallback((idx: number) => {
    const dock = dockRef.current;
    if (!dock) return;
    const child = dock.children[idx] as HTMLElement | undefined;
    if (!child) return;
    const targetLeft = child.offsetLeft - dock.clientWidth / 2 + child.clientWidth / 2;
    dock.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
  }, []);

  const stepFilm = useCallback(
    (delta: number) => {
      if (films.length === 0) return;
      setActiveIndex((prev) => {
        const next = (prev + delta + films.length) % films.length;
        scrollCardIntoView(next);
        return next;
      });
    },
    [films.length, scrollCardIntoView]
  );

  // Keyboard navigation: Left/Right arrows switch works, Enter opens full screening, Esc closes Index
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "Escape" && indexOpen) {
        setIndexOpen(false);
        return;
      }
      if (indexOpen) return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        stepFilm(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepFilm(-1);
      } else if (e.key === "Enter" && activeFilm) {
        router.push(`/films/${activeFilm.slug}`);
      } else if (e.key.toLowerCase() === "i") {
        setIndexOpen(true);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeFilm, indexOpen, router, stepFilm]);

  // Mouse wheel translates vertical scroll into smooth horizontal filmstrip scrolling
  const handleDockWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const dock = dockRef.current;
    if (!dock) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      dock.scrollLeft += e.deltaY;
    }
  };

  // Drag-to-scroll on the bottom horizontal filmstrip
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return; // Native touch scrolling is smoother
    const dock = dockRef.current;
    if (!dock) return;
    dragStateRef.current = {
      isDown: true,
      startX: e.clientX,
      scrollLeft: dock.scrollLeft,
      didDrag: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.isDown) return;
    const dock = dockRef.current;
    if (!dock) return;
    const dx = e.clientX - dragStateRef.current.startX;
    if (Math.abs(dx) > 6) {
      dragStateRef.current.didDrag = true;
    }
    dock.scrollLeft = dragStateRef.current.scrollLeft - dx;
  };

  const handlePointerUp = () => {
    dragStateRef.current.isDown = false;
    window.setTimeout(() => {
      dragStateRef.current.didDrag = false;
    }, 60);
  };

  if (!activeFilm) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center p-8 text-center">
        <SiteHeader brandName={data.site.brandName} />
        <p className="typo-display-lg text-3xl">No films published yet</p>
        {process.env.NODE_ENV === "development" && (
          <Link href="/admin" className="mt-4 typo-nav underline underline-offset-4">
            Open Studio CMS to add your first film
          </Link>
        )}
      </div>
    );
  }

  const hoveredIndexFilm =
    films.find((f) => f.id === indexHoverId) || activeFilm;

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#0B221A] text-white select-none">
      <SiteHeader
        brandName={data.site.brandName}
        overlayMode
        onOpenIndex={() => setIndexOpen(true)}
      />

      {/* Fullscreen Cinema Stage */}
      <main className="relative h-full w-full">
        <div
          onMouseEnter={() => setStageHovered(true)}
          onMouseLeave={() => setStageHovered(false)}
          onClick={() => router.push(`/films/${activeFilm.slug}`)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              router.push(`/films/${activeFilm.slug}`);
            }
          }}
          aria-label={`Open full screening page for ${activeFilm.title}`}
          className="group relative h-full w-full cursor-pointer overflow-hidden"
        >
          {/* Poster Backdrop */}
          <img
            key={activeFilm.id}
            src={activeFilm.posterUrl}
            alt={activeFilm.title}
            className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.015]"
          />

          {/* Seamless 5-Second Muted Hover Preview on Main Stage */}
          {activeFilm.previewVideoUrl && (
            <video
              key={`stage-vid-${activeFilm.id}`}
              ref={stageVideoRef}
              src={activeFilm.previewVideoUrl}
              muted
              playsInline
              preload="metadata"
              onPlaying={() => setStageVideoReady(true)}
              onTimeUpdate={handleStageTimeUpdate}
              className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-350 ease-[var(--ease-out)] ${
                shouldPlayStagePreview && stageVideoReady ? "opacity-100" : "opacity-0"
              }`}
            />
          )}

          {/* Subtle Deep-Green Cinema Scrim */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, rgba(11,34,26,0.95) 0%, rgba(11,34,26,0.48) 38%, rgba(11,34,26,0.12) 68%, rgba(11,34,26,0.46) 100%)",
            }}
          />

          {/* Center-Left / Above-Dock Film Title & Screening Cue */}
          <div className="pointer-events-none absolute inset-x-0 bottom-[188px] sm:bottom-[206px] md:bottom-[224px] z-20 px-5 md:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-4xl">
                {/* Metadata Row */}
                <div className="mb-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-tech text-[11px] md:text-[12px] uppercase tracking-[0.14em] text-[#F3F1EC]/80">
                  <span className="flex items-center gap-2">
                    <span
                      className={`inline-block h-1.5 w-1.5 ${
                        shouldPlayStagePreview ? "rec-dot bg-[var(--accent)]" : "bg-[#F3F1EC]"
                      }`}
                    />
                    {String(activeIndex + 1).padStart(2, "0")} /{" "}
                    {String(films.length).padStart(2, "0")}
                  </span>
                  <span>{activeFilm.category}</span>
                  <span>{activeFilm.year}</span>
                  <span>{activeFilm.duration}</span>
                  {shouldPlayStagePreview && (
                    <span className="text-[var(--accent)] font-medium">PREVIEW PLAYING</span>
                  )}
                </div>

                {/* Bold Condensed Truecolor-style Display Title */}
                <h1 className="typo-display-xl text-[46px] sm:text-[64px] md:text-[84px] lg:text-[98px] text-[#F3F1EC] drop-shadow-[0_2px_18px_rgba(0,0,0,0.45)]">
                  {activeFilm.title}
                </h1>

                <p className="mt-2.5 max-w-xl text-[13px] sm:text-[14px] leading-relaxed text-[#F3F1EC]/80 line-clamp-2">
                  {activeFilm.logline}
                </p>
              </div>

              {/* Right Side Screening Action */}
              <div className="pointer-events-auto flex items-center gap-4 shrink-0">
                <Link
                  href={`/films/${activeFilm.slug}`}
                  onClick={(e) => e.stopPropagation()}
                  className="press-feedback inline-flex items-center gap-2.5 border border-white/85 bg-[#0B221A]/75 px-5 py-3 typo-nav text-[15px] tracking-[0.08em] text-white backdrop-blur-sm transition-colors duration-200 hover:border-white hover:bg-white hover:text-[#0B221A]"
                >
                  <span>Watch Full Film</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Horizontal Sliding Filmstrip Switcher */}
        <section
          aria-label="Films carousel switcher"
          className="fixed bottom-0 left-0 right-0 z-30 border-t border-white/18 bg-[#0B221A]/90 backdrop-blur-md"
        >
          {/* Thin utility bar above strip */}
          <div className="flex items-center justify-between px-5 md:px-8 pt-2.5 pb-1.5">
            <div className="flex items-center gap-4 font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.12em] text-[#F3F1EC]/65">
              <span>{data.site.tagline}</span>
              <span className="hidden md:inline text-white/30">/</span>
              <span className="hidden md:inline text-[#F3F1EC]/50">
                HOVER TO PREVIEW · CLICK TO SCREEN
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => stepFilm(-1)}
                aria-label="Previous film"
                className="press-feedback flex h-7 w-7 items-center justify-center border border-white/20 text-[#F3F1EC]/80 transition-colors hover:border-white hover:text-white cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => stepFilm(1)}
                aria-label="Next film"
                className="press-feedback flex h-7 w-7 items-center justify-center border border-white/20 text-[#F3F1EC]/80 transition-colors hover:border-white hover:text-white cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Horizontal Scrollable / Draggable Track */}
          <div
            ref={dockRef}
            onWheel={handleDockWheel}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="no-scrollbar flex items-end gap-3 overflow-x-auto px-5 md:px-8 pb-4 pt-1 cursor-grab active:cursor-grabbing"
          >
            {films.map((film, idx) => (
              <FilmstripCard
                key={film.id}
                film={film}
                index={idx}
                isActive={idx === activeIndex}
                isHovered={idx === hoveredThumbIndex}
                onHoverStart={() => {
                  setHoveredThumbIndex(idx);
                  setActiveIndex(idx);
                }}
                onHoverEnd={() => {
                  setHoveredThumbIndex((curr) => (curr === idx ? null : curr));
                }}
                onSelectOrOpen={(e) => {
                  if (dragStateRef.current.didDrag) {
                    e.preventDefault();
                    return;
                  }
                  // On touch devices without hover, first tap selects film, second tap opens full page
                  const isTouch =
                    typeof window !== "undefined" &&
                    window.matchMedia("(hover: none)").matches;
                  if (isTouch && idx !== activeIndex) {
                    e.preventDefault();
                    setActiveIndex(idx);
                    scrollCardIntoView(idx);
                  }
                }}
              />
            ))}
          </div>
        </section>
      </main>

      {/* Fullscreen Minimal Film Index Drawer */}
      {indexOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Complete Film Index"
          className="fixed inset-0 z-50 flex flex-col bg-[var(--bg)] text-[var(--fg)]"
        >
          <div className="flex items-center justify-between border-b border-[var(--hairline)] px-5 md:px-8 py-5">
            <div className="flex items-center gap-5">
              <span className="typo-nav text-[18px]">{data.site.brandName}</span>
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
                ARCHIVE INDEX ({films.length})
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIndexOpen(false)}
              className="press-feedback typo-nav nav-link flex items-center gap-2 cursor-pointer"
            >
              <span>Close</span>
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid flex-1 grid-cols-1 lg:grid-cols-12 overflow-y-auto">
            {/* Film list */}
            <div className="lg:col-span-7 divide-y divide-[var(--hairline)] px-5 md:px-8 py-4">
              {films.map((film, idx) => (
                <Link
                  key={film.id}
                  href={`/films/${film.slug}`}
                  onMouseEnter={() => setIndexHoverId(film.id)}
                  onFocus={() => setIndexHoverId(film.id)}
                  onClick={() => setIndexOpen(false)}
                  className="group flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 py-5 transition-opacity hover:opacity-100"
                >
                  <div className="flex items-baseline gap-4 min-w-0">
                    <span className="font-mono-tech text-[11px] text-[var(--muted)] shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="typo-display-lg text-[28px] sm:text-[36px] group-hover:text-[var(--accent)] transition-colors truncate">
                      {film.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-5 font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[var(--muted)] shrink-0 pl-8 sm:pl-0">
                    <span>{film.category}</span>
                    <span>{film.duration}</span>
                    <span>{film.year}</span>
                  </div>
                </Link>
              ))}
            </div>

            {/* Right Preview Frame */}
            <div className="hidden lg:flex lg:col-span-5 flex-col justify-between border-l border-[var(--hairline)] p-8">
              <div>
                <div className="aspect-[16/9] w-full overflow-hidden bg-black border border-[var(--hairline)]">
                  <img
                    src={hoveredIndexFilm.posterUrl}
                    alt={hoveredIndexFilm.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <p className="mt-4 typo-display-lg text-2xl">{hoveredIndexFilm.title}</p>
                <p className="mt-2 text-sm text-[var(--muted)] leading-relaxed max-w-md">
                  {hoveredIndexFilm.logline}
                </p>
                <p className="mt-3 font-mono-tech text-xs uppercase tracking-[0.1em] text-[var(--muted)]">
                  {hoveredIndexFilm.role} · {hoveredIndexFilm.duration} · {hoveredIndexFilm.year}
                </p>
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-[var(--hairline)] font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
                <span>{data.site.locationLine}</span>
                <Link
                  href="/resume"
                  onClick={() => setIndexOpen(false)}
                  className="typo-nav text-[var(--fg)] nav-link"
                >
                  View Resume
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
