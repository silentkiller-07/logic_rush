import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/db";
import { createSession, SESSION_COOKIE_NAME, verifyPassword } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { name, password } = await req.json();

    if (!name) {
      return NextResponse.json(
        { error: "Username is required" },
        { status: 400 },
      );
    }

    if (!password) {
      return NextResponse.json(
        { error: "6-digit Password is required" },
        { status: 400 },
      );
    }

    const trimmedName = name.trim();

    // Validate characters: small letters, hyphens, underscores, dots allowed. No uppercase, no numbers.
    const usernameRegex = /^[a-z\-_\.]+$/;
    if (!usernameRegex.test(trimmedName)) {
      return NextResponse.json(
        {
          error:
            "Username can only contain small letters, hyphens (-), underscores (_), and dots (.)",
        },
        { status: 400 },
      );
    }

    const { db } = await connectToDatabase();

    // Find the user (case-sensitive)
    const user = await db.collection("users").findOne({
      name: trimmedName,
    });

    if (!user) {
      return NextResponse.json(
        {
          error: "Username not found. Please Sign Up to create your character.",
        },
        { status: 404 },
      );
    }

    // Verify 6-digit password (if user record has password)
    if (user.password && !verifyPassword(password, user.password)) {
      return NextResponse.json(
        { error: "Invalid 6-digit PIN/Password" },
        { status: 401 },
      );
    }

    // Create session (stateless encrypted token)
    const token = await createSession(db, user.userId);

    // Set cookie using SESSION_COOKIE_NAME
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return NextResponse.json({
      user: {
        userId: user.userId,
        name: user.name,
        avatar: user.avatar || "knight",
      },
    });
  } catch (error: any) {
    console.error("Error in POST /api/auth/login:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
