import crypto from "crypto";
import { Db } from "mongodb";

// Simple and highly secure password hashing using Node's native crypto module (scrypt)
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, originalHash] = storedHash.split(":");
  if (!salt || !originalHash) return false;
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return hash === originalHash;
}

// Generate a random unique ID (e.g. for userId or sessionId)
export function generateUniqueId(prefix: string = "usr"): string {
  return `${prefix}_${crypto.randomBytes(12).toString("hex")}`;
}

// Session management
export async function createSession(db: Db, userId: string): Promise<string> {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // Session valid for 7 days

  await db.collection("sessions").insertOne({
    token,
    userId,
    expiresAt,
    createdAt: new Date(),
  });

  return token;
}

export async function getSessionUser(db: Db, token: string) {
  if (!token) return null;

  const session = await db.collection("sessions").findOne({
    token,
    expiresAt: { $gt: new Date() },
  });

  if (!session) return null;

  const user = await db.collection("users").findOne({ userId: session.userId });
  if (!user) return null;

  return {
    userId: user.userId,
    name: user.name,
    avatar: user.avatar || "knight",
  };
}

export async function deleteSession(db: Db, token: string): Promise<void> {
  if (!token) return;
  await db.collection("sessions").deleteOne({ token });
}
