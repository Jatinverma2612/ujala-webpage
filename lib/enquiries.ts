import { ObjectId } from "mongodb";
import { getDatabase, getMongoClientPromise } from "@/lib/mongodb";

const ENQUIRIES_COLLECTION = "enquiries";
const ENQUIRY_TYPES_COLLECTION = "enquiry_types";
const SETTINGS_COLLECTION = "enquiry_settings";

export const ENQUIRY_STATUSES = ["new", "in_progress", "resolved"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export interface EnquiryItem {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  enquiryType: string;
  message: string;
  status: EnquiryStatus;
  emailSent: boolean;
  emailError?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EnquiryTypeOption {
  id: string;
  label: string;
  order: number;
  active: boolean;
}

export const DEFAULT_ENQUIRY_TYPES: Omit<EnquiryTypeOption, "id">[] = [
  { label: "Product Enquiry", order: 1, active: true },
  { label: "Dealership / Partnership", order: 2, active: true },
  { label: "Technical Support", order: 3, active: true },
  { label: "Other", order: 4, active: true },
];

interface EnquiryDocument {
  _id?: ObjectId;
  name: string;
  phone: string;
  email: string;
  city: string;
  enquiryType: string;
  message: string;
  status: EnquiryStatus;
  emailSent: boolean;
  emailError?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface EnquiryTypeDocument {
  _id?: ObjectId;
  label: string;
  order: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface EnquirySettingDocument {
  _id?: ObjectId;
  key: string;
  email?: string;
  value?: boolean;
  updatedAt: Date;
}

export interface CreateEnquiryInput {
  name: string;
  phone: string;
  email: string;
  city: string;
  enquiryType: string;
  message: string;
}

export interface EnquiryTypeInput {
  label: string;
  order: number;
  active: boolean;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function fallbackEnquiryTypes(): EnquiryTypeOption[] {
  return DEFAULT_ENQUIRY_TYPES.map((item, idx) => ({
    ...item,
    id: `default-type-${idx + 1}`,
  }));
}

function mapEnquiryDoc(doc: EnquiryDocument): EnquiryItem {
  return {
    id: doc._id ? doc._id.toString() : "",
    name: doc.name,
    phone: doc.phone,
    email: doc.email,
    city: doc.city,
    enquiryType: doc.enquiryType,
    message: doc.message,
    status: ENQUIRY_STATUSES.includes(doc.status) ? doc.status : "new",
    emailSent: Boolean(doc.emailSent),
    emailError: doc.emailError,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

function mapEnquiryTypeDoc(doc: EnquiryTypeDocument): EnquiryTypeOption {
  return {
    id: doc._id ? doc._id.toString() : doc.label,
    label: doc.label,
    order: doc.order,
    active: Boolean(doc.active),
  };
}

export function isValidEnquiryStatus(value: unknown): value is EnquiryStatus {
  return (
    typeof value === "string" &&
    ENQUIRY_STATUSES.includes(value as EnquiryStatus)
  );
}

/**
 * Validates and normalizes incoming customer enquiry payload.
 */
export function validateEnquiryInput(
  raw: Record<string, unknown>,
  allowedTypes: EnquiryTypeOption[]
): { ok: true; data: CreateEnquiryInput } | { ok: false; error: string } {
  const name = typeof raw.name === "string" ? raw.name.trim() : "";
  const phone = typeof raw.phone === "string" ? raw.phone.trim() : "";
  const email =
    typeof raw.email === "string" ? raw.email.trim().toLowerCase() : "";
  const city = typeof raw.city === "string" ? raw.city.trim() : "";
  const enquiryType =
    typeof raw.enquiryType === "string" ? raw.enquiryType.trim() : "";
  const message = typeof raw.message === "string" ? raw.message.trim() : "";

  if (name.length < 2 || name.length > 80) {
    return { ok: false, error: "Full name must be between 2 and 80 characters." };
  }

  if (!/^[+\d\s()-]{7,20}$/.test(phone)) {
    return { ok: false, error: "Please enter a valid phone number." };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
    return { ok: false, error: "Please enter a valid email address." };
  }

  if (city.length > 80) {
    return { ok: false, error: "City / State cannot exceed 80 characters." };
  }

  if (enquiryType.length < 2 || enquiryType.length > 60) {
    return { ok: false, error: "Please select a valid enquiry type." };
  }

  if (
    allowedTypes.length > 0 &&
    !allowedTypes.some((item) => item.label === enquiryType)
  ) {
    return { ok: false, error: "Selected enquiry type is not available." };
  }

  if (message.length > 1000) {
    return { ok: false, error: "Message cannot exceed 1000 characters." };
  }

  return {
    ok: true,
    data: { name, phone, email, city, enquiryType, message },
  };
}

/**
 * Validates and normalizes enquiry type dropdown options.
 */
export function validateEnquiryTypeInput(
  raw: Record<string, unknown>
): { ok: true; data: EnquiryTypeInput } | { ok: false; error: string } {
  const label = typeof raw.label === "string" ? raw.label.trim() : "";
  const parsedOrder =
    raw.order === undefined || raw.order === null || raw.order === ""
      ? 1
      : Number(raw.order);
  const active = raw.active === undefined ? true : Boolean(raw.active);

  if (label.length < 2 || label.length > 60) {
    return {
      ok: false,
      error: "Enquiry type label must be between 2 and 60 characters.",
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
    data: { label, order: parsedOrder, active },
  };
}

async function ensureDefaultTypesInitialized(): Promise<void> {
  const db = await getDatabase();
  const settingsCol = db.collection<EnquirySettingDocument>(SETTINGS_COLLECTION);
  const marker = await settingsCol.findOne({ key: "types_initialized" });
  if (marker?.value) {
    return;
  }

  const typesCol = db.collection<EnquiryTypeDocument>(ENQUIRY_TYPES_COLLECTION);
  const count = await typesCol.countDocuments();
  if (count === 0) {
    const now = new Date();
    await typesCol.insertMany(
      DEFAULT_ENQUIRY_TYPES.map((item) => ({
        ...item,
        createdAt: now,
        updatedAt: now,
      }))
    );
  }

  await settingsCol.updateOne(
    { key: "types_initialized" },
    { $set: { key: "types_initialized", value: true, updatedAt: new Date() } },
    { upsert: true }
  );
}

/**
 * Fetches active enquiry type options for the public ContactModal dropdown.
 */
export async function getActiveEnquiryTypes(): Promise<EnquiryTypeOption[]> {
  if (!getMongoClientPromise()) {
    return fallbackEnquiryTypes();
  }

  try {
    await ensureDefaultTypesInitialized();
    const db = await getDatabase();
    const docs = await db
      .collection<EnquiryTypeDocument>(ENQUIRY_TYPES_COLLECTION)
      .find({ active: true })
      .sort({ order: 1, createdAt: 1 })
      .toArray();

    return docs.map(mapEnquiryTypeDoc);
  } catch {
    return fallbackEnquiryTypes();
  }
}

/**
 * Fetches all enquiry types (active + inactive) for the admin manager.
 */
export async function getAllEnquiryTypesAdmin(): Promise<{
  types: EnquiryTypeOption[];
  dbConfigured: boolean;
  dbError?: string;
}> {
  if (!getMongoClientPromise()) {
    return { types: [], dbConfigured: false };
  }

  try {
    await ensureDefaultTypesInitialized();
    const db = await getDatabase();
    const docs = await db
      .collection<EnquiryTypeDocument>(ENQUIRY_TYPES_COLLECTION)
      .find({})
      .sort({ order: 1, createdAt: 1 })
      .toArray();

    return {
      types: docs.map(mapEnquiryTypeDoc),
      dbConfigured: true,
    };
  } catch {
    return {
      types: [],
      dbConfigured: true,
      dbError: "Unable to connect to MongoDB. Check MONGODB_URI and network access.",
    };
  }
}

export async function getNotificationEmailSetting(): Promise<string> {
  if (!getMongoClientPromise()) {
    return "";
  }
  try {
    const db = await getDatabase();
    const doc = await db
      .collection<EnquirySettingDocument>(SETTINGS_COLLECTION)
      .findOne({ key: "notification_email" });
    return typeof doc?.email === "string" ? doc.email : "";
  } catch {
    return "";
  }
}

export async function getEffectiveOwnerEmail(): Promise<string> {
  const fromDb = await getNotificationEmailSetting();
  if (fromDb) return fromDb;
  return process.env.OWNER_NOTIFICATION_EMAIL?.trim() || "";
}

export async function saveNotificationEmailSetting(
  rawEmail: string
): Promise<{ ok: true; email: string } | { ok: false; error: string }> {
  const email = rawEmail.trim().toLowerCase();
  if (email.length > 0) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
      return { ok: false, error: "Please enter a valid email address." };
    }
  }

  const db = await getDatabase();
  await db.collection<EnquirySettingDocument>(SETTINGS_COLLECTION).updateOne(
    { key: "notification_email" },
    { $set: { key: "notification_email", email, updatedAt: new Date() } },
    { upsert: true }
  );

  return { ok: true, email };
}

/**
 * Seeds the 4 default enquiry types into MongoDB only when the collection is empty.
 */
export async function seedDefaultEnquiryTypesIfEmpty(): Promise<{
  insertedCount: number;
  alreadyPopulated: boolean;
}> {
  const db = await getDatabase();
  const col = db.collection<EnquiryTypeDocument>(ENQUIRY_TYPES_COLLECTION);
  const existing = await col.countDocuments();
  if (existing > 0) {
    return { insertedCount: 0, alreadyPopulated: true };
  }

  const now = new Date();
  const docs: EnquiryTypeDocument[] = DEFAULT_ENQUIRY_TYPES.map((item) => ({
    ...item,
    createdAt: now,
    updatedAt: now,
  }));

  const result = await col.insertMany(docs);
  return { insertedCount: result.insertedCount, alreadyPopulated: false };
}

export async function createEnquiryType(
  input: EnquiryTypeInput
): Promise<EnquiryTypeOption> {
  const db = await getDatabase();
  const col = db.collection<EnquiryTypeDocument>(ENQUIRY_TYPES_COLLECTION);

  const duplicate = await col.findOne({
    label: { $regex: new RegExp(`^${escapeRegex(input.label)}$`, "i") },
  });
  if (duplicate) {
    throw new Error("DUPLICATE_LABEL");
  }

  const now = new Date();
  const doc: EnquiryTypeDocument = {
    label: input.label,
    order: input.order,
    active: input.active,
    createdAt: now,
    updatedAt: now,
  };

  const res = await col.insertOne(doc);
  return mapEnquiryTypeDoc({ ...doc, _id: res.insertedId });
}

export async function updateEnquiryType(
  id: string,
  patch: Partial<EnquiryTypeInput>
): Promise<EnquiryTypeOption | null> {
  if (!ObjectId.isValid(id)) {
    return null;
  }

  const db = await getDatabase();
  const col = db.collection<EnquiryTypeDocument>(ENQUIRY_TYPES_COLLECTION);
  const objectId = new ObjectId(id);

  if (patch.label !== undefined) {
    const duplicate = await col.findOne({
      _id: { $ne: objectId },
      label: { $regex: new RegExp(`^${escapeRegex(patch.label)}$`, "i") },
    });
    if (duplicate) {
      throw new Error("DUPLICATE_LABEL");
    }
  }

  const updateFields: Partial<EnquiryTypeDocument> = { updatedAt: new Date() };
  if (patch.label !== undefined) updateFields.label = patch.label;
  if (patch.order !== undefined) updateFields.order = patch.order;
  if (patch.active !== undefined) updateFields.active = patch.active;

  const updated = await col.findOneAndUpdate(
    { _id: objectId },
    { $set: updateFields },
    { returnDocument: "after" }
  );

  return updated ? mapEnquiryTypeDoc(updated) : null;
}

export async function deleteEnquiryType(id: string): Promise<boolean> {
  if (!ObjectId.isValid(id)) {
    return false;
  }
  const db = await getDatabase();
  const res = await db
    .collection<EnquiryTypeDocument>(ENQUIRY_TYPES_COLLECTION)
    .deleteOne({ _id: new ObjectId(id) });

  return res.deletedCount === 1;
}

export async function createEnquiry(
  input: CreateEnquiryInput
): Promise<EnquiryItem> {
  const db = await getDatabase();
  const now = new Date();
  const doc: EnquiryDocument = {
    name: input.name,
    phone: input.phone,
    email: input.email,
    city: input.city,
    enquiryType: input.enquiryType,
    message: input.message,
    status: "new",
    emailSent: false,
    createdAt: now,
    updatedAt: now,
  };

  const res = await db.collection<EnquiryDocument>(ENQUIRIES_COLLECTION).insertOne(doc);
  return mapEnquiryDoc({ ...doc, _id: res.insertedId });
}

export async function updateEnquiryEmailResult(
  id: string,
  emailSent: boolean,
  emailError?: string
): Promise<void> {
  if (!ObjectId.isValid(id)) return;
  const db = await getDatabase();
  const update: {
    $set: Partial<EnquiryDocument>;
    $unset?: Record<string, "" | 1>;
  } = {
    $set: {
      emailSent,
      updatedAt: new Date(),
      ...(emailError ? { emailError: emailError.slice(0, 180) } : {}),
    },
  };
  if (emailSent) {
    update.$unset = { emailError: "" };
  }

  await db
    .collection<EnquiryDocument>(ENQUIRIES_COLLECTION)
    .updateOne({ _id: new ObjectId(id) }, update);
}

export async function getAllEnquiriesAdmin(): Promise<{
  enquiries: EnquiryItem[];
  dbConfigured: boolean;
  dbError?: string;
}> {
  if (!getMongoClientPromise()) {
    return { enquiries: [], dbConfigured: false };
  }

  try {
    const db = await getDatabase();
    const docs = await db
      .collection<EnquiryDocument>(ENQUIRIES_COLLECTION)
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return {
      enquiries: docs.map(mapEnquiryDoc),
      dbConfigured: true,
    };
  } catch {
    return {
      enquiries: [],
      dbConfigured: true,
      dbError: "Unable to connect to MongoDB. Check MONGODB_URI and network access.",
    };
  }
}

export async function updateEnquiryStatus(
  id: string,
  status: EnquiryStatus
): Promise<EnquiryItem | null> {
  if (!ObjectId.isValid(id)) {
    return null;
  }

  const db = await getDatabase();
  const updated = await db
    .collection<EnquiryDocument>(ENQUIRIES_COLLECTION)
    .findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { status, updatedAt: new Date() } },
      { returnDocument: "after" }
    );

  return updated ? mapEnquiryDoc(updated) : null;
}

export async function deleteEnquiry(id: string): Promise<boolean> {
  if (!ObjectId.isValid(id)) {
    return false;
  }
  const db = await getDatabase();
  const res = await db
    .collection<EnquiryDocument>(ENQUIRIES_COLLECTION)
    .deleteOne({ _id: new ObjectId(id) });

  return res.deletedCount === 1;
}
