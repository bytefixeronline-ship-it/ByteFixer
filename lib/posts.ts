import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import readingTime from "reading-time";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeStringify from "rehype-stringify";
import generatedPosts from "@/lib/generated-posts.json";

const POSTS_DIR = path.join(process.cwd(), "content", "posts");

export interface FaqItem {
  question: string;
  answer: string;
}

export interface HeadingItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface PostMeta {
  title: string;
  slug: string;
  description: string;
  tags: string[];
  date: string;
  updated: string;
  author: string;
  image: string;
  imageAlt: string;
  quickAnswer: string;
  faq: FaqItem[];
  featured: boolean;
  draft: boolean;
  readingTime: string;
}

export interface Post extends PostMeta {
  contentHtml: string;
  headings: HeadingItem[];
}

export function slugifyTag(tag: string): string {
  return tag
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getLocalPostFiles(): string[] {
  try {
    if (process.env.NODE_ENV === "development" && fs.existsSync(POSTS_DIR)) {
      return fs
        .readdirSync(POSTS_DIR)
        .filter((file) => file.endsWith(".md") || file.endsWith(".mdx"))
        .map((file) => path.join(POSTS_DIR, file));
    }
  } catch {
    // Use pre-compiled JSON on Workers/production
  }
  return [];
}

function parsePostMetaFromRaw(raw: string, fileName: string): PostMeta {
  const { data, content } = matter(raw);
  const fileSlug = fileName.replace(/\.(md|mdx)$/, "");
  const stats = readingTime(content);

  return {
    title: String(data.title || fileSlug),
    slug: String(data.slug || fileSlug),
    description: String(data.description || ""),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    date: String(data.date || "2026-11-01"),
    updated: String(data.updated || data.date || "2026-11-01"),
    author: String(data.author || "ByteFixer Team"),
    image: String(data.image || "/images/posts/phone-storage-full.svg"),
    imageAlt: String(data.imageAlt || data.title || "Article cover image"),
    quickAnswer: String(data.quickAnswer || ""),
    faq: Array.isArray(data.faq)
      ? data.faq.map((item: { question?: string; answer?: string }) => ({
          question: String(item.question || ""),
          answer: String(item.answer || ""),
        }))
      : [],
    featured: Boolean(data.featured),
    draft: Boolean(data.draft),
    readingTime: stats.text,
  };
}

function postProcessHtml(html: string): {
  processedHtml: string;
  headings: HeadingItem[];
} {
  const headings: HeadingItem[] = [];
  const headingRegex = /<h([23])\s+id="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g;

  let match: RegExpExecArray | null;
  while ((match = headingRegex.exec(html)) !== null) {
    const level = Number(match[1]) as 2 | 3;
    const id = match[2];
    const text = match[3].replace(/<[^>]+>/g, "").trim();
    if (text) headings.push({ id, text, level });
  }

  const calloutMap: Record<string, { cls: string; label: string }> = {
    TIP: { cls: "callout callout-tip", label: "Pro Tip" },
    WARNING: { cls: "callout callout-warning", label: "Warning" },
    NOTE: { cls: "callout callout-note", label: "Note" },
  };

  const processedHtml = html.replace(
    /<blockquote>\s*<p>\[!(TIP|WARNING|NOTE)\]\s*([\s\S]*?)<\/blockquote>/g,
    (_full, type: string, inner: string) => {
      const cfg = calloutMap[type] || calloutMap.NOTE;
      return `<div class="${cfg.cls}" role="note"><p class="callout-title">${cfg.label}</p><p>${inner}</div>`;
    }
  );

  return { processedHtml, headings };
}

export async function compileMarkdown(markdown: string): Promise<{
  contentHtml: string;
  headings: HeadingItem[];
}> {
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSlug)
    .use(rehypeAutolinkHeadings, {
      behavior: "wrap",
      properties: { className: ["heading-anchor"] },
    })
    .use(rehypePrettyCode, {
      theme: "github-light",
      keepBackground: false,
    })
    .use(rehypeStringify)
    .process(markdown);

  const { processedHtml, headings } = postProcessHtml(String(file));
  return { contentHtml: processedHtml, headings };
}

export function getAllPosts(): PostMeta[] {
  const localFiles = getLocalPostFiles();
  if (localFiles.length > 0) {
    return localFiles
      .map((fp) => parsePostMetaFromRaw(fs.readFileSync(fp, "utf-8"), path.basename(fp)))
      .filter((post) => !post.draft)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  return (generatedPosts as Post[])
    .filter((post) => !post.draft)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getPostMetaBySlug(slug: string): PostMeta | null {
  return getAllPosts().find((post) => post.slug === slug) ?? null;
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const localFiles = getLocalPostFiles();
  if (localFiles.length > 0) {
    for (const fp of localFiles) {
      const raw = fs.readFileSync(fp, "utf-8");
      const meta = parsePostMetaFromRaw(raw, path.basename(fp));
      if (meta.slug === slug && !meta.draft) {
        const { content } = matter(raw);
        const { contentHtml, headings } = await compileMarkdown(content);
        return { ...meta, contentHtml, headings };
      }
    }
    return null;
  }

  const found = (generatedPosts as Post[]).find(
    (post) => post.slug === slug && !post.draft
  );
  return found ?? null;
}

export function getPostsByTag(tagSlug: string): PostMeta[] {
  return getAllPosts().filter((post) =>
    post.tags.some((tag) => slugifyTag(tag) === tagSlug)
  );
}

export function getAllTags(): { name: string; slug: string; count: number }[] {
  const map = new Map<string, { name: string; slug: string; count: number }>();
  for (const post of getAllPosts()) {
    for (const tag of post.tags) {
      const slug = slugifyTag(tag);
      const existing = map.get(slug);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(slug, { name: tag, slug, count: 1 });
      }
    }
  }
  return Array.from(map.values()).sort((a, b) => b.count - a.count);
}

export function getAdjacentPosts(slug: string): {
  prev: PostMeta | null;
  next: PostMeta | null;
} {
  const posts = getAllPosts();
  const idx = posts.findIndex((p) => p.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx < posts.length - 1 ? posts[idx + 1] : null,
    next: idx > 0 ? posts[idx - 1] : null,
  };
}

export function getRelatedPosts(post: PostMeta, limit = 3): PostMeta[] {
  const all = getAllPosts().filter((p) => p.slug !== post.slug);
  const scored = all.map((candidate) => {
    const sharedTags = candidate.tags.filter((t) => post.tags.includes(t));
    return { post: candidate, score: sharedTags.length };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.post);
}
