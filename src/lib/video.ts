import type { VideoSourceType } from "@/types/portfolio";

export interface ResolvedVideoSource {
  type: "hls" | "mp4" | "vimeo" | "youtube";
  url: string;
  embedUrl?: string;
}

export function detectVideoSource(
  rawUrl: string,
  explicitType?: VideoSourceType
): ResolvedVideoSource {
  const url = (rawUrl || "").trim();

  if (explicitType && explicitType !== "auto") {
    if (explicitType === "youtube") {
      return { type: "youtube", url, embedUrl: toYouTubeEmbed(url) };
    }
    if (explicitType === "vimeo") {
      return { type: "vimeo", url, embedUrl: toVimeoEmbed(url) };
    }
    return { type: explicitType, url };
  }

  const lower = url.toLowerCase();

  if (lower.includes(".m3u8")) {
    return { type: "hls", url };
  }

  if (lower.includes("youtube.com") || lower.includes("youtu.be")) {
    return { type: "youtube", url, embedUrl: toYouTubeEmbed(url) };
  }

  if (lower.includes("vimeo.com")) {
    return { type: "vimeo", url, embedUrl: toVimeoEmbed(url) };
  }

  return { type: "mp4", url };
}

function toYouTubeEmbed(url: string): string {
  try {
    const parsed = new URL(url);
    let videoId = "";

    if (parsed.hostname.includes("youtu.be")) {
      videoId = parsed.pathname.replace("/", "");
    } else if (parsed.pathname.includes("/embed/")) {
      videoId = parsed.pathname.split("/embed/")[1]?.split("/")[0] || "";
    } else {
      videoId = parsed.searchParams.get("v") || "";
    }

    if (!videoId) return url;
    return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1&color=white&autoplay=0`;
  } catch {
    return url;
  }
}

function toVimeoEmbed(url: string): string {
  try {
    const parsed = new URL(url);
    const parts = parsed.pathname.split("/").filter(Boolean);
    const numericId = parts.find((p) => /^\d+$/.test(p));
    const hash = parts.find((p, idx) => idx > 0 && /^[a-zA-Z0-9]{6,}$/.test(p) && p !== numericId);

    if (!numericId) return url;
    const hashParam = hash ? `&h=${hash}` : "";
    return `https://player.vimeo.com/video/${numericId}?title=0&byline=0&portrait=0&dnt=1${hashParam}`;
  } catch {
    return url;
  }
}

export function formatTimecode(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  const mm = String(mins).padStart(2, "0");
  const ss = String(secs).padStart(2, "0");

  if (hrs > 0) {
    return `${String(hrs).padStart(2, "0")}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64) || `film-${Date.now()}`;
}
