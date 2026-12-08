"use client";

import React from "react";
import { Trash2 } from "lucide-react";
import type { ResumeData } from "@/types/portfolio";

interface ResumeEditorProps {
  resume: ResumeData;
  onChange: (resume: ResumeData) => void;
}

const inputCls =
  "w-full border border-[var(--hairline-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)] focus:outline-none";
const labelCls =
  "block mb-1.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--muted)]";

export function ResumeEditor({ resume, onChange }: ResumeEditorProps) {
  const patch = (partial: Partial<ResumeData>) => onChange({ ...resume, ...partial });

  return (
    <div className="space-y-8 border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-8">
      {/* Core Identity */}
      <section className="space-y-4">
        <h3 className="typo-display-lg text-[24px] border-b border-[var(--hairline)] pb-2">
          Personal Profile
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Full Name</label>
            <input
              type="text"
              value={resume.fullName}
              onChange={(e) => patch({ fullName: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Headline / Title</label>
            <input
              type="text"
              value={resume.headline}
              onChange={(e) => patch({ headline: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Base Location</label>
            <input
              type="text"
              value={resume.location}
              onChange={(e) => patch({ location: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Contact Email</label>
            <input
              type="email"
              value={resume.email}
              onChange={(e) => patch({ email: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Availability Line</label>
            <input
              type="text"
              value={resume.availability}
              onChange={(e) => patch({ availability: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Lead Statement</label>
            <textarea
              rows={3}
              value={resume.statement}
              onChange={(e) => patch({ statement: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Biography Paragraphs (Separate paragraphs with a blank line)</label>
            <textarea
              rows={6}
              value={resume.bio.join("\n\n")}
              onChange={(e) =>
                patch({
                  bio: e.target.value
                    .split(/\n\s*\n/)
                    .map((p) => p.trim())
                    .filter(Boolean),
                })
              }
              className={inputCls}
            />
          </div>
        </div>
      </section>

      {/* Social Links */}
      <section className="space-y-3">
        <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-2">
          <h3 className="typo-display-lg text-[24px]">Social &amp; Industry Links</h3>
          <button
            type="button"
            onClick={() =>
              patch({
                socials: [...resume.socials, { label: "Instagram", handle: "", url: "https://" }],
              })
            }
            className="typo-nav text-[13px] hover:underline underline-offset-4 cursor-pointer"
          >
            + Add Link
          </button>
        </div>
        <div className="space-y-2">
          {resume.socials.map((soc, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2">
              <input
                type="text"
                value={soc.label}
                placeholder="Label (Vimeo)"
                onChange={(e) => {
                  const next = [...resume.socials];
                  next[idx] = { ...next[idx], label: e.target.value };
                  patch({ socials: next });
                }}
                className={`${inputCls} col-span-3`}
              />
              <input
                type="text"
                value={soc.handle}
                placeholder="Display handle"
                onChange={(e) => {
                  const next = [...resume.socials];
                  next[idx] = { ...next[idx], handle: e.target.value };
                  patch({ socials: next });
                }}
                className={`${inputCls} col-span-4`}
              />
              <input
                type="text"
                value={soc.url}
                placeholder="https://..."
                onChange={(e) => {
                  const next = [...resume.socials];
                  next[idx] = { ...next[idx], url: e.target.value };
                  patch({ socials: next });
                }}
                className={`${inputCls} col-span-4`}
              />
              <button
                type="button"
                onClick={() => patch({ socials: resume.socials.filter((_, i) => i !== idx) })}
                className="col-span-1 flex items-center justify-center border border-[var(--hairline)] text-[var(--muted)] hover:text-red-300 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Experience */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-2">
          <h3 className="typo-display-lg text-[24px]">Production &amp; Work Experience</h3>
          <button
            type="button"
            onClick={() =>
              patch({
                experience: [
                  ...resume.experience,
                  {
                    id: `exp-${Date.now()}`,
                    role: "",
                    organization: "",
                    location: "",
                    period: "",
                    highlights: [],
                  },
                ],
              })
            }
            className="typo-nav text-[13px] hover:underline underline-offset-4 cursor-pointer"
          >
            + Add Role
          </button>
        </div>

        <div className="space-y-4">
          {resume.experience.map((exp, idx) => (
            <div
              key={exp.id}
              className="space-y-3 border border-[var(--hairline)] bg-[var(--bg)]/50 p-4"
            >
              <div className="flex justify-between items-center">
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--muted)]">
                  Experience #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    patch({ experience: resume.experience.filter((_, i) => i !== idx) })
                  }
                  className="text-xs text-[var(--muted)] hover:text-red-300 cursor-pointer"
                >
                  Remove
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={exp.role}
                  placeholder="Role (e.g. Director of Photography)"
                  onChange={(e) => {
                    const next = [...resume.experience];
                    next[idx] = { ...next[idx], role: e.target.value };
                    patch({ experience: next });
                  }}
                  className={inputCls}
                />
                <input
                  type="text"
                  value={exp.period}
                  placeholder="Period (e.g. 2023 — Present)"
                  onChange={(e) => {
                    const next = [...resume.experience];
                    next[idx] = { ...next[idx], period: e.target.value };
                    patch({ experience: next });
                  }}
                  className={`${inputCls} font-mono-tech`}
                />
                <input
                  type="text"
                  value={exp.organization}
                  placeholder="Studio / Production Company"
                  onChange={(e) => {
                    const next = [...resume.experience];
                    next[idx] = { ...next[idx], organization: e.target.value };
                    patch({ experience: next });
                  }}
                  className={inputCls}
                />
                <input
                  type="text"
                  value={exp.location}
                  placeholder="Location"
                  onChange={(e) => {
                    const next = [...resume.experience];
                    next[idx] = { ...next[idx], location: e.target.value };
                    patch({ experience: next });
                  }}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Key Highlights (One bullet per line)</label>
                <textarea
                  rows={3}
                  value={exp.highlights.join("\n")}
                  onChange={(e) => {
                    const next = [...resume.experience];
                    next[idx] = {
                      ...next[idx],
                      highlights: e.target.value
                        .split("\n")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    };
                    patch({ experience: next });
                  }}
                  className={inputCls}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Education */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-2">
          <h3 className="typo-display-lg text-[24px]">Education</h3>
          <button
            type="button"
            onClick={() =>
              patch({
                education: [
                  ...resume.education,
                  {
                    id: `edu-${Date.now()}`,
                    institution: "",
                    degree: "",
                    location: "",
                    period: "",
                    details: "",
                  },
                ],
              })
            }
            className="typo-nav text-[13px] hover:underline underline-offset-4 cursor-pointer"
          >
            + Add Education
          </button>
        </div>

        <div className="space-y-4">
          {resume.education.map((edu, idx) => (
            <div
              key={edu.id}
              className="space-y-3 border border-[var(--hairline)] bg-[var(--bg)]/50 p-4"
            >
              <div className="flex justify-between items-center">
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--muted)]">
                  Education #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    patch({ education: resume.education.filter((_, i) => i !== idx) })
                  }
                  className="text-xs text-[var(--muted)] hover:text-red-300 cursor-pointer"
                >
                  Remove
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={edu.institution}
                  placeholder="University / Film School"
                  onChange={(e) => {
                    const next = [...resume.education];
                    next[idx] = { ...next[idx], institution: e.target.value };
                    patch({ education: next });
                  }}
                  className={inputCls}
                />
                <input
                  type="text"
                  value={edu.period}
                  placeholder="2021 — 2024"
                  onChange={(e) => {
                    const next = [...resume.education];
                    next[idx] = { ...next[idx], period: e.target.value };
                    patch({ education: next });
                  }}
                  className={`${inputCls} font-mono-tech`}
                />
                <input
                  type="text"
                  value={edu.degree}
                  placeholder="Degree / Program"
                  onChange={(e) => {
                    const next = [...resume.education];
                    next[idx] = { ...next[idx], degree: e.target.value };
                    patch({ education: next });
                  }}
                  className={inputCls}
                />
                <input
                  type="text"
                  value={edu.location}
                  placeholder="City, Country"
                  onChange={(e) => {
                    const next = [...resume.education];
                    next[idx] = { ...next[idx], location: e.target.value };
                    patch({ education: next });
                  }}
                  className={inputCls}
                />
              </div>
              <input
                type="text"
                value={edu.details || ""}
                placeholder="Thesis, honors, or focus area (optional)"
                onChange={(e) => {
                  const next = [...resume.education];
                  next[idx] = { ...next[idx], details: e.target.value };
                  patch({ education: next });
                }}
                className={inputCls}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Awards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-2">
          <h3 className="typo-display-lg text-[24px]">Festivals &amp; Awards</h3>
          <button
            type="button"
            onClick={() =>
              patch({
                awards: [
                  ...resume.awards,
                  {
                    id: `aw-${Date.now()}`,
                    year: String(new Date().getFullYear()),
                    festival: "",
                    title: "",
                    filmTitle: "",
                  },
                ],
              })
            }
            className="typo-nav text-[13px] hover:underline underline-offset-4 cursor-pointer"
          >
            + Add Award
          </button>
        </div>

        <div className="space-y-2">
          {resume.awards.map((aw, idx) => (
            <div key={aw.id} className="grid grid-cols-12 gap-2">
              <input
                type="text"
                value={aw.year}
                placeholder="Year"
                onChange={(e) => {
                  const next = [...resume.awards];
                  next[idx] = { ...next[idx], year: e.target.value };
                  patch({ awards: next });
                }}
                className={`${inputCls} col-span-2 font-mono-tech`}
              />
              <input
                type="text"
                value={aw.festival}
                placeholder="Festival"
                onChange={(e) => {
                  const next = [...resume.awards];
                  next[idx] = { ...next[idx], festival: e.target.value };
                  patch({ awards: next });
                }}
                className={`${inputCls} col-span-3`}
              />
              <input
                type="text"
                value={aw.title}
                placeholder="Award / Selection"
                onChange={(e) => {
                  const next = [...resume.awards];
                  next[idx] = { ...next[idx], title: e.target.value };
                  patch({ awards: next });
                }}
                className={`${inputCls} col-span-4`}
              />
              <input
                type="text"
                value={aw.filmTitle}
                placeholder="Film"
                onChange={(e) => {
                  const next = [...resume.awards];
                  next[idx] = { ...next[idx], filmTitle: e.target.value };
                  patch({ awards: next });
                }}
                className={`${inputCls} col-span-2`}
              />
              <button
                type="button"
                onClick={() => patch({ awards: resume.awards.filter((_, i) => i !== idx) })}
                className="col-span-1 flex items-center justify-center border border-[var(--hairline)] text-[var(--muted)] hover:text-red-300 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Skills & Languages */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-2">
          <h3 className="typo-display-lg text-[24px]">Craft, Equipment &amp; Languages</h3>
          <button
            type="button"
            onClick={() =>
              patch({
                skills: [
                  ...resume.skills,
                  { id: `sk-${Date.now()}`, label: "New Skill Group", items: [] },
                ],
              })
            }
            className="typo-nav text-[13px] hover:underline underline-offset-4 cursor-pointer"
          >
            + Add Group
          </button>
        </div>

        <div className="space-y-3">
          {resume.skills.map((group, idx) => (
            <div key={group.id} className="grid grid-cols-12 gap-2">
              <input
                type="text"
                value={group.label}
                placeholder="Category"
                onChange={(e) => {
                  const next = [...resume.skills];
                  next[idx] = { ...next[idx], label: e.target.value };
                  patch({ skills: next });
                }}
                className={`${inputCls} col-span-4`}
              />
              <input
                type="text"
                value={group.items.join(", ")}
                placeholder="Comma-separated items"
                onChange={(e) => {
                  const next = [...resume.skills];
                  next[idx] = {
                    ...next[idx],
                    items: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  };
                  patch({ skills: next });
                }}
                className={`${inputCls} col-span-7`}
              />
              <button
                type="button"
                onClick={() => patch({ skills: resume.skills.filter((_, i) => i !== idx) })}
                className="col-span-1 flex items-center justify-center border border-[var(--hairline)] text-[var(--muted)] hover:text-red-300 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className={labelCls}>Languages (Comma separated)</label>
            <input
              type="text"
              value={resume.languages.join(", ")}
              onChange={(e) =>
                patch({
                  languages: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Representation / Footer Line</label>
            <input
              type="text"
              value={resume.representation || ""}
              onChange={(e) => patch({ representation: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
