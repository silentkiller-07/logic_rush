import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/db";
import { createSession, SESSION_COOKIE_NAME, verifyPassword } from "@/lib/auth";
import { permanentlyDeleteUser } from "@/lib/cleanup";

export async function POST(req: NextRequest) {
  try {
    const { name, password, reactivate, permanentDelete } = await req.json();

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

    let wasRestored = false;

    // Check if account is in DEACTIVATED or soft-deleted state
    if (user.status === "DEACTIVATED" || user.isDeleted) {
      const now = new Date();
      const permanentDeleteAt = user.permanentDeleteAt
        ? new Date(user.permanentDeleteAt)
        : now;

      if (permanentDeleteAt <= now) {
        return NextResponse.json(
          { error: "This account has been permanently deleted." },
          { status: 410 },
        );
      }

      // If user chooses immediate permanent deletion from the reactivation prompt
      if (permanentDelete) {
        await permanentlyDeleteUser(db, user.userId);
        return NextResponse.json({
          permanentlyDeleted: true,
          message: "Your account has been permanently deleted.",
        });
      }

      // If user has not confirmed reactivation, ask for confirmation
      if (!reactivate) {
        return NextResponse.json({
          isDeactivated: true,
          deactivatedAt: user.deactivatedAt,
          permanentDeleteAt: user.permanentDeleteAt,
          message:
            "Your account is currently deactivated. Would you like to reactivate or permanently delete it?",
        });
      }

      // Reactivate account upon explicit user confirmation
      await db.collection("users").updateOne(
        { userId: user.userId },
        {
          $set: { status: "ACTIVE", isDeleted: false },
          $unset: {
            deactivatedAt: "",
            permanentDeleteAt: "",
            deletedAt: "",
          },
        },
      );

      // Restore community levels and stats visibility
      await db
        .collection("community_levels")
        .updateMany(
          { userId: user.userId },
          { $unset: { creatorIsDeleted: "" } },
        );

      await db
        .collection("creator_stats")
        .updateOne({ userId: user.userId }, { $unset: { isDeleted: "" } });

      wasRestored = true;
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
      restored: wasRestored,
      message: wasRestored
        ? "Welcome back! Your account has been fully restored."
        : undefined,
    });
  } catch (error: unknown) {
    console.error("Error in POST /api/auth/login:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
