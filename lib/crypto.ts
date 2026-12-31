import crypto from "node:crypto";

const PREFIX = "v1";

function getEncryptionKey(): Buffer | null {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (!secret || secret.length < 16) {
    return null;
  }
  return crypto
    .createHash("sha256")
    .update(`ujala_smtp_v1:${secret}`)
    .digest();
}

export function isEncryptionConfigured(): boolean {
  return getEncryptionKey() !== null;
}

/**
 * Encrypts sensitive configuration values (e.g. SMTP App Password) at rest using AES-256-GCM.
 */
export function encryptSecret(plaintext: string): string {
  const key = getEncryptionKey();
  if (!key) {
    throw new Error("ADMIN_SESSION_SECRET is not configured for encryption.");
  }

  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  return `${PREFIX}:${iv.toString("base64")}:${tag.toString("base64")}:${encrypted.toString("base64")}`;
}

/**
 * Decrypts an AES-256-GCM encrypted secret; returns null if invalid or tampered.
 */
export function decryptSecret(payload: string): string | null {
  const key = getEncryptionKey();
  if (!key || !payload) {
    return null;
  }

  const parts = payload.split(":");
  if (parts.length !== 4 || parts[0] !== PREFIX) {
    return null;
  }

  try {
    const iv = Buffer.from(parts[1], "base64");
    const tag = Buffer.from(parts[2], "base64");
    const encrypted = Buffer.from(parts[3], "base64");

    if (iv.length !== 12 || tag.length !== 16) {
      return null;
    }

    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  } catch {
    return null;
  }
}
