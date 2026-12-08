export type SiteTheme = "forest" | "noir" | "paper";

export type VideoSourceType = "auto" | "hls" | "mp4" | "vimeo" | "youtube";

export interface FilmCredit {
  role: string;
  name: string;
}

export interface FilmFestival {
  name: string;
  year: string;
  distinction?: string;
}

export interface FilmSpecs {
  format?: string;
  aspectRatio?: string;
  camera?: string;
  sound?: string;
  color?: string;
  language?: string;
}

export interface Film {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  category: string;
  year: string;
  duration: string;
  role: string;
  posterUrl: string;
  /** Short lightweight MP4/WebM (3-6s, muted) for instant hover preview */
  previewVideoUrl: string;
  /** Seconds to loop during hover preview (defaults to 5) */
  previewDurationSeconds?: number;
  /** Full film URL: supports .m3u8 (HLS for 15+ min films), .mp4, Vimeo, or YouTube */
  fullVideoUrl: string;
  videoSourceType?: VideoSourceType;
  logline: string;
  description: string;
  directorStatement?: string;
  credits: FilmCredit[];
  festivals: FilmFestival[];
  specs: FilmSpecs;
  stills: string[];
  featured: boolean;
}

export interface ResumeEducation {
  id: string;
  institution: string;
  degree: string;
  location: string;
  period: string;
  details?: string;
}

export interface ResumeExperience {
  id: string;
  role: string;
  organization: string;
  location: string;
  period: string;
  highlights: string[];
}

export interface ResumeSkillGroup {
  id: string;
  label: string;
  items: string[];
}

export interface ResumeData {
  fullName: string;
  headline: string;
  location: string;
  email: string;
  availability: string;
  statement: string;
  bio: string[];
  socials: {
    label: string;
    handle: string;
    url: string;
  }[];
  education: ResumeEducation[];
  experience: ResumeExperience[];
  awards: {
    id: string;
    year: string;
    title: string;
    festival: string;
    filmTitle: string;
  }[];
  skills: ResumeSkillGroup[];
  languages: string[];
  representation?: string;
}

export interface SiteConfig {
  brandName: string;
  tagline: string;
  locationLine: string;
  defaultTheme: SiteTheme;
  seoTitle: string;
  seoDescription: string;
  copyright: string;
}

export interface PortfolioData {
  site: SiteConfig;
  films: Film[];
  resume: ResumeData;
  updatedAt: string;
}
