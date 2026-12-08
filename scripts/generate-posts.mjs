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

const POSTS_DIR = path.join(process.cwd(), "content", "posts");
const OUT_FILE = path.join(process.cwd(), "lib", "generated-posts.json");

function postProcessHtml(html) {
  const headings = [];
  const headingRegex = /<h([23])\s+id="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g;

  let match;
  while ((match = headingRegex.exec(html)) !== null) {
    const level = Number(match[1]);
    const id = match[2];
    const text = match[3].replace(/<[^>]+>/g, "").trim();
    if (text) headings.push({ id, text, level });
  }

  const calloutMap = {
    TIP: { cls: "callout callout-tip", label: "Pro Tip" },
    WARNING: { cls: "callout callout-warning", label: "Warning" },
    NOTE: { cls: "callout callout-note", label: "Note" },
  };

  const processedHtml = html.replace(
    /<blockquote>\s*<p>\[!(TIP|WARNING|NOTE)\]\s*([\s\S]*?)<\/blockquote>/g,
    (_full, type, inner) => {
      const cfg = calloutMap[type] || calloutMap.NOTE;
      return `<div class="${cfg.cls}" role="note"><p class="callout-title">${cfg.label}</p><p>${inner}</div>`;
    }
  );

  return { processedHtml, headings };
}

async function compileMarkdown(markdown) {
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

  return postProcessHtml(String(file));
}

async function main() {
  const files = fs.existsSync(POSTS_DIR)
    ? fs
        .readdirSync(POSTS_DIR)
        .filter((f) => f.endsWith(".md") || f.endsWith(".mdx"))
    : [];

  const posts = [];
  for (const file of files) {
    const raw = fs.readFileSync(path.join(POSTS_DIR, file), "utf-8");
    const { data, content } = matter(raw);
    const fileSlug = file.replace(/\.(md|mdx)$/, "");
    const stats = readingTime(content);
    const { processedHtml, headings } = await compileMarkdown(content);

    posts.push({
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
        ? data.faq.map((item) => ({
            question: String(item.question || ""),
            answer: String(item.answer || ""),
          }))
        : [],
      featured: Boolean(data.featured),
      draft: Boolean(data.draft),
      readingTime: stats.text,
      content: content.trim(),
      contentHtml: processedHtml,
      headings,
    });
  }

  fs.writeFileSync(OUT_FILE, JSON.stringify(posts, null, 2), "utf-8");
  console.log(`Compiled ${posts.length} posts into lib/generated-posts.json`);
}

main();
