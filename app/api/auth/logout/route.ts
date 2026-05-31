import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/db";
import { deleteSession } from "@/lib/auth";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("quest_session")?.value;

    if (token) {
      const { db } = await connectToDatabase();
      await deleteSession(db, token);
    }

    // Clear cookie
    cookieStore.delete("quest_session");

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error in POST /api/auth/logout:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
