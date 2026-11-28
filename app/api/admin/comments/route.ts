import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { isAdminAuthenticated } from "@/lib/security";
import { sanitizeText } from "@/lib/validators";
import { sendAdminReplyNotification } from "@/lib/email";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({
      comments: [],
      helpful: [],
      topicRequests: [],
    });
  }

  const [commentsRes, helpfulRes, topicsRes] = await Promise.all([
    supabase
      .from("comments")
      .select("id, post_slug, name, email, content, parent_id, approved, is_admin_reply, created_at")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("helpful_votes")
      .select("post_slug, yes_count, no_count, updated_at")
      .order("updated_at", { ascending: false }),
    supabase
      .from("topic_requests")
      .select("id, name, topic, created_at")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  return NextResponse.json({
    comments: commentsRes.data ?? [],
    helpful: helpfulRes.data ?? [],
    topicRequests: topicsRes.data ?? [],
  });
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  try {
    const body = (await request.json()) as {
      action?: "approve" | "reply";
      id?: string;
      parentId?: string;
      postSlug?: string;
      content?: string;
    };

    if (body.action === "approve" && body.id) {
      const { error } = await supabase
        .from("comments")
        .update({ approved: true })
        .eq("id", body.id);

      if (error) {
        return NextResponse.json({ error: "Failed to approve" }, { status: 500 });
      }
      return NextResponse.json({ success: true });
    }

    if (body.action === "reply" && body.parentId && body.postSlug && body.content) {
      const cleanReply = sanitizeText(body.content);
      if (cleanReply.length < 2) {
        return NextResponse.json({ error: "Reply too short" }, { status: 400 });
      }

      // Ensure parent comment is also approved
      const { data: parentComment } = await supabase
        .from("comments")
        .select("email")
        .eq("id", body.parentId)
        .maybeSingle();

      await supabase
        .from("comments")
        .update({ approved: true })
        .eq("id", body.parentId);

      const { error } = await supabase.from("comments").insert({
        post_slug: body.postSlug,
        name: "ByteFixer Team",
        content: cleanReply,
        parent_id: body.parentId,
        approved: true,
        is_admin_reply: true,
      });

      if (error) {
        return NextResponse.json({ error: "Failed to post reply" }, { status: 500 });
      }

      if (parentComment?.email) {
        await sendAdminReplyNotification({
          toEmail: parentComment.email,
          postSlug: body.postSlug,
          replyContent: cleanReply,
        });
      }

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  const { error } = await supabase.from("comments").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

