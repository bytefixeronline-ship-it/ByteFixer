import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import readingTime from "reading-time";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/security";
import { compileMarkdown } from "@/lib/posts";
import { getSupabaseAdmin } from "@/lib/supabase";
import generatedPosts from "@/lib/generated-posts.json";

const POSTS_DIR = path.join(process.cwd(), "content", "posts");

const postPayloadSchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(160),
  slug: z
    .string()
    .trim()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug can only contain lowercase letters, numbers, and hyphens (-)"
    )
    .max(120),
  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters")
    .max(250),
  tags: z.array(z.string().trim()).default([]),
  image: z.string().trim().default("/images/posts/phone-storage-full.svg"),
  imageAlt: z.string().trim().default(""),
  quickAnswer: z.string().trim().default(""),
  featured: z.boolean().default(false),
  draft: z.boolean().default(false),
  faq: z
    .array(
      z.object({
        question: z.string().trim(),
        answer: z.string().trim(),
      })
    )
    .default([]),
  content: z
    .string()
    .trim()
    .min(20, "Article content must be at least 20 characters"),
  originalSlug: z.string().optional(),
});

function getSafePostPath(slug: string): string {
  const safeSlug = path.basename(slug).replace(/[^a-z0-9-]/gi, "");
  return path.join(POSTS_DIR, `${safeSlug}.mdx`);
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const bySlug = new Map<string, Record<string, unknown>>();

  // 1. Load static/local MDX posts
  try {
    if (process.env.NODE_ENV === "development" && fs.existsSync(POSTS_DIR)) {
      const files = fs
        .readdirSync(POSTS_DIR)
        .filter((f) => f.endsWith(".md") || f.endsWith(".mdx"));

      for (const file of files) {
        const raw = fs.readFileSync(path.join(POSTS_DIR, file), "utf-8");
        const { data, content } = matter(raw);
        const fileSlug = file.replace(/\.(md|mdx)$/, "");
        const slug = String(data.slug || fileSlug);
        bySlug.set(slug, {
          title: String(data.title || fileSlug),
          slug,
          description: String(data.description || ""),
          tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
          date: String(data.date || "2026-11-28"),
          updated: String(data.updated || data.date || "2026-11-28"),
          author: String(data.author || "ByteFixer Team"),
          image: String(data.image || "/images/posts/phone-storage-full.svg"),
          imageAlt: String(data.imageAlt || ""),
          quickAnswer: String(data.quickAnswer || ""),
          featured: Boolean(data.featured),
          draft: Boolean(data.draft),
          faq: Array.isArray(data.faq) ? data.faq : [],
          content: content.trim(),
        });
      }
    } else {
      for (const post of generatedPosts as Array<Record<string, unknown>>) {
        const slug = String(post.slug || "");
        if (slug) {
          bySlug.set(slug, {
            ...post,
            content: String(post.content || post.quickAnswer || ""),
          });
        }
      }
    }
  } catch {
    // Ignore local FS errors on Workers
  }

  // 2. Load Supabase posts (override same-slug static posts)
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data } = await supabase
      .from("posts")
      .select("*")
      .order("date", { ascending: false });

    if (data) {
      for (const row of data) {
        bySlug.set(row.slug, {
          title: row.title,
          slug: row.slug,
          description: row.description,
          tags: row.tags || [],
          date: row.date,
          updated: row.updated,
          author: row.author,
          image: row.image,
          imageAlt: row.image_alt,
          quickAnswer: row.quick_answer,
          featured: row.featured,
          draft: row.draft,
          faq: row.faq || [],
          content: row.content,
        });
      }
    }
  }

  const posts = Array.from(bySlug.values()).sort(
    (a, b) =>
      new Date(String(b.date)).getTime() - new Date(String(a.date)).getTime()
  );

  return NextResponse.json({ posts });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = postPayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid post data" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const today = new Date().toISOString().slice(0, 10);
    const cleanFaq = data.faq.filter((item) => item.question && item.answer);
    const cleanTags = data.tags.filter(Boolean);
    const stats = readingTime(data.content);
    const { contentHtml, headings } = await compileMarkdown(data.content);

    let savedToSupabase = false;
    const supabase = getSupabaseAdmin();

    if (supabase) {
      let existingDate = today;
      const { data: existingRow } = await supabase
        .from("posts")
        .select("date")
        .eq("slug", data.slug)
        .maybeSingle();

      if (existingRow?.date) {
        existingDate = existingRow.date;
      }

      if (data.originalSlug && data.originalSlug !== data.slug) {
        await supabase.from("posts").delete().eq("slug", data.originalSlug);
      }

      const { error } = await supabase.from("posts").upsert({
        slug: data.slug,
        title: data.title,
        description: data.description,
        tags: cleanTags,
        date: existingDate,
        updated: today,
        author: "ByteFixer Team",
        image: data.image || "/images/posts/phone-storage-full.svg",
        image_alt: data.imageAlt || data.title,
        quick_answer: data.quickAnswer,
        faq: cleanFaq,
        featured: data.featured,
        draft: data.draft,
        content: data.content,
        content_html: contentHtml,
        headings,
        reading_time: stats.text,
      });

      if (error) {
        return NextResponse.json(
          { error: `Supabase error: ${error.message}` },
          { status: 500 }
        );
      }
      savedToSupabase = true;
    }

    // Also sync local .mdx file when running locally in dev
    if (process.env.NODE_ENV === "development") {
      try {
        if (!fs.existsSync(POSTS_DIR)) {
          fs.mkdirSync(POSTS_DIR, { recursive: true });
        }
        const targetPath = getSafePostPath(data.slug);
        if (data.originalSlug && data.originalSlug !== data.slug) {
          const oldPath = getSafePostPath(data.originalSlug);
          if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }
        const frontmatter = {
          title: data.title,
          slug: data.slug,
          description: data.description,
          tags: cleanTags,
          date: today,
          updated: today,
          author: "ByteFixer Team",
          image: data.image || "/images/posts/phone-storage-full.svg",
          imageAlt: data.imageAlt || data.title,
          quickAnswer: data.quickAnswer,
          featured: data.featured,
          draft: data.draft,
          faq: cleanFaq,
        };
        const fileContent = matter.stringify(`${data.content}\n`, frontmatter);
        fs.writeFileSync(targetPath, fileContent, "utf-8");
      } catch {
        // Ignore FS write error if Supabase succeeded
      }
    } else if (!savedToSupabase) {
      const missing: string[] = [];
      if (!process.env["NEXT_PUBLIC_SUPABASE_URL"]) missing.push("NEXT_PUBLIC_SUPABASE_URL");
      if (!process.env["SUPABASE_SERVICE_ROLE_KEY"]) missing.push("SUPABASE_SERVICE_ROLE_KEY");
      return NextResponse.json(
        {
          error: `Supabase is not configured for live publishing. Missing: ${missing.join(", ") || "unknown"}. Add them in Cloudflare Worker Settings > Variables and Secrets.`,
        },
        { status: 503 }
      );
    }

    revalidatePath("/");
    revalidatePath(`/blog/${data.slug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({
      success: true,
      slug: data.slug,
      message: data.draft ? "Draft saved!" : "Article published!",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to save article." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");
  if (!slug || !/^[a-z0-9-]+$/i.test(slug)) {
    return NextResponse.json({ error: "Invalid slug" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  if (supabase) {
    await supabase.from("posts").delete().eq("slug", slug);
  }

  if (process.env.NODE_ENV === "development") {
    try {
      const targetPath = getSafePostPath(slug);
      if (fs.existsSync(targetPath)) fs.unlinkSync(targetPath);
    } catch {
      // Ignore
    }
  }

  revalidatePath("/");
  revalidatePath(`/blog/${slug}`);
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ success: true });
}
