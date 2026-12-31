import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  detectImageMimeType,
  MAX_IMAGE_BYTES,
  saveUploadedImage,
} from "@/lib/images";
import { getMongoClientPromise } from "@/lib/mongodb";

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!getMongoClientPromise()) {
    return NextResponse.json(
      { error: "MongoDB is not configured on the server." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid multipart form data." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Please select an image file to upload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (file.size === 0) {
    return NextResponse.json(
      { error: "Uploaded file is empty." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      { error: "Image size must be 2 MB or less." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // TODO(security): Integrate antivirus/malware scanning when scaling beyond admin-only uploads.
  const detectedMime = detectImageMimeType(buffer);
  if (!detectedMime) {
    return NextResponse.json(
      { error: "Only valid PNG, JPG, or WebP images are allowed." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const saved = await saveUploadedImage(buffer, detectedMime);
    return NextResponse.json(
      { ok: true, id: saved.id, url: saved.url },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to store image in MongoDB." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
