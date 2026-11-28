import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/security";

const POSTS_DIR = path.join(process.cwd(), "content", "posts");

const postPayloadSchema = z.object({
  title: z.string().trim().min(5, "Title kam se kam 5 characters ka hona chahiye").max(160),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug mein sirf lowercase letters, numbers aur hyphens (-) allowed hain")
    .max(120),
  description: z.string().trim().min(20, "Description kam se kam 20 characters ka likhein").max(250),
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
  content: z.string().trim().min(20, "Article content kam se kam 20 characters ka likhein"),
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

  if (!fs.existsSync(POSTS_DIR)) {
    return NextResponse.json({ posts: [] });
  }

  const files = fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".md") || f.endsWith(".mdx"));

  const posts = files
    .map((file) => {
      const raw = fs.readFileSync(path.join(POSTS_DIR, file), "utf-8");
      const { data, content } = matter(raw);
      const fileSlug = file.replace(/\.(md|mdx)$/, "");

      return {
        title: String(data.title || fileSlug),
        slug: String(data.slug || fileSlug),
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
      };
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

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

    if (!fs.existsSync(POSTS_DIR)) {
      fs.mkdirSync(POSTS_DIR, { recursive: true });
    }

    const targetPath = getSafePostPath(data.slug);
    let existingDate = today;

    if (fs.existsSync(targetPath)) {
      const existingRaw = fs.readFileSync(targetPath, "utf-8");
      const existingMatter = matter(existingRaw);
      if (existingMatter.data.date) {
        existingDate = String(existingMatter.data.date);
      }
    }

    // If slug was renamed while editing, remove old file
    if (data.originalSlug && data.originalSlug !== data.slug) {
      const oldPath = getSafePostPath(data.originalSlug);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    const frontmatter = {
      title: data.title,
      slug: data.slug,
      description: data.description,
      tags: data.tags.filter(Boolean),
      date: existingDate,
      updated: today,
      author: "ByteFixer Team",
      image: data.image || "/images/posts/phone-storage-full.svg",
      imageAlt: data.imageAlt || data.title,
      quickAnswer: data.quickAnswer,
      featured: data.featured,
      draft: data.draft,
      faq: data.faq.filter((item) => item.question && item.answer),
    };

    const fileContent = matter.stringify(`${data.content}\n`, frontmatter);
    fs.writeFileSync(targetPath, fileContent, "utf-8");

    revalidatePath("/");
    revalidatePath(`/blog/${data.slug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({
      success: true,
      slug: data.slug,
      message: data.draft
        ? "Draft save ho gaya!"
        : "Article publish ho gaya!",
    });
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "EROFS" || code === "EACCES") {
      return NextResponse.json(
        {
          error:
            "Live server filesystem read-only hai. Localhost par edit karein ya Supabase connect karein.",
        },
        { status: 500 }
      );
    }
    return NextResponse.json(
      { error: "Article save karne mein error aaya." },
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

  const targetPath = getSafePostPath(slug);
  if (fs.existsSync(targetPath)) {
    fs.unlinkSync(targetPath);
    revalidatePath("/");
    revalidatePath(`/blog/${slug}`);
    revalidatePath("/sitemap.xml");
  }

  return NextResponse.json({ success: true });
}

