import dynamic from "next/dynamic";
import { getSupabasePublic } from "@/lib/supabase";
import type { PublicComment } from "@/components/comments/CommentsSection";

const CommentsSection = dynamic(
  () =>
    import("@/components/comments/CommentsSection").then(
      (m) => m.CommentsSection
    ),
  {
    loading: () => (
      <div className="mt-12 rounded-[12px] border border-border bg-surface p-6 text-sm text-muted">
        Loading comments...
      </div>
    ),
  }
);

export async function CommentsWrapper({ slug }: { slug: string }) {
  let initialComments: PublicComment[] = [];

  const supabase = getSupabasePublic();
  if (supabase) {
    const { data } = await supabase
      .from("comments")
      .select("id, post_slug, name, content, parent_id, is_admin_reply, created_at")
      .eq("post_slug", slug)
      .eq("approved", true)
      .order("created_at", { ascending: true });

    if (data) {
      initialComments = data as PublicComment[];
    }
  }

  return <CommentsSection postSlug={slug} initialComments={initialComments} />;
}
