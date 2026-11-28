import { NextResponse } from "next/server";
import { getSupabaseAdmin, getSupabasePublic } from "@/lib/supabase";
import { helpfulVoteSchema } from "@/lib/validators";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");
  if (!slug) {
    return NextResponse.json({ yes: 0, no: 0 });
  }

  const supabase = getSupabasePublic();
  if (!supabase) {
    return NextResponse.json({ yes: 0, no: 0 });
  }

  const { data } = await supabase
    .from("helpful_votes")
    .select("yes_count, no_count")
    .eq("post_slug", slug)
    .maybeSingle();

  return NextResponse.json({
    yes: data?.yes_count ?? 0,
    no: data?.no_count ?? 0,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = helpfulVoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid vote" }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json({ success: true });
    }

    const { slug, vote } = parsed.data;
    const { data: existing } = await supabase
      .from("helpful_votes")
      .select("yes_count, no_count")
      .eq("post_slug", slug)
      .maybeSingle();

    const yesCount = (existing?.yes_count ?? 0) + (vote === "yes" ? 1 : 0);
    const noCount = (existing?.no_count ?? 0) + (vote === "no" ? 1 : 0);

    await supabase.from("helpful_votes").upsert({
      post_slug: slug,
      yes_count: yesCount,
      no_count: noCount,
      updated_at: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, yes: yesCount, no: noCount });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

