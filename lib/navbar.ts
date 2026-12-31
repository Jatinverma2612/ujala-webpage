import { ObjectId } from "mongodb";
import { getDatabase, getMongoClientPromise } from "@/lib/mongodb";

const NAVBAR_COLLECTION = "navbar_links";
const NAVBAR_SETTINGS_COLLECTION = "navbar_settings";

export interface NavbarLinkItem {
  id: string;
  label: string;
  href: string;
  order: number;
  isDefaultActive: boolean;
  active: boolean;
}

export const DEFAULT_NAVBAR_LINKS: Omit<NavbarLinkItem, "id">[] = [
  { label: "Home", href: "#home", order: 1, isDefaultActive: true, active: true },
  { label: "About Us", href: "#about", order: 2, isDefaultActive: false, active: true },
  { label: "Products", href: "#products", order: 3, isDefaultActive: false, active: true },
  { label: "Applications", href: "#applications", order: 4, isDefaultActive: false, active: true },
  { label: "Support", href: "#support", order: 5, isDefaultActive: false, active: true },
  { label: "Contact", href: "#contact", order: 6, isDefaultActive: false, active: true },
];

interface NavbarLinkDocument {
  _id?: ObjectId;
  label: string;
  href: string;
  order: number;
  isDefaultActive: boolean;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface NavbarLinkInput {
  label: string;
  href: string;
  order: number;
  isDefaultActive: boolean;
  active: boolean;
}

function fallbackNavbarLinks(): NavbarLinkItem[] {
  return DEFAULT_NAVBAR_LINKS.map((item, idx) => ({
    ...item,
    id: `default-nav-${idx + 1}`,
  }));
}

function mapNavbarDoc(doc: NavbarLinkDocument): NavbarLinkItem {
  return {
    id: doc._id ? doc._id.toString() : doc.label,
    label: doc.label,
    href: doc.href,
    order: doc.order,
    isDefaultActive: Boolean(doc.isDefaultActive),
    active: Boolean(doc.active),
  };
}

export function isSafeNavHref(href: string): boolean {
  if (!href || href.length > 300 || /\s/.test(href)) {
    return false;
  }
  if (/^#[a-zA-Z0-9_-]+$/.test(href)) {
    return true;
  }
  if (href.startsWith("/") && !href.startsWith("//") && !href.includes("..")) {
    return true;
  }
  try {
    const parsed = new URL(href);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Validates and normalizes a navbar link payload before saving to MongoDB.
 */
export function validateNavbarLinkInput(
  raw: Record<string, unknown>
): { ok: true; data: NavbarLinkInput } | { ok: false; error: string } {
  const label = typeof raw.label === "string" ? raw.label.trim() : "";
  const href = typeof raw.href === "string" ? raw.href.trim() : "";
  const parsedOrder =
    raw.order === undefined || raw.order === null || raw.order === ""
      ? 1
      : Number(raw.order);
  const active = raw.active === undefined ? true : Boolean(raw.active);
  const isDefaultActive = Boolean(raw.isDefaultActive);

  if (label.length < 1 || label.length > 40) {
    return {
      ok: false,
      error: "Tag label must be between 1 and 40 characters.",
    };
  }

  if (!isSafeNavHref(href)) {
    return {
      ok: false,
      error:
        "Link must be a section (#about), relative path (/page), or https:// URL.",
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
      label,
      href,
      order: parsedOrder,
      isDefaultActive,
      active,
    },
  };
}

async function ensureDefaultNavbarInitialized(): Promise<void> {
  const db = await getDatabase();
  const settingsCol = db.collection<{ key: string; value: boolean; updatedAt: Date }>(
    NAVBAR_SETTINGS_COLLECTION
  );
  const marker = await settingsCol.findOne({ key: "navbar_initialized" });
  if (marker?.value) {
    return;
  }

  const col = db.collection<NavbarLinkDocument>(NAVBAR_COLLECTION);
  const count = await col.countDocuments();
  if (count === 0) {
    const now = new Date();
    await col.insertMany(
      DEFAULT_NAVBAR_LINKS.map((item) => ({
        ...item,
        createdAt: now,
        updatedAt: now,
      }))
    );
  }

  await settingsCol.updateOne(
    { key: "navbar_initialized" },
    { $set: { key: "navbar_initialized", value: true, updatedAt: new Date() } },
    { upsert: true }
  );
}

/**
 * Fetches active navbar tags sorted by display order for the storefront header.
 */
export async function getActiveNavbarLinks(): Promise<NavbarLinkItem[]> {
  if (!getMongoClientPromise()) {
    return fallbackNavbarLinks();
  }

  try {
    await ensureDefaultNavbarInitialized();
    const db = await getDatabase();
    const docs = await db
      .collection<NavbarLinkDocument>(NAVBAR_COLLECTION)
      .find({ active: true })
      .sort({ order: 1, createdAt: 1 })
      .toArray();

    return docs.map(mapNavbarDoc);
  } catch {
    return fallbackNavbarLinks();
  }
}

/**
 * Fetches all navbar tags (active + hidden) for the admin manager.
 */
export async function getAllNavbarLinksAdmin(): Promise<{
  links: NavbarLinkItem[];
  dbConfigured: boolean;
  dbError?: string;
}> {
  if (!getMongoClientPromise()) {
    return { links: [], dbConfigured: false };
  }

  try {
    await ensureDefaultNavbarInitialized();
    const db = await getDatabase();
    const docs = await db
      .collection<NavbarLinkDocument>(NAVBAR_COLLECTION)
      .find({})
      .sort({ order: 1, createdAt: 1 })
      .toArray();

    return {
      links: docs.map(mapNavbarDoc),
      dbConfigured: true,
    };
  } catch {
    return {
      links: [],
      dbConfigured: true,
      dbError: "Unable to connect to MongoDB. Check MONGODB_URI and network access.",
    };
  }
}

export async function createNavbarLink(
  input: NavbarLinkInput
): Promise<NavbarLinkItem> {
  const db = await getDatabase();
  const now = new Date();
  const doc: NavbarLinkDocument = {
    label: input.label,
    href: input.href,
    order: input.order,
    isDefaultActive: input.isDefaultActive,
    active: input.active,
    createdAt: now,
    updatedAt: now,
  };

  const res = await db.collection<NavbarLinkDocument>(NAVBAR_COLLECTION).insertOne(doc);
  return mapNavbarDoc({ ...doc, _id: res.insertedId });
}

export async function updateNavbarLink(
  id: string,
  patch: Partial<NavbarLinkInput>
): Promise<NavbarLinkItem | null> {
  if (!ObjectId.isValid(id)) {
    return null;
  }

  const updateFields: Partial<NavbarLinkDocument> = { updatedAt: new Date() };
  if (patch.label !== undefined) updateFields.label = patch.label;
  if (patch.href !== undefined) updateFields.href = patch.href;
  if (patch.order !== undefined) updateFields.order = patch.order;
  if (patch.active !== undefined) updateFields.active = patch.active;
  if (patch.isDefaultActive !== undefined) {
    updateFields.isDefaultActive = patch.isDefaultActive;
  }

  const db = await getDatabase();
  const updated = await db
    .collection<NavbarLinkDocument>(NAVBAR_COLLECTION)
    .findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateFields },
      { returnDocument: "after" }
    );

  return updated ? mapNavbarDoc(updated) : null;
}

export async function deleteNavbarLink(id: string): Promise<boolean> {
  if (!ObjectId.isValid(id)) {
    return false;
  }

  const db = await getDatabase();
  const res = await db
    .collection<NavbarLinkDocument>(NAVBAR_COLLECTION)
    .deleteOne({ _id: new ObjectId(id) });

  return res.deletedCount === 1;
}
