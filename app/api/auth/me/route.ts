import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/auth";

export async function GET() {
  try {
    const { db } = await connectToDatabase();
    const user = await getAuthenticatedUser(db);
    return NextResponse.json({ user });
  } catch (error: unknown) {
    console.error("Error in GET /api/auth/me:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
