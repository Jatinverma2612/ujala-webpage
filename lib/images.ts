import { Binary, ObjectId } from "mongodb";
import { getDatabase } from "@/lib/mongodb";

const IMAGES_COLLECTION = "product_images";
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB

export type AllowedImageMime = "image/png" | "image/jpeg" | "image/webp";

interface ImageDocument {
  _id?: ObjectId;
  data: Binary;
  contentType: AllowedImageMime;
  size: number;
  createdAt: Date;
}

/**
 * Inspects file magic bytes to allow only PNG, JPEG, and WebP raster images.
 */
export function detectImageMimeType(buffer: Buffer): AllowedImageMime | null {
  if (buffer.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "image/png";
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }

  // WebP: "RIFF" .... "WEBP"
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
}

/**
 * Stores validated image bytes in MongoDB and returns its public API path.
 */
export async function saveUploadedImage(
  buffer: Buffer,
  contentType: AllowedImageMime
): Promise<{ id: string; url: string }> {
  const db = await getDatabase();
  const doc: ImageDocument = {
    data: new Binary(buffer),
    contentType,
    size: buffer.length,
    createdAt: new Date(),
  };

  const res = await db
    .collection<ImageDocument>(IMAGES_COLLECTION)
    .insertOne(doc);
  const id = res.insertedId.toString();

  return {
    id,
    url: `/api/images/${id}`,
  };
}

/**
 * Retrieves an uploaded image buffer by ObjectId from MongoDB.
 */
export async function getUploadedImage(
  id: string
): Promise<{ buffer: Buffer; contentType: AllowedImageMime } | null> {
  if (!ObjectId.isValid(id)) {
    return null;
  }

  const db = await getDatabase();
  const doc = await db
    .collection<ImageDocument>(IMAGES_COLLECTION)
    .findOne({ _id: new ObjectId(id) });

  if (!doc || !doc.data) {
    return null;
  }

  const raw = doc.data.buffer;
  const buffer = Buffer.isBuffer(raw) ? raw : Buffer.from(raw);
  return {
    buffer,
    contentType: doc.contentType,
  };
}
