import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("quest_session")?.value;

    if (!token) {
      return NextResponse.json({ user: null });
    }

    const { db } = await connectToDatabase();
    const user = await getSessionUser(db, token);

    return NextResponse.json({ user });
  } catch (error: any) {
    console.error("Error in GET /api/auth/me:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
