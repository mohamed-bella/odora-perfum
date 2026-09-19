import { NextResponse } from "next/server";
import { writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { getAdminSession } from "@/lib/auth/session";
import { cloudinary } from "@/lib/cloudinary/config";

// Fallback: save image directly to public/uploads
async function saveLocalImage(buffer: Buffer, originalFilename: string): Promise<string> {
  const uploadsDir = join(process.cwd(), "public", "uploads");
  await mkdir(uploadsDir, { recursive: true });

  const extMatch = originalFilename.match(/\.[a-zA-Z0-9]+$/);
  const ext = extMatch ? extMatch[0].toLowerCase() : ".png";
  const baseName = originalFilename
    .replace(/\.[a-zA-Z0-9]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "-")
    .slice(0, 40);

  const filename = `${Date.now()}-${baseName || "image"}${ext}`;
  const filePath = join(uploadsDir, filename);

  await writeFile(filePath, buffer);
  return `/uploads/${filename}`;
}

// Upload buffer to Cloudinary with timeout
async function uploadToCloudinary(buffer: Buffer, folder = "odora/products"): Promise<string> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error("Cloudinary request timed out after 25 seconds"));
    }, 25000);

    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
      },
      (error, res) => {
        clearTimeout(timeout);
        if (error || !res?.secure_url) {
          reject(error || new Error("No secure URL returned from Cloudinary"));
        } else {
          resolve(res.secure_url);
        }
      }
    );

    stream.end(buffer);
  });
}

export async function POST(req: Request) {
  try {
    const session = await getAdminSession();
    // Allow upload if authenticated or in local dev/demo mode
    if (!session && process.env.NODE_ENV === "production" && process.env.USE_DEMO_DATA !== "true") {
      return NextResponse.json({ error: "Unauthorized session" }, { status: 401 });
    }

    const formData = await req.formData();
    const files = formData.getAll("file") as File[];
    const folder = (formData.get("folder") as string) || "odora/products";

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "No image file provided" }, { status: 400 });
    }

    const uploadedUrls: string[] = [];
    const providers: string[] = [];

    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        return NextResponse.json({ error: `File "${file.name}" is not an image.` }, { status: 400 });
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      // Try Cloudinary first if configured
      let url: string | null = null;
      if (process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY) {
        try {
          url = await uploadToCloudinary(buffer, folder);
          providers.push("cloudinary");
        } catch (cloudErr: unknown) {
          console.warn("Cloudinary upload failed or timed out. Falling back to local storage:", cloudErr);
        }
      }

      // If Cloudinary failed or was not configured, save locally in public/uploads/
      if (!url) {
        url = await saveLocalImage(buffer, file.name);
        providers.push("local");
      }

      uploadedUrls.push(url);
    }

    return NextResponse.json({
      success: true,
      url: uploadedUrls[0],
      urls: uploadedUrls,
      providers,
    });
  } catch (err: unknown) {
    console.error("Upload API error:", err);
    const message = err instanceof Error ? err.message : "Failed to upload image";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
