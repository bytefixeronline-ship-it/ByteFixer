import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { newsletterSchema } from "@/lib/validators";
import { getClientIp, verifyTurnstile } from "@/lib/security";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = newsletterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please enter a valid email" },
        { status: 400 }
      );
    }

    const ip = getClientIp(request);
    const turnstileOk = await verifyTurnstile(parsed.data.turnstileToken, ip);
    if (!turnstileOk) {
      return NextResponse.json(
        { error: "Security verification failed." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json(
        { error: "Database is not configured yet." },
        { status: 503 }
      );
    }

    const { error } = await supabase
      .from("subscribers")
      .upsert(
        { email: parsed.data.email.toLowerCase() },
        { onConflict: "email" }
      );

    if (error) {
      return NextResponse.json(
        { error: "Failed to subscribe. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Subscribed! You will receive our weekly tech fixes.",
    });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

