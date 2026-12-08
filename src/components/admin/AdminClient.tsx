"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Download, LogOut, Save, Upload } from "lucide-react";
import type { PortfolioData, SiteTheme } from "@/types/portfolio";
import { FilmsEditor } from "@/components/admin/FilmsEditor";
import { ResumeEditor } from "@/components/admin/ResumeEditor";

interface AuthStatus {
  authenticated: boolean;
  localOpenMode: boolean;
  passwordConfigured: boolean;
  storage: {
    mode: "github" | "local";
    repo?: string;
    branch?: string;
    writableInProduction: boolean;
  };
}

type TabKey = "films" | "resume" | "site";

const inputCls =
  "w-full border border-[var(--hairline-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] focus:border-[var(--accent)] focus:outline-none";
const labelCls =
  "block mb-1.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--muted)]";

export function AdminClient({ initialData }: { initialData: PortfolioData }) {
  const [auth, setAuth] = useState<AuthStatus | null>(null);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [data, setData] = useState<PortfolioData>(initialData);
  const [tab, setTab] = useState<TabKey>("films");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const showToast = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 4500);
  };

  useEffect(() => {
    fetch("/api/admin/login", { cache: "no-store" })
      .then((r) => r.json())
      .then((s: AuthStatus) => setAuth(s))
      .catch(() =>
        setAuth({
          authenticated: false,
          localOpenMode: false,
          passwordConfigured: true,
          storage: { mode: "local", writableInProduction: false },
        })
      );
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      const status = (await fetch("/api/admin/login").then((r) => r.json())) as AuthStatus;
      setAuth(status);
      setPassword("");
    } else {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      setLoginError(err.error || "Invalid password.");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    const status = (await fetch("/api/admin/login").then((r) => r.json())) as AuthStatus;
    setAuth(status);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/portfolio", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json()) as { ok?: boolean; mode?: string; error?: string };
      if (!res.ok) {
        showToast("err", json.error || "Save failed.");
        return;
      }
      setDirty(false);
      showToast(
        "ok",
        json.mode === "github"
          ? "Published to GitHub repository. Live site will refresh automatically."
          : "Saved locally to content/portfolio.json."
      );
    } catch {
      showToast("err", "Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  const handleUploadFile = async (file: File): Promise<string | null> => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: fd,
    });
    const json = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !json.url) {
      showToast("err", json.error || "Upload failed.");
      return null;
    }
    setDirty(true);
    showToast("ok", "Uploaded asset. Remember to click Save & Publish.");
    return json.url;
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "portfolio-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as PortfolioData;
      if (!parsed.site || !Array.isArray(parsed.films) || !parsed.resume) {
        showToast("err", "Invalid portfolio JSON structure.");
        return;
      }
      setData(parsed);
      setDirty(true);
      showToast("ok", "Imported JSON backup. Click Save & Publish to apply.");
    } catch {
      showToast("err", "Could not parse JSON file.");
    }
  };

  if (!auth) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[var(--bg)] text-[var(--fg)] font-mono-tech text-xs uppercase tracking-[0.16em]">
        Loading Studio CMS...
      </div>
    );
  }

  if (!auth.authenticated) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center bg-[var(--bg)] text-[var(--fg)] px-5">
        <div className="w-full max-w-md border border-[var(--hairline)] bg-[var(--surface)] p-8">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
            Studio CMS
          </p>
          <h1 className="mt-2 typo-display-lg text-[36px]">{data.site.brandName}</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Enter your admin password to manage films, covers, and resume content.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className={labelCls}>Admin Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoFocus
                className={inputCls}
                placeholder="Enter password"
              />
            </div>

            {loginError && (
              <p className="font-mono-tech text-xs text-red-300">{loginError}</p>
            )}

            <button
              type="submit"
              className="press-feedback w-full border border-[var(--fg)] bg-[var(--fg)] py-2.5 typo-nav text-[15px] text-[var(--bg)] cursor-pointer hover:opacity-90"
            >
              Sign In
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-[var(--hairline)]">
            <Link href="/" className="typo-nav text-[13px] nav-link text-[var(--muted)]">
              ← Return to Portfolio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--fg)] pb-24">
      {/* Sticky Top CMS Bar */}
      <header className="sticky top-0 z-40 border-b border-[var(--hairline)] bg-[var(--bg)]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 md:px-8 py-4">
          <div className="flex items-center gap-5">
            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">
                Studio CMS ·{" "}
                {auth.storage.mode === "github"
                  ? `GitHub Cloud (${auth.storage.repo})`
                  : "Local Filesystem Mode"}
              </p>
              <h1 className="typo-display-lg text-[24px] leading-none mt-1">
                {data.site.brandName}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 border border-[var(--hairline-strong)] px-3.5 py-2 typo-nav text-[13px] hover:border-[var(--fg)]"
            >
              <span>View Site</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="press-feedback inline-flex items-center gap-2 border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 typo-nav text-[13px] text-[var(--accent-contrast)] cursor-pointer disabled:opacity-60"
            >
              {saving ? (
                <span>Saving...</span>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5" />
                  <span>{dirty ? "Save & Publish*" : "Saved"}</span>
                </>
              )}
            </button>

            {!auth.localOpenMode && (
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="p-2 border border-[var(--hairline)] text-[var(--muted)] hover:text-[var(--fg)] cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Section Tabs */}
        <div className="mx-auto flex max-w-[1440px] items-center gap-6 px-5 md:px-8 border-t border-[var(--hairline)]">
          {(
            [
              ["films", `Films (${data.films.length})`],
              ["resume", "Resume & Profile"],
              ["site", "Site & Streaming Guide"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`py-3 typo-nav text-[14px] border-b-2 transition-colors cursor-pointer ${
                tab === key
                  ? "border-[var(--accent)] text-[var(--fg)]"
                  : "border-transparent text-[var(--muted)] hover:text-[var(--fg)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 border border-[var(--hairline-strong)] bg-[var(--surface-elevated)] px-4 py-3 text-sm shadow-xl">
          <Check className="h-4 w-4 text-[var(--accent)] shrink-0" />
          <span>{toast.text}</span>
        </div>
      )}

      <main className="mx-auto max-w-[1440px] px-5 md:px-8 pt-8">
        {tab === "films" && (
          <FilmsEditor
            films={data.films}
            onChange={(films) => {
              setData((prev) => ({ ...prev, films }));
              setDirty(true);
            }}
            onUploadFile={handleUploadFile}
          />
        )}

        {tab === "resume" && (
          <ResumeEditor
            resume={data.resume}
            onChange={(resume) => {
              setData((prev) => ({ ...prev, resume }));
              setDirty(true);
            }}
          />
        )}

        {tab === "site" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-6 border border-[var(--hairline)] bg-[var(--surface)] p-6">
              <h2 className="typo-display-lg text-[26px] border-b border-[var(--hairline)] pb-2">
                Site Settings
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Brand / Director Name</label>
                  <input
                    type="text"
                    value={data.site.brandName}
                    onChange={(e) => {
                      setData((prev) => ({
                        ...prev,
                        site: { ...prev.site, brandName: e.target.value },
                      }));
                      setDirty(true);
                    }}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Default Color Palette</label>
                  <select
                    value={data.site.defaultTheme}
                    onChange={(e) => {
                      setData((prev) => ({
                        ...prev,
                        site: { ...prev.site, defaultTheme: e.target.value as SiteTheme },
                      }));
                      setDirty(true);
                    }}
                    className={inputCls}
                  >
                    <option value="forest">Forest (Deep Green / White)</option>
                    <option value="noir">Noir (Cinema Black / White)</option>
                    <option value="paper">Paper (Gallery White / Deep Green)</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Homepage Tagline</label>
                  <input
                    type="text"
                    value={data.site.tagline}
                    onChange={(e) => {
                      setData((prev) => ({
                        ...prev,
                        site: { ...prev.site, tagline: e.target.value },
                      }));
                      setDirty(true);
                    }}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Location Line</label>
                  <input
                    type="text"
                    value={data.site.locationLine}
                    onChange={(e) => {
                      setData((prev) => ({
                        ...prev,
                        site: { ...prev.site, locationLine: e.target.value },
                      }));
                      setDirty(true);
                    }}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Copyright Line</label>
                  <input
                    type="text"
                    value={data.site.copyright}
                    onChange={(e) => {
                      setData((prev) => ({
                        ...prev,
                        site: { ...prev.site, copyright: e.target.value },
                      }));
                      setDirty(true);
                    }}
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>SEO Browser Title</label>
                  <input
                    type="text"
                    value={data.site.seoTitle}
                    onChange={(e) => {
                      setData((prev) => ({
                        ...prev,
                        site: { ...prev.site, seoTitle: e.target.value },
                      }));
                      setDirty(true);
                    }}
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>SEO Meta Description</label>
                  <textarea
                    rows={2}
                    value={data.site.seoDescription}
                    onChange={(e) => {
                      setData((prev) => ({
                        ...prev,
                        site: { ...prev.site, seoDescription: e.target.value },
                      }));
                      setDirty(true);
                    }}
                    className={inputCls}
                  />
                </div>
              </div>

              {/* JSON Backup / Restore */}
              <div className="pt-4 border-t border-[var(--hairline)] flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-2 border border-[var(--hairline-strong)] px-4 py-2 typo-nav text-[13px] cursor-pointer hover:border-[var(--fg)]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export JSON Backup</span>
                </button>
                <label className="inline-flex items-center gap-2 border border-[var(--hairline-strong)] px-4 py-2 typo-nav text-[13px] cursor-pointer hover:border-[var(--fg)]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Import JSON Backup</span>
                  <input
                    type="file"
                    accept="application/json"
                    onChange={handleImportJson}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Low-Cost Streaming Quick Reference */}
            <div className="lg:col-span-5 space-y-5 border border-[var(--hairline)] bg-[var(--surface)] p-6">
              <h2 className="typo-display-lg text-[26px] border-b border-[var(--hairline)] pb-2">
                15+ Min Film Streaming Setup
              </h2>
              <div className="space-y-4 text-sm leading-relaxed text-[var(--fg)]/85">
                <p>
                  <strong className="text-[var(--fg)]">Option A — Cloudflare R2 + HLS (Best &amp; Free up to 10GB, $0 Egress):</strong>{" "}
                  Run the included <code className="font-mono-tech text-xs">scripts/prepare-video.ps1</code>{" "}
                  (or <code className="font-mono-tech text-xs">.sh</code>) on your 15+ min master file. It
                  automatically generates a lightweight 5s hover preview MP4, cover JPG, and adaptive HLS
                  (<code className="font-mono-tech text-xs">master.m3u8</code>) segments. Upload the folder to a
                  Cloudflare R2 public bucket and paste the URLs in the Films tab.
                </p>
                <p>
                  <strong className="text-[var(--fg)]">Option B — YouTube Unlisted ($0 Unlimited 4K):</strong>{" "}
                  Upload your full film to YouTube as <em>Unlisted</em> and paste the link into{" "}
                  <em>Full Film URL</em>. Upload a tiny 5s MP4 clip for the homepage hover preview.
                </p>
                <p>
                  Save your changes locally, then commit the updated content and media to publish them.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
