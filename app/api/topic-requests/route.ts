import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { sanitizeText, topicRequestSchema } from "@/lib/validators";
import { getClientIp, verifyTurnstile } from "@/lib/security";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = topicRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please enter a valid topic" },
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

    const cleanName = parsed.data.name ? sanitizeText(parsed.data.name) : null;
    const cleanTopic = sanitizeText(parsed.data.topic);

    const { error } = await supabase.from("topic_requests").insert({
      name: cleanName,
      topic: cleanTopic,
    });

    if (error) {
      return NextResponse.json(
        { error: "Failed to save topic request." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Thank you! Your topic request has been received.",
    });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

