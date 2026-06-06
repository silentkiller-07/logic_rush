import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/db";
import { deleteSession } from "@/lib/auth";

export async function POST() {
  try {
    const cookieName = process.env.LOGIN_KEY || "login_token";
    const cookieStore = await cookies();
    const token = cookieStore.get(cookieName)?.value;

    if (token) {
      const { db } = await connectToDatabase();
      await deleteSession(db, token);
    }

    // Clear cookie
    cookieStore.delete(cookieName);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error in POST /api/auth/logout:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
