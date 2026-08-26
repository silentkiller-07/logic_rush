import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getAuthenticatedUser, hashPassword, verifyPassword } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { currentPassword, newPassword } = await req.json();

    if (!newPassword || typeof newPassword !== "string" || !/^\d{6}$/.test(newPassword)) {
      return NextResponse.json(
        { error: "New password must be exactly 6 numeric digits" },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();
    const sessionUser = await getAuthenticatedUser(db);

    if (!sessionUser) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in to change password." },
        { status: 401 }
      );
    }

    const dbUser = await db.collection("users").findOne({ userId: sessionUser.userId });

    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Verify current password if user already has one set
    if (dbUser.password) {
      if (!currentPassword || !verifyPassword(currentPassword, dbUser.password)) {
        return NextResponse.json(
          { error: "Current 6-digit PIN/Password is incorrect" },
          { status: 401 }
        );
      }
    }

    // Update password hash
    const newHashedPassword = hashPassword(newPassword);
    await db.collection("users").updateOne(
      { userId: sessionUser.userId },
      { $set: { password: newHashedPassword } }
    );

    return NextResponse.json({
      success: true,
      message: "Security PIN/Password updated successfully!",
    });
  } catch (error: any) {
    console.error("Error in POST /api/auth/change-password:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
