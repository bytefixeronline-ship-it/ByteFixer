import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getClientIp,
  hashIp,
} from "@/lib/security";
import { getSupabaseAdmin } from "@/lib/supabase";

const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

export async function POST(request: Request) {
  try {
    const { password } = (await request.json()) as { password?: string };
    const expected = process.env.ADMIN_PASSWORD;

    if (!expected) {
      return NextResponse.json(
        { error: "ADMIN_PASSWORD is not configured in environment." },
        { status: 503 }
      );
    }

    if (!password) {
      return NextResponse.json(
        { error: "Password required." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const ipHash = hashIp(getClientIp(request));
    const windowStart = new Date(Date.now() - WINDOW_MS).toISOString();

    if (supabase) {
      const { count } = await supabase
        .from("admin_login_attempts")
        .select("id", { count: "exact", head: true })
        .eq("ip_hash", ipHash)
        .gte("created_at", windowStart);

      if ((count ?? 0) >= MAX_FAILED_ATTEMPTS) {
        return NextResponse.json(
          { error: "Too many attempts. Try again in 15 minutes." },
          { status: 429 }
        );
      }
    } else {
      console.warn(
        "Supabase is not configured; skipping admin login rate limiting."
      );
    }

    const inputBuf = Buffer.from(password);
    const expectedBuf = Buffer.from(expected);
    const isMatch =
      inputBuf.length === expectedBuf.length &&
      crypto.timingSafeEqual(inputBuf, expectedBuf);

    if (!isMatch) {
      if (supabase) {
        await supabase.from("admin_login_attempts").insert({ ip_hash: ipHash });
      }
      return NextResponse.json(
        { error: "Incorrect password." },
        { status: 401 }
      );
    }

    if (supabase) {
      await supabase
        .from("admin_login_attempts")
        .delete()
        .eq("ip_hash", ipHash);
    }

    const token = createAdminSessionToken();
    const response = NextResponse.json({ success: true });
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
