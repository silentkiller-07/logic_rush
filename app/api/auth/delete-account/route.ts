import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/db";
import { getAuthenticatedUser, verifyPassword, SESSION_COOKIE_NAME } from "@/lib/auth";
import { permanentlyDeleteUser } from "@/lib/cleanup";

export async function POST(req: NextRequest) {
  try {
    const { db } = await connectToDatabase();
    const sessionUser = await getAuthenticatedUser(db);

    if (!sessionUser) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in to delete your account." },
        { status: 401 }
      );
    }

    const { pin, permanent } = await req.json();

    if (!pin || typeof pin !== "string" || !/^\d{6}$/.test(pin)) {
      return NextResponse.json(
        { error: "Security PIN must be exactly 6 numeric digits" },
        { status: 400 }
      );
    }

    // Fetch user from DB to check password hash
    const userDoc = await db.collection("users").findOne({ userId: sessionUser.userId });
    if (!userDoc) {
      return NextResponse.json({ error: "User record not found" }, { status: 404 });
    }

    if (userDoc.password && !verifyPassword(pin, userDoc.password)) {
      return NextResponse.json(
        { error: "Invalid Security PIN. Deletion cancelled." },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();

    if (permanent) {
      // Immediate permanent delete
      await permanentlyDeleteUser(db, sessionUser.userId);

      // Clear session cookie
      cookieStore.delete({
        name: SESSION_COOKIE_NAME,
        path: "/",
      });

      return NextResponse.json({
        success: true,
        permanent: true,
        message: "Your account and all associated data have been permanently deleted.",
      });
    } else {
      // 7-day soft delete
      const now = new Date();
      const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
      const permanentDeleteAt = new Date(now.getTime() + SEVEN_DAYS_MS);

      // Mark user as DEACTIVATED
      await db.collection("users").updateOne(
        { userId: sessionUser.userId },
        {
          $set: {
            status: "DEACTIVATED",
            isDeleted: false,
            deactivatedAt: now,
            permanentDeleteAt,
          },
        }
      );

      // Hide custom community levels and stats
      await db.collection("community_levels").updateMany(
        { userId: sessionUser.userId },
        { $set: { creatorIsDeleted: true } }
      );

      await db.collection("creator_stats").updateOne(
        { userId: sessionUser.userId },
        { $set: { isDeleted: true } }
      );

      // Clear session cookie
      cookieStore.delete({
        name: SESSION_COOKIE_NAME,
        path: "/",
      });

      return NextResponse.json({
        success: true,
        permanent: false,
        message: "Your account has been deactivated. You have 7 days to log back in to restore your account.",
      });
    }
  } catch (error: unknown) {
    console.error("Error in POST /api/auth/delete-account:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
