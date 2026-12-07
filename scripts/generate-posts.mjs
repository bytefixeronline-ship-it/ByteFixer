import fs from "node:fs";
import path from "node:path";

const POSTS_DIR = path.join(process.cwd(), "content", "posts");
const OUT_FILE = path.join(process.cwd(), "lib", "generated-posts.json");

const files = fs.existsSync(POSTS_DIR)
  ? fs
      .readdirSync(POSTS_DIR)
      .filter((f) => f.endsWith(".md") || f.endsWith(".mdx"))
  : [];

const posts = files.map((file) => ({
  fileName: file,
  raw: fs.readFileSync(path.join(POSTS_DIR, file), "utf-8"),
}));

fs.writeFileSync(OUT_FILE, JSON.stringify(posts, null, 2), "utf-8");
console.log(`Generated ${posts.length} posts into lib/generated-posts.json`);

