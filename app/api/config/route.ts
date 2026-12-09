import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({
    turnstileSiteKey: process.env["NEXT_PUBLIC_TURNSTILE_SITE_KEY"] || "",
  });
}

