import { NextResponse } from "next/server";
import {
  clearAdminSessionCookie,
  isAdminAuthenticated,
  isLocalCmsEnabled,
  isLocalOpenMode,
  isPasswordConfigured,
  setAdminSessionCookie,
  verifyAdminPassword,
} from "@/lib/auth";
import { getStorageStatus } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isLocalCmsEnabled()) return new NextResponse(null, { status: 404 });
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({
    authenticated,
    localOpenMode: isLocalOpenMode(),
    passwordConfigured: isPasswordConfigured(),
    storage: getStorageStatus(),
  });
}

export async function POST(request: Request) {
  if (!isLocalCmsEnabled()) return new NextResponse(null, { status: 404 });
  try {
    const body = (await request.json()) as { password?: string };
    const password = typeof body.password === "string" ? body.password : "";

    if (!verifyAdminPassword(password)) {
      return NextResponse.json({ error: "Invalid password." }, { status: 401 });
    }

    await setAdminSessionCookie();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Malformed request." }, { status: 400 });
  }
}

export async function DELETE() {
  if (!isLocalCmsEnabled()) return new NextResponse(null, { status: 404 });
  await clearAdminSessionCookie();
  return NextResponse.json({ ok: true });
}
