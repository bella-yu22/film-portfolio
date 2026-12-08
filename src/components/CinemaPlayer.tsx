"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Hls from "hls.js";
import { detectVideoSource, formatTimecode } from "@/lib/video";
import type { VideoSourceType } from "@/types/portfolio";

interface CinemaPlayerProps {
  src: string;
  sourceType?: VideoSourceType;
  poster?: string;
  title: string;
}

interface QualityLevel {
  index: number; // -1 for Auto
  label: string;
}

export function CinemaPlayer({ src, sourceType, poster, title }: CinemaPlayerProps) {
  const resolved = useMemo(() => detectVideoSource(src, sourceType), [src, sourceType]);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedEnd, setBufferedEnd] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [qualities, setQualities] = useState<QualityLevel[]>([]);
  const [currentQuality, setCurrentQuality] = useState(-1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Initialize HLS.js or native video playback optimized for 15+ minute long-form films
  useEffect(() => {
    if (resolved.type === "youtube" || resolved.type === "vimeo") return;
    const video = videoRef.current;
    if (!video || !resolved.url) return;

    setErrorMsg(null);
    setQualities([]);
    setCurrentQuality(-1);

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (resolved.type === "hls") {
      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        // Native HLS (Safari / iOS)
        video.src = resolved.url;
      } else if (Hls.isSupported()) {
        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: false,
          // Memory-safe sliding buffer tuned for 15-60 min films
          maxBufferLength: 30,
          maxMaxBufferLength: 60,
          backBufferLength: 20,
          startLevel: -1,
          capLevelToPlayerSize: true,
        });
        hlsRef.current = hls;
        hls.loadSource(resolved.url);
        hls.attachMedia(video);

        hls.on(Hls.Events.MANIFEST_PARSED, (_event, data) => {
          if (data.levels && data.levels.length > 1) {
            const mapped: QualityLevel[] = [
              { index: -1, label: "AUTO" },
              ...data.levels
                .map((lvl, idx) => ({
                  index: idx,
                  label: lvl.height ? `${lvl.height}P` : `${Math.round(lvl.bitrate / 1000)}K`,
                }))
                .reverse(),
            ];
            setQualities(mapped);
          }
        });

        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (data.fatal) {
            if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
              hls.startLoad();
            } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
              hls.recoverMediaError();
            } else {
              setErrorMsg("Unable to stream this HLS source. Please check the URL or CORS headers.");
              hls.destroy();
            }
          }
        });
      } else {
        setErrorMsg("This browser does not support HLS video playback.");
      }
    } else {
      video.src = resolved.url;
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [resolved.type, resolved.url]);

  const scheduleHideControls = useCallback(() => {
    setShowControls(true);
    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = window.setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) {
        setShowControls(false);
      }
    }, 2800);
  }, []);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    setHasStarted(true);
    if (video.paused) {
      video.play().catch(() => undefined);
    } else {
      video.pause();
    }
    scheduleHideControls();
  }, [scheduleHideControls]);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
    scheduleHideControls();
  }, [scheduleHideControls]);

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback for iOS Safari native fullscreen
      const vid = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
      vid?.webkitEnterFullscreen?.();
    }
  }, []);

  const seekRelative = useCallback((deltaSeconds: number) => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration)) return;
    video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + deltaSeconds));
    scheduleHideControls();
  }, [scheduleHideControls]);

  const cyclePlaybackRate = () => {
    const video = videoRef.current;
    if (!video) return;
    const rates = [1, 1.25, 1.5, 2];
    const next = rates[(rates.indexOf(playbackRate) + 1) % rates.length];
    video.playbackRate = next;
    setPlaybackRate(next);
  };

  const cycleQuality = () => {
    if (!hlsRef.current || qualities.length === 0) return;
    const idx = qualities.findIndex((q) => q.index === currentQuality);
    const next = qualities[(idx + 1) % qualities.length];
    hlsRef.current.currentLevel = next.index;
    setCurrentQuality(next.index);
  };

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // Cinema keyboard shortcuts: Space, M, F, Left/Right arrows
  useEffect(() => {
    if (resolved.type === "youtube" || resolved.type === "vimeo") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      } else if (e.key.toLowerCase() === "m") {
        toggleMute();
      } else if (e.key.toLowerCase() === "f") {
        toggleFullscreen();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        seekRelative(10);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        seekRelative(-10);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [resolved.type, seekRelative, toggleFullscreen, toggleMute, togglePlay]);

  const handleScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    const bar = progressRef.current;
    const video = videoRef.current;
    if (!bar || !video || !duration) return;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    video.currentTime = ratio * duration;
    setCurrentTime(ratio * duration);
  };

  // Embed mode for YouTube / Vimeo long-form hosting
  if (resolved.type === "youtube" || resolved.type === "vimeo") {
    return (
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-black border border-[var(--hairline)]">
        <iframe
          src={resolved.embedUrl}
          title={title}
          className="h-full w-full"
          allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
          allowFullScreen
        />
      </div>
    );
  }

  const progressPct = duration > 0 ? (currentTime / duration) * 100 : 0;
  const bufferedPct = duration > 0 ? (bufferedEnd / duration) * 100 : 0;
  const activeQualityLabel =
    qualities.find((q) => q.index === currentQuality)?.label || "AUTO";

  return (
    <div
      ref={containerRef}
      onMouseMove={scheduleHideControls}
      onMouseLeave={() => {
        if (isPlaying) setShowControls(false);
      }}
      className="group relative aspect-[16/9] w-full overflow-hidden bg-black border border-[var(--hairline)] select-none"
    >
      <video
        ref={videoRef}
        poster={poster}
        playsInline
        preload="metadata"
        onClick={togglePlay}
        onPlay={() => {
          setIsPlaying(true);
          setHasStarted(true);
          setIsBuffering(false);
        }}
        onPause={() => {
          setIsPlaying(false);
          setShowControls(true);
        }}
        onWaiting={() => setIsBuffering(true)}
        onPlaying={() => setIsBuffering(false)}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration || 0);
        }}
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          setCurrentTime(v.currentTime);
          if (v.buffered.length > 0) {
            setBufferedEnd(v.buffered.end(v.buffered.length - 1));
          }
        }}
        onError={() => {
          if (!errorMsg) {
            setErrorMsg("Video failed to load. Check the stream URL in Studio CMS.");
          }
        }}
        className="h-full w-full cursor-pointer object-contain bg-black"
      />

      {/* Initial Center Screening Trigger before first play */}
      {!hasStarted && !errorMsg && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label={`Play ${title}`}
          className="press-feedback absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0B221A]/45 transition-colors hover:bg-[#0B221A]/25 cursor-pointer"
        >
          <span className="border border-white/85 bg-[#0B221A]/80 px-7 py-3.5 typo-nav text-[18px] tracking-[0.12em] text-white backdrop-blur-sm transition-colors hover:border-white hover:bg-white hover:text-[#0B221A]">
            PLAY FILM
          </span>
          <span className="mt-3 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-white/80">
            {resolved.type === "hls" ? "ADAPTIVE HLS STREAM · SPACE TO PLAY" : "PRESS SPACE TO PLAY"}
          </span>
        </button>
      )}

      {/* Buffering indicator */}
      {isBuffering && hasStarted && !errorMsg && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <div className="border border-white/25 bg-black/75 px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#F3F1EC]">
            BUFFERING STREAM...
          </div>
        </div>
      )}

      {/* Error state */}
      {errorMsg && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/85 p-6 text-center">
          <p className="font-mono-tech text-xs uppercase tracking-[0.12em] text-[var(--accent)]">
            PLAYBACK ERROR
          </p>
          <p className="mt-2 max-w-md text-sm text-[#F3F1EC]/80">{errorMsg}</p>
        </div>
      )}

      {/* Truecolor-inspired minimal typography control bar */}
      <div
        className={`absolute inset-x-0 bottom-0 z-20 px-4 sm:px-6 pb-4 pt-12 transition-opacity duration-200 ${
          showControls || !isPlaying ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        style={{
          background:
            "linear-gradient(to top, rgba(11,34,26,0.92) 0%, rgba(11,34,26,0.48) 60%, rgba(11,34,26,0) 100%)",
        }}
      >
        {/* Thin hairline scrubber bar */}
        <div
          ref={progressRef}
          onClick={handleScrub}
          role="slider"
          aria-label="Seek timeline"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(currentTime)}
          tabIndex={0}
          className="group/bar relative mb-3 flex h-4 w-full cursor-pointer items-center"
        >
          <div className="relative h-[2px] w-full bg-white/25 transition-[height] duration-150 group-hover/bar:h-[4px]">
            {/* Buffered */}
            <div
              className="absolute inset-y-0 left-0 bg-white/40"
              style={{ width: `${Math.min(100, bufferedPct)}%` }}
            />
            {/* Played */}
            <div
              className="absolute inset-y-0 left-0 bg-[var(--accent)]"
              style={{ width: `${Math.min(100, progressPct)}%` }}
            />
            {/* Playhead */}
            <div
              className="absolute top-1/2 h-3 w-[3px] -translate-x-1/2 -translate-y-1/2 bg-[#F3F1EC]"
              style={{ left: `${Math.min(100, progressPct)}%` }}
            />
          </div>
        </div>

        {/* Text-based Minimal Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-[#F3F1EC]">
          <div className="flex items-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={togglePlay}
              className="typo-nav text-[14px] hover:underline underline-offset-4 decoration-2 cursor-pointer"
            >
              {isPlaying ? "Pause" : "Play"}
            </button>

            <button
              type="button"
              onClick={toggleMute}
              className="typo-nav text-[14px] opacity-85 hover:opacity-100 hover:underline underline-offset-4 decoration-2 cursor-pointer"
            >
              {isMuted ? "Unmute" : "Mute"}
            </button>

            <span className="font-mono-tech text-[11px] sm:text-[12px] tracking-[0.08em] text-[#F3F1EC]/80">
              {formatTimecode(currentTime)} / {formatTimecode(duration)}
            </span>
          </div>

          <div className="flex items-center gap-4 sm:gap-5">
            {resolved.type === "hls" && (
              <span className="hidden md:inline font-mono-tech text-[10px] tracking-[0.14em] uppercase text-[#F3F1EC]/50">
                HLS
              </span>
            )}

            {qualities.length > 0 && (
              <button
                type="button"
                onClick={cycleQuality}
                title="Cycle stream quality"
                className="font-mono-tech text-[11px] tracking-[0.1em] uppercase opacity-85 hover:opacity-100 hover:underline underline-offset-4 cursor-pointer"
              >
                {activeQualityLabel}
              </button>
            )}

            <button
              type="button"
              onClick={cyclePlaybackRate}
              title="Playback speed"
              className="font-mono-tech text-[11px] tracking-[0.1em] uppercase opacity-85 hover:opacity-100 hover:underline underline-offset-4 cursor-pointer"
            >
              {playbackRate}X
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="typo-nav text-[14px] hover:underline underline-offset-4 decoration-2 cursor-pointer"
            >
              {isFullscreen ? "Exit" : "Fullscreen"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
