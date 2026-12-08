import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/security";
import { getSupabaseAdmin } from "@/lib/supabase";

const UPLOAD_DIR = path.join(process.cwd(), "public", "images", "posts");
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const BUCKET_NAME = "post-images";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
};

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "Please select an image file." },
        { status: 400 }
      );
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Only JPG, PNG, WebP, GIF, and SVG images are allowed." },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Image size must be under 5 MB." },
        { status: 400 }
      );
    }

    const baseName =
      file.name
        .replace(/\.[^.]+$/, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 40) || "image";

    const fileName = `${baseName}-${Date.now()}.${ext}`;
    const arrayBuffer = await file.arrayBuffer();

    // Try Supabase Storage first in production (or fallback to local public/ in dev)
    const supabase = getSupabaseAdmin();
    if (process.env.NODE_ENV !== "development" && supabase) {
      await supabase.storage
        .createBucket(BUCKET_NAME, { public: true })
        .catch(() => {});

      const { error } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(fileName, arrayBuffer, {
          contentType: file.type,
          upsert: true,
        });

      if (error) {
        return NextResponse.json(
          { error: `Storage upload failed: ${error.message}` },
          { status: 500 }
        );
      }

      const { data: publicUrlData } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(fileName);

      return NextResponse.json({
        success: true,
        url: publicUrlData.publicUrl,
      });
    }

    if (!fs.existsSync(UPLOAD_DIR)) {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    }
    const targetPath = path.join(UPLOAD_DIR, fileName);
    fs.writeFileSync(targetPath, Buffer.from(arrayBuffer));

    return NextResponse.json({
      success: true,
      url: `/images/posts/${fileName}`,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to upload image." },
      { status: 500 }
    );
  }
}
