import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { saveUploadedAsset } from "@/lib/storage";

export const dynamic = "force-dynamic";

const ALLOWED_MIME_PREFIXES = ["image/", "video/mp4", "video/webm"];
const MAX_UPLOAD_BYTES = 12 * 1024 * 1024; // 12 MB (posters, stills, or lightweight 5s previews)

export async function POST(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        {
          error:
            "File exceeds 12 MB. Use this uploader for posters, stills, or short 5s previews. Host 15+ min full films on Cloudflare R2 / Vimeo / YouTube.",
        },
        { status: 413 }
      );
    }

    const mime = file.type || "";
    const allowed = ALLOWED_MIME_PREFIXES.some((prefix) => mime.startsWith(prefix));
    if (!allowed) {
      return NextResponse.json(
        { error: "Unsupported file type. Upload JPG, PNG, WebP, MP4, or WebM." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const saved = await saveUploadedAsset({
      filename: file.name,
      buffer,
    });

    return NextResponse.json({
      ok: true,
      url: saved.url,
      mode: saved.mode,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
