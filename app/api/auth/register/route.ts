import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/db";
import { hashPassword, createSession, generateUniqueId } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { name, password, avatar } = await req.json();

    if (!name || !password) {
      return NextResponse.json(
        { error: "Username and password are required" },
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

    if (password.length < 4) {
      return NextResponse.json(
        { error: "Password must be at least 4 characters long" },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();

    // Check if username already exists (case-insensitive search)
    const existingUser = await db.collection("users").findOne({
      name: { $regex: new RegExp(`^${trimmedName}$`, "i") },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Username is already taken" },
        { status: 409 }
      );
    }

    // Generate unique ID
    const userId = generateUniqueId("usr");
    const passwordHash = hashPassword(password);
    const selectedAvatar = avatar || "knight";

    const newUser = {
      userId,
      name: trimmedName,
      passwordHash,
      avatar: selectedAvatar,
      createdAt: new Date(),
    };

    await db.collection("users").insertOne(newUser);

    // Create session
    const token = await createSession(db, userId);

    // Set cookie
    const cookieStore = await cookies();
    cookieStore.set("quest_session", token, {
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
