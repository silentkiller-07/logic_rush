import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { decryptUserId, SESSION_COOKIE_NAME } from "@/lib/auth";

export const runtime = "nodejs";

export function middleware(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;

  let isAuthorized = false;
  if (token) {
    const userId = decryptUserId(token);
    // User IDs are unique 8-digit numbers
    if (userId && /^\d{8}$/.test(userId)) {
      isAuthorized = true;
    }
  }

  const { pathname } = request.nextUrl;

  // If already logged in, redirect away from the landing/auth pages to levels
  if (isAuthorized && pathname === "/") {
    const levelsUrl = new URL("/levels", request.url);
    return NextResponse.redirect(levelsUrl);
  }

  // Protected paths requiring hero authentication
  const isProtectedPath =
    pathname === "/levels" ||
    pathname.startsWith("/levels/") ||
    pathname === "/play" ||
    pathname.startsWith("/play/") ||
    pathname === "/builder" ||
    pathname.startsWith("/builder/") ||
    pathname === "/profile" ||
    pathname.startsWith("/profile/");

  if (isProtectedPath && !isAuthorized) {
    const loginUrl = new URL("/?auth=login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/levels",
    "/levels/:path*",
    "/play",
    "/play/:path*",
    "/builder",
    "/builder/:path*",
    "/profile",
    "/profile/:path*",
  ],
};
