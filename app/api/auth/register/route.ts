import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/db";
import {
  createSession,
  generateUniqueNumericId,
  hashPassword,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { name, password, avatar } = await req.json();

    if (!name) {
      return NextResponse.json(
        { error: "Username is required" },
        { status: 400 },
      );
    }

    if (
      !password ||
      typeof password !== "string" ||
      !/^\d{6}$/.test(password)
    ) {
      return NextResponse.json(
        { error: "Password must be exactly 6 numeric digits" },
        { status: 400 },
      );
    }

    const trimmedName = name.trim();
    if (trimmedName.length < 3) {
      return NextResponse.json(
        { error: "Username must be at least 3 characters long" },
        { status: 400 },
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
        { status: 400 },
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
        { status: 409 },
      );
    }

    // Generate unique 8-digit numeric ID
    const userId = await generateUniqueNumericId(db);
    const selectedAvatar = avatar || "knight";
    const hashedPassword = hashPassword(password);

    const newUser = {
      userId,
      name: trimmedName,
      password: hashedPassword,
      avatar: selectedAvatar,
      createdAt: new Date(),
    };

    await db.collection("users").insertOne(newUser);

    // Create session (stateless encrypted token)
    const token = await createSession(db, userId);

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
        userId,
        name: trimmedName,
        avatar: selectedAvatar,
      },
    });
  } catch (error: unknown) {
    console.error("Error in POST /api/auth/register:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
