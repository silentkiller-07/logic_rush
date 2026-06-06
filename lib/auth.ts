import crypto from "crypto";
import { Db } from "mongodb";

// Simple and secure hash helper using Node's crypto
const getEncryptionKey = (): Buffer => {
  // Use LOGIN_KEY env variable, or fall back to a default secure key
  const secret =
    process.env.ENCRYPTION_KEY || "default_login_key_secret_for_logic_rush";
  return crypto.createHash("sha256").update(secret).digest();
};

// Encrypt the userId to use as cookie token
export function encryptUserId(userId: string): string {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);
  let encrypted = cipher.update(userId, "utf8", "hex");
  encrypted += cipher.final("hex");
  return `${iv.toString("hex")}:${encrypted}`;
}

// Decrypt token to retrieve the userId
export function decryptUserId(token: string): string | null {
  try {
    const [ivHex, encryptedHex] = token.split(":");
    if (!ivHex || !encryptedHex) return null;
    const key = getEncryptionKey();
    const iv = Buffer.from(ivHex, "hex");
    const decipher = crypto.createDecipheriv("aes-256-cbc", key, iv);
    let decrypted = decipher.update(encryptedHex, "hex", "utf8");
    decrypted += decipher.final("utf8");
    return decrypted;
  } catch (err) {
    return null;
  }
}

// Generate an 8-digit unique numeric ID
export async function generateUniqueNumericId(db: Db): Promise<string> {
  let attempts = 0;
  while (attempts < 100) {
    const num = Math.floor(10000000 + Math.random() * 90000000).toString();
    const exists = await db.collection("users").findOne({ userId: num });
    if (!exists) {
      return num;
    }
    attempts++;
  }
  return Math.floor(10000000 + Math.random() * 90000000).toString();
}

// Session management (stateless, returning encrypted userId token)
export async function createSession(db: Db, userId: string): Promise<string> {
  return encryptUserId(userId);
}

export async function getSessionUser(db: Db, token: string) {
  if (!token) return null;

  const userId = decryptUserId(token);
  if (!userId) return null;

  const user = await db.collection("users").findOne({ userId });
  if (!user) return null;

  return {
    userId: user.userId,
    name: user.name,
    avatar: user.avatar || "knight",
  };
}

export async function deleteSession(db: Db, token: string): Promise<void> {
  // Stateless token delete is handled via cookie deletion
}
