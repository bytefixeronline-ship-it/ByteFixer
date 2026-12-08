import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/site-config";
import { getAllPosts, getAllTags } from "@/lib/posts";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_CONFIG.url.replace(/\/+$/, "");
  const [posts, tags] = await Promise.all([getAllPosts(), getAllTags()]);
  const latestPostDate = posts[0]
    ? new Date(posts[0].updated || posts[0].date)
    : new Date();

  const staticRoutes = [
    "",
    "/about",
    "/contact",
    "/request-topic",
    "/privacy-policy",
    "/disclaimer",
    "/terms",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: latestPostDate,
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1.0 : 0.7,
  }));

  const tagRoutes = tags.map((tag) => ({
    url: `${baseUrl}/tag/${tag.slug}`,
    lastModified: latestPostDate,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  const postRoutes = posts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.updated || post.date),
    changeFrequency: "monthly" as const,
    priority: 0.9,
  }));

  return [...staticRoutes, ...tagRoutes, ...postRoutes];
}
