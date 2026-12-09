import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/security";
import { getSupabaseAdmin } from "@/lib/supabase";

const UPLOAD_DIR = path.join(process.cwd(), "public", "images", "posts");
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const BUCKET_NAME = "post-images";
const CLOUDINARY_FOLDER = "bytefixer/posts";
const CLOUDINARY_INCOMING_TRANSFORMATION = "c_limit,w_1600,q_auto:good,f_webp";

interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

function getCloudinaryConfig(): CloudinaryConfig | null {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (cloudName && apiKey && apiSecret) {
    return { cloudName, apiKey, apiSecret };
  }

  const cloudinaryUrl = process.env.CLOUDINARY_URL?.trim();
  if (cloudinaryUrl?.startsWith("cloudinary://")) {
    try {
      const parsed = new URL(cloudinaryUrl);
      if (parsed.hostname && parsed.username && parsed.password) {
        return {
          cloudName: parsed.hostname,
          apiKey: decodeURIComponent(parsed.username),
          apiSecret: decodeURIComponent(parsed.password),
        };
      }
    } catch {
      return null;
    }
  }

  return null;
}

async function sha1Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest("SHA-1", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function withAutoFormat(secureUrl: string): string {
  return secureUrl.replace("/upload/", "/upload/f_auto,q_auto,w_1200/");
}

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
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
        { error: "Only JPG, PNG, WebP, and GIF images are allowed." },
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
    const publicId = `${baseName}-${Date.now()}`;
    const arrayBuffer = await file.arrayBuffer();

    // 1. Prefer Cloudinary when configured (saves Supabase storage & bandwidth)
    const cloudinary = getCloudinaryConfig();
    if (cloudinary) {
      const timestamp = Math.floor(Date.now() / 1000).toString();
      const signaturePayload = `folder=${CLOUDINARY_FOLDER}&public_id=${publicId}&timestamp=${timestamp}&transformation=${CLOUDINARY_INCOMING_TRANSFORMATION}${cloudinary.apiSecret}`;
      const signature = await sha1Hex(signaturePayload);

      const uploadBody = new FormData();
      uploadBody.append(
        "file",
        new Blob([arrayBuffer], { type: file.type }),
        fileName
      );
      uploadBody.append("api_key", cloudinary.apiKey);
      uploadBody.append("timestamp", timestamp);
      uploadBody.append("folder", CLOUDINARY_FOLDER);
      uploadBody.append("public_id", publicId);
      uploadBody.append("transformation", CLOUDINARY_INCOMING_TRANSFORMATION);
      uploadBody.append("signature", signature);

      const cloudRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudinary.cloudName}/image/upload`,
        {
          method: "POST",
          body: uploadBody,
        }
      );

      const cloudData = (await cloudRes.json()) as {
        secure_url?: string;
        error?: { message?: string };
      };

      if (!cloudRes.ok || !cloudData.secure_url) {
        return NextResponse.json(
          {
            error:
              cloudData.error?.message ||
              "Cloudinary image upload failed. Please retry.",
          },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        url: withAutoFormat(cloudData.secure_url),
      });
    }

    // 2. Try Supabase Storage in production (or fallback to local public/ in dev)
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
