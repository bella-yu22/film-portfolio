import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/auth";
import { readPortfolioData, savePortfolioData } from "@/lib/storage";
import type { PortfolioData } from "@/types/portfolio";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await readPortfolioData();
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ error: "Failed to load portfolio data." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized. Please sign in to the CMS." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as PortfolioData;
    if (!body || !body.site || !Array.isArray(body.films) || !body.resume) {
      return NextResponse.json({ error: "Invalid portfolio payload structure." }, { status: 400 });
    }

    const result = await savePortfolioData(body);

    revalidatePath("/");
    revalidatePath("/resume");
    revalidatePath("/films/[slug]", "page");

    return NextResponse.json({
      ok: true,
      mode: result.mode,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save portfolio data.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
