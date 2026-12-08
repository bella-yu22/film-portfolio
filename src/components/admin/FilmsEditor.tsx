"use client";

import React, { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from "lucide-react";
import type { Film, VideoSourceType } from "@/types/portfolio";
import { detectVideoSource, slugify } from "@/lib/video";

interface FilmsEditorProps {
  films: Film[];
  onChange: (films: Film[]) => void;
  onUploadFile: (file: File) => Promise<string | null>;
}

const inputCls =
  "w-full border border-[var(--hairline-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)] focus:outline-none";
const labelCls =
  "block mb-1.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--muted)]";

function createBlankFilm(): Film {
  const id = `film-${Date.now()}`;
  return {
    id,
    slug: `untitled-film-${Date.now().toString().slice(-4)}`,
    title: "UNTITLED FILM",
    subtitle: "SHORT FILM",
    category: "Narrative",
    year: String(new Date().getFullYear()),
    duration: "15:00",
    role: "Director",
    posterUrl: "",
    previewVideoUrl: "",
    previewDurationSeconds: 5,
    fullVideoUrl: "",
    videoSourceType: "auto",
    logline: "",
    description: "",
    directorStatement: "",
    credits: [{ role: "Directed by", name: "" }],
    festivals: [],
    specs: {
      format: "4K Digital / HLS",
      aspectRatio: "16:9",
      camera: "",
      sound: "Stereo",
      color: "Color",
      language: "English",
    },
    stills: [],
    featured: true,
  };
}

export function FilmsEditor({ films, onChange, onUploadFile }: FilmsEditorProps) {
  const [selectedId, setSelectedId] = useState<string>(films[0]?.id || "");
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  const selectedIndex = Math.max(
    0,
    films.findIndex((f) => f.id === selectedId)
  );
  const current = films[selectedIndex] || null;

  const updateCurrent = (patch: Partial<Film>) => {
    if (!current) return;
    const next = films.map((f, idx) => (idx === selectedIndex ? { ...f, ...patch } : f));
    onChange(next);
  };

  const addFilm = () => {
    const created = createBlankFilm();
    onChange([created, ...films]);
    setSelectedId(created.id);
  };

  const deleteFilm = (id: string) => {
    if (!window.confirm("Remove this film from your portfolio?")) return;
    const next = films.filter((f) => f.id !== id);
    onChange(next);
    if (selectedId === id) {
      setSelectedId(next[0]?.id || "");
    }
  };

  const moveFilm = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= films.length) return;
    const next = [...films];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    onChange(next);
  };

  const handleFilePick = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "poster" | "preview" | "still"
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !current) return;
    setUploadingField(field);
    try {
      const url = await onUploadFile(file);
      if (url) {
        if (field === "poster") updateCurrent({ posterUrl: url });
        else if (field === "preview") updateCurrent({ previewVideoUrl: url });
        else if (field === "still") updateCurrent({ stills: [...(current.stills || []), url] });
      }
    } finally {
      setUploadingField(null);
    }
  };

  const detectedSource = current?.fullVideoUrl
    ? detectVideoSource(current.fullVideoUrl, current.videoSourceType)
    : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left Sidebar: Film List & Ordering */}
      <aside className="lg:col-span-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
            Films ({films.length})
          </h2>
          <button
            type="button"
            onClick={addFilm}
            className="press-feedback inline-flex items-center gap-1.5 border border-[var(--fg)] bg-[var(--fg)] px-3 py-1.5 typo-nav text-[13px] text-[var(--bg)] cursor-pointer hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Film</span>
          </button>
        </div>

        <div className="divide-y divide-[var(--hairline)] border border-[var(--hairline)] bg-[var(--surface)]">
          {films.map((film, idx) => {
            const active = film.id === current?.id;
            return (
              <div
                key={film.id}
                onClick={() => setSelectedId(film.id)}
                className={`flex items-center gap-3 p-3 cursor-pointer transition-colors ${
                  active
                    ? "bg-[var(--surface-elevated)] border-l-2 border-l-[var(--accent)]"
                    : "hover:bg-[var(--surface-elevated)]/50"
                }`}
              >
                <div className="h-12 w-20 shrink-0 overflow-hidden bg-black/40 border border-[var(--hairline)]">
                  {film.posterUrl ? (
                    <img
                      src={film.posterUrl}
                      alt={film.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-mono-tech text-[9px] text-[var(--muted)]">
                      NO COVER
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-display text-[17px] font-bold uppercase leading-tight truncate">
                    {film.title || "Untitled"}
                  </p>
                  <p className="mt-0.5 font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[var(--muted)] truncate">
                    {film.year} · {film.duration} · {film.category}
                  </p>
                </div>

                <div
                  className="flex items-center gap-1 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveFilm(idx, -1)}
                    title="Move up"
                    className="p-1 text-[var(--muted)] hover:text-[var(--fg)] disabled:opacity-25 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === films.length - 1}
                    onClick={() => moveFilm(idx, 1)}
                    title="Move down"
                    className="p-1 text-[var(--muted)] hover:text-[var(--fg)] disabled:opacity-25 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteFilm(film.id)}
                    title="Delete film"
                    className="p-1 text-[var(--muted)] hover:text-red-300 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}

          {films.length === 0 && (
            <div className="p-6 text-center text-sm text-[var(--muted)]">
              No films yet. Click &ldquo;Add Film&rdquo; to create your first entry.
            </div>
          )}
        </div>
      </aside>

      {/* Right Main Form */}
      <div className="lg:col-span-8">
        {!current ? (
          <div className="border border-[var(--hairline)] bg-[var(--surface)] p-10 text-center text-sm text-[var(--muted)]">
            Select a film on the left or create a new one.
          </div>
        ) : (
          <div className="space-y-8 border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-7">
            {/* Basic Info */}
            <section className="space-y-4">
              <h3 className="typo-display-lg text-[24px] border-b border-[var(--hairline)] pb-2">
                Film Identity
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Title</label>
                  <input
                    type="text"
                    value={current.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      updateCurrent({
                        title,
                        slug: current.slug.startsWith("untitled-film")
                          ? slugify(title)
                          : current.slug,
                      });
                    }}
                    className={inputCls}
                    placeholder="THE QUIET DISTANCE"
                  />
                </div>
                <div>
                  <label className={labelCls}>URL Slug (/films/...)</label>
                  <input
                    type="text"
                    value={current.slug}
                    onChange={(e) => updateCurrent({ slug: slugify(e.target.value) })}
                    className={`${inputCls} font-mono-tech text-xs`}
                    placeholder="the-quiet-distance"
                  />
                </div>
                <div>
                  <label className={labelCls}>Subtitle / Format Label</label>
                  <input
                    type="text"
                    value={current.subtitle || ""}
                    onChange={(e) => updateCurrent({ subtitle: e.target.value })}
                    className={inputCls}
                    placeholder="NARRATIVE SHORT FILM"
                  />
                </div>
                <div>
                  <label className={labelCls}>Category</label>
                  <input
                    type="text"
                    value={current.category}
                    onChange={(e) => updateCurrent({ category: e.target.value })}
                    className={inputCls}
                    placeholder="Narrative / Documentary / Commercial"
                  />
                </div>
                <div>
                  <label className={labelCls}>Year</label>
                  <input
                    type="text"
                    value={current.year}
                    onChange={(e) => updateCurrent({ year: e.target.value })}
                    className={`${inputCls} font-mono-tech`}
                    placeholder="2025"
                  />
                </div>
                <div>
                  <label className={labelCls}>Runtime (MM:SS)</label>
                  <input
                    type="text"
                    value={current.duration}
                    onChange={(e) => updateCurrent({ duration: e.target.value })}
                    className={`${inputCls} font-mono-tech`}
                    placeholder="18:42"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Your Role</label>
                  <input
                    type="text"
                    value={current.role}
                    onChange={(e) => updateCurrent({ role: e.target.value })}
                    className={inputCls}
                    placeholder="Writer & Director / Cinematographer"
                  />
                </div>
              </div>
            </section>

            {/* Media: Cover Poster + 5s Hover Preview + 15+ min Full Film */}
            <section className="space-y-5">
              <h3 className="typo-display-lg text-[24px] border-b border-[var(--hairline)] pb-2">
                Media &amp; Long-Form Streaming
              </h3>

              {/* Cover Poster */}
              <div className="space-y-2">
                <label className={labelCls}>Cover Poster Image (16:9 recommended)</label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={current.posterUrl}
                    onChange={(e) => updateCurrent({ posterUrl: e.target.value })}
                    className={inputCls}
                    placeholder="https://... or upload an image"
                  />
                  <label className="press-feedback inline-flex shrink-0 items-center justify-center gap-2 border border-[var(--hairline-strong)] px-4 py-2 typo-nav text-[13px] cursor-pointer hover:border-[var(--fg)]">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploadingField === "poster" ? "Uploading..." : "Upload Cover"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFilePick(e, "poster")}
                      className="hidden"
                    />
                  </label>
                </div>
                {current.posterUrl && (
                  <div className="mt-2 aspect-[16/9] max-w-sm overflow-hidden border border-[var(--hairline)] bg-black/40">
                    <img
                      src={current.posterUrl}
                      alt="Poster preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
              </div>

              {/* Hover Preview Clip */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-9 space-y-2">
                  <label className={labelCls}>
                    Hover Preview Clip (Short 3–6s Muted MP4 / WebM, &lt;2MB ideal)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={current.previewVideoUrl}
                      onChange={(e) => updateCurrent({ previewVideoUrl: e.target.value })}
                      className={inputCls}
                      placeholder="https://pub-xxx.r2.dev/my-film/preview.mp4"
                    />
                    <label className="press-feedback inline-flex shrink-0 items-center justify-center gap-2 border border-[var(--hairline-strong)] px-4 py-2 typo-nav text-[13px] cursor-pointer hover:border-[var(--fg)]">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{uploadingField === "preview" ? "Uploading..." : "Upload Clip"}</span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm"
                        onChange={(e) => handleFilePick(e, "preview")}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
                <div className="sm:col-span-3">
                  <label className={labelCls}>Preview Loop (Sec)</label>
                  <input
                    type="number"
                    min={2}
                    max={15}
                    value={current.previewDurationSeconds || 5}
                    onChange={(e) =>
                      updateCurrent({
                        previewDurationSeconds: Math.max(2, Number(e.target.value) || 5),
                      })
                    }
                    className={`${inputCls} font-mono-tech`}
                  />
                </div>
              </div>

              {/* Full 15+ min Video URL */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-9">
                  <label className={labelCls}>
                    Full Film URL (Supports HLS .m3u8 on R2, MP4, YouTube Unlisted, or Vimeo)
                  </label>
                  <input
                    type="text"
                    value={current.fullVideoUrl}
                    onChange={(e) => updateCurrent({ fullVideoUrl: e.target.value })}
                    className={inputCls}
                    placeholder="https://pub-xxx.r2.dev/my-film/master.m3u8"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className={labelCls}>Player Mode</label>
                  <select
                    value={current.videoSourceType || "auto"}
                    onChange={(e) =>
                      updateCurrent({ videoSourceType: e.target.value as VideoSourceType })
                    }
                    className={inputCls}
                  >
                    <option value="auto">Auto Detect</option>
                    <option value="hls">HLS (.m3u8)</option>
                    <option value="mp4">Direct MP4</option>
                    <option value="youtube">YouTube</option>
                    <option value="vimeo">Vimeo</option>
                  </select>
                </div>
              </div>

              {detectedSource && (
                <p className="font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[var(--accent)]">
                  Detected playback engine: {detectedSource.type.toUpperCase()}
                  {detectedSource.type === "hls"
                    ? " (Recommended for smooth 15+ min streaming)"
                    : ""}
                </p>
              )}
            </section>

            {/* Descriptions */}
            <section className="space-y-4">
              <h3 className="typo-display-lg text-[24px] border-b border-[var(--hairline)] pb-2">
                Synopsis &amp; Notes
              </h3>

              <div>
                <label className={labelCls}>One-Line Logline (Shown on Homepage)</label>
                <input
                  type="text"
                  value={current.logline}
                  onChange={(e) => updateCurrent({ logline: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Full Film Description / Synopsis</label>
                <textarea
                  rows={4}
                  value={current.description}
                  onChange={(e) => updateCurrent({ description: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Director&apos;s Note (Optional)</label>
                <textarea
                  rows={3}
                  value={current.directorStatement || ""}
                  onChange={(e) => updateCurrent({ directorStatement: e.target.value })}
                  className={inputCls}
                />
              </div>
            </section>

            {/* Credits */}
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-2">
                <h3 className="typo-display-lg text-[24px]">Credits</h3>
                <button
                  type="button"
                  onClick={() =>
                    updateCurrent({
                      credits: [...(current.credits || []), { role: "", name: "" }],
                    })
                  }
                  className="typo-nav text-[13px] hover:underline underline-offset-4 cursor-pointer"
                >
                  + Add Credit
                </button>
              </div>
              <div className="space-y-2">
                {(current.credits || []).map((credit, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2">
                    <input
                      type="text"
                      value={credit.role}
                      placeholder="Role (e.g. Cinematography)"
                      onChange={(e) => {
                        const next = [...current.credits];
                        next[idx] = { ...next[idx], role: e.target.value };
                        updateCurrent({ credits: next });
                      }}
                      className={`${inputCls} col-span-5`}
                    />
                    <input
                      type="text"
                      value={credit.name}
                      placeholder="Name"
                      onChange={(e) => {
                        const next = [...current.credits];
                        next[idx] = { ...next[idx], name: e.target.value };
                        updateCurrent({ credits: next });
                      }}
                      className={`${inputCls} col-span-6`}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateCurrent({
                          credits: current.credits.filter((_, i) => i !== idx),
                        })
                      }
                      className="col-span-1 flex items-center justify-center border border-[var(--hairline)] text-[var(--muted)] hover:text-red-300 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Festivals */}
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-2">
                <h3 className="typo-display-lg text-[24px]">Festivals &amp; Selections</h3>
                <button
                  type="button"
                  onClick={() =>
                    updateCurrent({
                      festivals: [
                        ...(current.festivals || []),
                        { name: "", year: current.year, distinction: "" },
                      ],
                    })
                  }
                  className="typo-nav text-[13px] hover:underline underline-offset-4 cursor-pointer"
                >
                  + Add Festival
                </button>
              </div>
              <div className="space-y-2">
                {(current.festivals || []).map((fest, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2">
                    <input
                      type="text"
                      value={fest.name}
                      placeholder="Festival name"
                      onChange={(e) => {
                        const next = [...current.festivals];
                        next[idx] = { ...next[idx], name: e.target.value };
                        updateCurrent({ festivals: next });
                      }}
                      className={`${inputCls} col-span-5`}
                    />
                    <input
                      type="text"
                      value={fest.distinction || ""}
                      placeholder="Distinction / Program"
                      onChange={(e) => {
                        const next = [...current.festivals];
                        next[idx] = { ...next[idx], distinction: e.target.value };
                        updateCurrent({ festivals: next });
                      }}
                      className={`${inputCls} col-span-4`}
                    />
                    <input
                      type="text"
                      value={fest.year}
                      placeholder="Year"
                      onChange={(e) => {
                        const next = [...current.festivals];
                        next[idx] = { ...next[idx], year: e.target.value };
                        updateCurrent({ festivals: next });
                      }}
                      className={`${inputCls} col-span-2 font-mono-tech`}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateCurrent({
                          festivals: current.festivals.filter((_, i) => i !== idx),
                        })
                      }
                      className="col-span-1 flex items-center justify-center border border-[var(--hairline)] text-[var(--muted)] hover:text-red-300 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Technical Specs */}
            <section className="space-y-4">
              <h3 className="typo-display-lg text-[24px] border-b border-[var(--hairline)] pb-2">
                Technical Specifications
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(
                  [
                    ["format", "Format", "4K DCP / HLS Adaptive"],
                    ["aspectRatio", "Aspect Ratio", "2.39:1"],
                    ["camera", "Camera & Lenses", "ARRI Alexa Mini LF"],
                    ["sound", "Sound Mix", "5.1 Surround / Stereo"],
                    ["color", "Color", "Color / 16mm"],
                    ["language", "Language", "English"],
                  ] as const
                ).map(([key, label, placeholder]) => (
                  <div key={key}>
                    <label className={labelCls}>{label}</label>
                    <input
                      type="text"
                      value={current.specs?.[key] || ""}
                      onChange={(e) =>
                        updateCurrent({
                          specs: { ...(current.specs || {}), [key]: e.target.value },
                        })
                      }
                      className={inputCls}
                      placeholder={placeholder}
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* Stills Gallery */}
            <section className="space-y-3">
              <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-2">
                <h3 className="typo-display-lg text-[24px]">Stills Gallery</h3>
                <div className="flex items-center gap-3">
                  <label className="typo-nav text-[13px] hover:underline underline-offset-4 cursor-pointer">
                    {uploadingField === "still" ? "Uploading..." : "+ Upload Still"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFilePick(e, "still")}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => updateCurrent({ stills: [...(current.stills || []), ""] })}
                    className="typo-nav text-[13px] opacity-80 hover:opacity-100 hover:underline underline-offset-4 cursor-pointer"
                  >
                    + Add URL
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {(current.stills || []).map((still, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      value={still}
                      placeholder="https://... still image URL"
                      onChange={(e) => {
                        const next = [...current.stills];
                        next[idx] = e.target.value;
                        updateCurrent({ stills: next });
                      }}
                      className={inputCls}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateCurrent({
                          stills: current.stills.filter((_, i) => i !== idx),
                        })
                      }
                      className="px-3 border border-[var(--hairline)] text-[var(--muted)] hover:text-red-300 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
