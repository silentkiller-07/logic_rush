import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import crypto from "crypto";

let cachedKey: Buffer | null = null;
const getEncryptionKey = (): Buffer => {
  if (cachedKey) return cachedKey;
  // Use LOGIN_KEY env variable, or fall back to a default secure key
  const secret =
    process.env.ENCRYPTION_KEY || "default_login_key_secret_for_logic_rush";
  cachedKey = crypto.createHash("sha256").update(secret).digest();
  return cachedKey;
};

function decryptUserId(token: string): string | null {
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

export function proxy(request: NextRequest) {
  const cookieName = process.env.LOGIN_KEY || "login_token";
  const token = request.cookies.get(cookieName)?.value;

  let isAuthorized = false;
  if (token) {
    const userId = decryptUserId(token);
    // User IDs are unique 8-digit numbers
    if (userId && /^\d{8}$/.test(userId)) {
      isAuthorized = true;
    }
  }

  const { pathname } = request.nextUrl;

  // Protected paths
  const isProtectedPath =
    pathname === "/levels" ||
    pathname.startsWith("/levels/") ||
    pathname === "/play" ||
    pathname.startsWith("/play/");

  if (isProtectedPath && !isAuthorized) {
    const loginUrl = new URL("/?auth=login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/levels",
    "/levels/:path*",
    "/play",
    "/play/:path*",
  ],
};
