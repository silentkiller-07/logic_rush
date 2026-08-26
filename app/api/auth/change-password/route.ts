import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getAuthenticatedUser, hashPassword } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { newPassword } = await req.json();

    if (
      !newPassword ||
      typeof newPassword !== "string" ||
      !/^\d{6}$/.test(newPassword)
    ) {
      return NextResponse.json(
        { error: "New PIN must be exactly 6 numeric digits" },
        { status: 400 },
      );
    }

    const { db } = await connectToDatabase();
    const sessionUser = await getAuthenticatedUser(db);

    if (!sessionUser) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in to change password." },
        { status: 401 },
      );
    }

    // Directly update password hash for authenticated user
    const newHashedPassword = hashPassword(newPassword);
    await db
      .collection("users")
      .updateOne(
        { userId: sessionUser.userId },
        { $set: { password: newHashedPassword } },
      );

    return NextResponse.json({
      success: true,
      message: "Security PIN updated successfully!",
    });
  } catch (error: unknown) {
    console.error("Error in POST /api/auth/change-password:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
