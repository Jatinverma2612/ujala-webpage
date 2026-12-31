import { ObjectId } from "mongodb";
import { getDatabase, getMongoClientPromise } from "@/lib/mongodb";
import {
  type ProductStatus,
  type ShowcaseProduct,
} from "@/lib/default-products";

const COLLECTION = "products";

interface ProductDocument {
  _id?: ObjectId;
  title: string;
  category: string;
  shortDescription: string;
  image: string;
  status: ProductStatus;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProductInput {
  title: string;
  category: string;
  shortDescription: string;
  image: string;
  status: ProductStatus;
  order: number;
}

function mapDocToProduct(doc: ProductDocument): ShowcaseProduct {
  return {
    id: doc._id ? doc._id.toString() : `${doc.title}-${doc.order}`,
    title: doc.title,
    category: doc.category,
    shortDescription: doc.shortDescription,
    image: doc.image,
    status: doc.status,
    order: doc.order,
  };
}

/**
 * Validates and normalizes product payload before saving to MongoDB.
 */
export function validateProductInput(
  raw: Record<string, unknown>
): { ok: true; data: CreateProductInput } | { ok: false; error: string } {
  const title = typeof raw.title === "string" ? raw.title.trim() : "";
  const category =
    typeof raw.category === "string" && raw.category.trim()
      ? raw.category.trim().slice(0, 60)
      : "Showcase";
  const shortDescription =
    typeof raw.shortDescription === "string" ? raw.shortDescription.trim() : "";
  const image = typeof raw.image === "string" ? raw.image.trim() : "";
  const status = raw.status === "draft" ? "draft" : "active";
  const parsedOrder =
    raw.order === undefined || raw.order === null || raw.order === ""
      ? 0
      : Number(raw.order);

  if (title.length < 2 || title.length > 100) {
    return {
      ok: false,
      error: "Product title must be between 2 and 100 characters.",
    };
  }

  if (shortDescription.length < 5 || shortDescription.length > 220) {
    return {
      ok: false,
      error: "Description must be between 5 and 220 characters.",
    };
  }

  if (!isSafeImageUrl(image)) {
    return {
      ok: false,
      error:
        "Image must be a valid https:// URL or a local /images/ path.",
    };
  }

  if (!Number.isInteger(parsedOrder) || parsedOrder < 0 || parsedOrder > 9999) {
    return {
      ok: false,
      error: "Order must be a whole number between 0 and 9999.",
    };
  }

  return {
    ok: true,
    data: {
      title,
      category,
      shortDescription,
      image,
      status,
      order: parsedOrder,
    },
  };
}

function isSafeImageUrl(value: string): boolean {
  if (!value || value.length > 500) return false;
  if (value.startsWith("/images/") && !value.includes("..")) {
    return true;
  }
  if (/^\/api\/images\/[a-f0-9]{24}$/i.test(value)) {
    return true;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Fetches active showcase products for the public storefront from MongoDB.
 */
export async function getActiveProducts(): Promise<ShowcaseProduct[]> {
  if (!getMongoClientPromise()) {
    return [];
  }

  try {
    const db = await getDatabase();
    const docs = await db
      .collection<ProductDocument>(COLLECTION)
      .find({ status: "active" })
      .sort({ order: 1, createdAt: -1 })
      .toArray();

    return docs.map(mapDocToProduct);
  } catch {
    return [];
  }
}

/**
 * Fetches all products (active + draft) for the protected admin view.
 */
export async function getAllProductsAdmin(): Promise<{
  products: ShowcaseProduct[];
  dbConfigured: boolean;
  dbError?: string;
}> {
  if (!getMongoClientPromise()) {
    return {
      products: [],
      dbConfigured: false,
    };
  }

  try {
    const db = await getDatabase();
    const docs = await db
      .collection<ProductDocument>(COLLECTION)
      .find({})
      .sort({ order: 1, createdAt: -1 })
      .toArray();

    return {
      products: docs.map(mapDocToProduct),
      dbConfigured: true,
    };
  } catch {
    return {
      products: [],
      dbConfigured: true,
      dbError: "Unable to connect to MongoDB. Check MONGODB_URI and network access.",
    };
  }
}

/**
 * Creates a new showcase product in MongoDB.
 */
export async function createProduct(
  input: CreateProductInput
): Promise<ShowcaseProduct> {
  const db = await getDatabase();
  const now = new Date();
  const doc: ProductDocument = {
    title: input.title,
    category: input.category,
    shortDescription: input.shortDescription,
    image: input.image,
    status: input.status,
    order: input.order,
    createdAt: now,
    updatedAt: now,
  };

  const res = await db.collection<ProductDocument>(COLLECTION).insertOne(doc);
  return mapDocToProduct({ ...doc, _id: res.insertedId });
}

/**
 * Updates an existing showcase product's title, description, or image.
 */
export async function updateProduct(
  id: string,
  input: Pick<CreateProductInput, "title" | "shortDescription" | "image">
): Promise<ShowcaseProduct | null> {
  if (!ObjectId.isValid(id)) {
    return null;
  }

  const db = await getDatabase();
  const updated = await db
    .collection<ProductDocument>(COLLECTION)
    .findOneAndUpdate(
      { _id: new ObjectId(id) },
      {
        $set: {
          title: input.title,
          shortDescription: input.shortDescription,
          image: input.image,
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" }
    );

  return updated ? mapDocToProduct(updated) : null;
}

/**
 * Deletes a showcase product by ID and cleans up any unreferenced uploaded image.
 */
export async function deleteProduct(id: string): Promise<boolean> {
  if (!ObjectId.isValid(id)) {
    return false;
  }

  const db = await getDatabase();
  const col = db.collection<ProductDocument>(COLLECTION);
  const deleted = await col.findOneAndDelete({ _id: new ObjectId(id) });
  if (!deleted) {
    return false;
  }

  const match = /^\/api\/images\/([a-f0-9]{24})$/i.exec(deleted.image || "");
  if (match) {
    const stillUsed = await col.countDocuments({ image: deleted.image });
    if (stillUsed === 0 && ObjectId.isValid(match[1])) {
      await db
        .collection("product_images")
        .deleteOne({ _id: new ObjectId(match[1]) })
        .catch(() => undefined);
    }
  }

  return true;
}
