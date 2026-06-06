import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/db";
import { createSession, generateUniqueNumericId } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { name, avatar } = await req.json();

    if (!name) {
      return NextResponse.json(
        { error: "Username is required" },
        { status: 400 }
      );
    }

    const trimmedName = name.trim();
    if (trimmedName.length < 3) {
      return NextResponse.json(
        { error: "Username must be at least 3 characters long" },
        { status: 400 }
      );
    }

    // Validate characters: small letters, hyphens, underscores, dots allowed. No uppercase, no numbers.
    const usernameRegex = /^[a-z\-_\.]+$/;
    if (!usernameRegex.test(trimmedName)) {
      return NextResponse.json(
        {
          error:
            "Username can only contain small letters, hyphens (-), underscores (_), and dots (.)",
        },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();

    // Check if username already exists
    const existingUser = await db.collection("users").findOne({
      name: trimmedName,
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Username is already taken" },
        { status: 409 }
      );
    }

    // Generate unique 8-digit numeric ID
    const userId = await generateUniqueNumericId(db);
    const selectedAvatar = avatar || "knight";

    const newUser = {
      userId,
      name: trimmedName,
      avatar: selectedAvatar,
      createdAt: new Date(),
    };

    await db.collection("users").insertOne(newUser);

    // Create session (stateless encrypted token)
    const token = await createSession(db, userId);

    // Set cookie using LOGIN_KEY name or fallback
    const cookieName = process.env.LOGIN_KEY || "login_token";
    const cookieStore = await cookies();
    cookieStore.set(cookieName, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return NextResponse.json({
      user: {
        userId,
        name: trimmedName,
        avatar: selectedAvatar,
      },
    });
  } catch (error: any) {
    console.error("Error in POST /api/auth/register:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
