import { NextResponse } from "next/server";
import { getSupabaseAdmin, getSupabasePublic } from "@/lib/supabase";
import { commentSchema, countUrls, sanitizeText } from "@/lib/validators";
import { getClientIp, hashIp, verifyTurnstile } from "@/lib/security";
import { sendNewCommentNotification } from "@/lib/email";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");

  if (!slug) {
    return NextResponse.json({ error: "Missing slug" }, { status: 400 });
  }

  const supabase = getSupabasePublic();
  if (!supabase) {
    return NextResponse.json({ comments: [] });
  }

  const { data, error } = await supabase
    .from("comments")
    .select("id, post_slug, name, content, parent_id, is_admin_reply, created_at")
    .eq("post_slug", slug)
    .eq("approved", true)
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ comments: [] });
  }

  return NextResponse.json({ comments: data ?? [] });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = commentSchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || "Invalid input";
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const { postSlug, name, email, content, parentId, turnstileToken } =
      parsed.data;

    // Block comments with more than 2 links
    if (countUrls(content) > 2) {
      return NextResponse.json(
        { error: "Comments cannot contain more than 2 links." },
        { status: 400 }
      );
    }

    const ip = getClientIp(request);
    const turnstileOk = await verifyTurnstile(turnstileToken, ip);
    if (!turnstileOk) {
      return NextResponse.json(
        { error: "Security verification failed. Please retry." },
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

    // Rate limit: max 3 comments per IP per 10 minutes
    const ipHash = hashIp(ip);
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { count } = await supabase
      .from("comments")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", tenMinutesAgo);

    if ((count ?? 0) >= 3) {
      return NextResponse.json(
        { error: "Too many comments submitted. Please wait 10 minutes and try again." },
        { status: 429 }
      );
    }

    const cleanName = sanitizeText(name);
    const cleanContent = sanitizeText(content);

    const { error } = await supabase.from("comments").insert({
      post_slug: postSlug,
      name: cleanName,
      email: email || null,
      content: cleanContent,
      parent_id: parentId || null,
      approved: false,
      is_admin_reply: false,
      ip_hash: ipHash,
    });

    if (error) {
      return NextResponse.json(
        { error: "Failed to save comment." },
        { status: 500 }
      );
    }

    await sendNewCommentNotification({
      postSlug,
      name: cleanName,
      content: cleanContent,
    });

    return NextResponse.json({
      success: true,
      message: "Your comment will appear after moderation.",
    });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

