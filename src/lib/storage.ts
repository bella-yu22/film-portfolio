import fs from "fs/promises";
import path from "path";
import portfolioSnapshot from "../../content/portfolio.json";
import type { PortfolioData } from "@/types/portfolio";

const CONTENT_FILE_REL = "content/portfolio.json";
const CONTENT_FILE_ABS = path.join(process.cwd(), "content", "portfolio.json");
const UPLOADS_DIR_ABS = path.join(process.cwd(), "public", "uploads");

export interface StorageStatus {
  mode: "github" | "local";
  repo?: string;
  branch?: string;
  writableInProduction: boolean;
}

export function getStorageStatus(): StorageStatus {
  const token = process.env.GITHUB_TOKEN?.trim();
  const repo = process.env.GITHUB_REPO?.trim();
  const branch = process.env.GITHUB_BRANCH?.trim() || "main";

  if (process.env.NODE_ENV === "development" && token && repo) {
    return {
      mode: "github",
      repo,
      branch,
      writableInProduction: false,
    };
  }

  return {
    mode: "local",
    writableInProduction: false,
  };
}

async function fetchFromGitHubRaw(repo: string, branch: string, token: string): Promise<PortfolioData | null> {
  try {
    const apiUrl = `https://api.github.com/repos/${repo}/contents/${CONTENT_FILE_REL}?ref=${encodeURIComponent(branch)}`;
    const res = await fetch(apiUrl, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      cache: "no-store",
    });

    if (!res.ok) return null;
    const json = (await res.json()) as { content?: string };
    if (!json.content) return null;

    const decoded = Buffer.from(json.content.replace(/\n/g, ""), "base64").toString("utf8");
    return JSON.parse(decoded) as PortfolioData;
  } catch {
    return null;
  }
}

export async function readPortfolioData(): Promise<PortfolioData> {
  // WORKER CONTENT / 云端内容：Bundle the published snapshot. Worker 从构建产物读取作品数据。
  if (process.env.NODE_ENV !== "development") return portfolioSnapshot as PortfolioData;

  const status = getStorageStatus();

  // When running with GitHub CMS in production, read freshest version from GitHub first
  if (status.mode === "github" && process.env.GITHUB_TOKEN && status.repo && status.branch) {
    const remote = await fetchFromGitHubRaw(status.repo, status.branch, process.env.GITHUB_TOKEN);
    if (remote) return remote;
  }

  const raw = await fs.readFile(CONTENT_FILE_ABS, "utf8");
  return JSON.parse(raw) as PortfolioData;
}

async function commitFileToGitHub(params: {
  filePath: string;
  contentBase64: string;
  message: string;
}): Promise<void> {
  const token = process.env.GITHUB_TOKEN?.trim();
  const repo = process.env.GITHUB_REPO?.trim();
  const branch = process.env.GITHUB_BRANCH?.trim() || "main";

  if (!token || !repo) {
    throw new Error("GitHub CMS environment variables (GITHUB_TOKEN, GITHUB_REPO) are not configured.");
  }

  const apiUrl = `https://api.github.com/repos/${repo}/contents/${params.filePath}`;

  // Fetch existing file SHA if it exists
  let existingSha: string | undefined;
  const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    cache: "no-store",
  });

  if (getRes.ok) {
    const existing = (await getRes.json()) as { sha?: string };
    existingSha = existing.sha;
  }

  const putRes = await fetch(apiUrl, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    body: JSON.stringify({
      message: params.message,
      content: params.contentBase64,
      branch,
      ...(existingSha ? { sha: existingSha } : {}),
    }),
  });

  if (!putRes.ok) {
    const errText = await putRes.text();
    throw new Error(`GitHub API write failed (${putRes.status}): ${errText}`);
  }

}

export async function savePortfolioData(data: PortfolioData): Promise<{ mode: "github" | "local" }> {
  const payload: PortfolioData = {
    ...data,
    updatedAt: new Date().toISOString(),
  };
  const serialized = JSON.stringify(payload, null, 2) + "\n";
  const status = getStorageStatus();

  if (status.mode === "github") {
    await commitFileToGitHub({
      filePath: CONTENT_FILE_REL,
      contentBase64: Buffer.from(serialized, "utf8").toString("base64"),
      message: `cms: update portfolio content (${payload.updatedAt})`,
    });
    return { mode: "github" };
  }

  // Local filesystem mode (atomic write to avoid partial reads)
  await fs.mkdir(path.dirname(CONTENT_FILE_ABS), { recursive: true });
  const tempPath = `${CONTENT_FILE_ABS}.${Date.now()}.tmp`;
  await fs.writeFile(tempPath, serialized, "utf8");
  await fs.rename(tempPath, CONTENT_FILE_ABS);
  return { mode: "local" };
}

export async function saveUploadedAsset(params: {
  filename: string;
  buffer: Buffer;
}): Promise<{ url: string; mode: "github" | "local" }> {
  const safeBase = params.filename
    .toLowerCase()
    .replace(/[^a-z0-9.\-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  const uniqueName = `${Date.now()}-${safeBase || "asset.jpg"}`;
  const status = getStorageStatus();

  if (status.mode === "github" && status.repo && status.branch) {
    const relPath = `public/uploads/${uniqueName}`;
    await commitFileToGitHub({
      filePath: relPath,
      contentBase64: params.buffer.toString("base64"),
      message: `cms: upload asset ${uniqueName}`,
    });
    // Return raw GitHub URL so the newly uploaded image renders immediately even before rebuild finishes
    const rawUrl = `https://raw.githubusercontent.com/${status.repo}/${status.branch}/${relPath}`;
    return { url: rawUrl, mode: "github" };
  }

  await fs.mkdir(UPLOADS_DIR_ABS, { recursive: true });
  const target = path.join(UPLOADS_DIR_ABS, uniqueName);
  await fs.writeFile(target, params.buffer);
  return { url: `/uploads/${uniqueName}`, mode: "local" };
}
