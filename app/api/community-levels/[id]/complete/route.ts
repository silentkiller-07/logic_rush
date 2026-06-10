import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/auth";
import { recordCompletion } from "@/lib/stats";
import { ObjectId } from "mongodb";

// POST /api/community-levels/[id]/complete - Record level completion
export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { db } = await connectToDatabase();
    const user = await getAuthenticatedUser(db);
    
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    let queryId: ObjectId;
    try {
      queryId = new ObjectId(id);
    } catch {
      return NextResponse.json({ error: "Invalid level ID format" }, { status: 400 });
    }
    
    const level = await db.collection("community_levels").findOne({ _id: queryId });
    if (!level) {
      return NextResponse.json({ error: "Level not found" }, { status: 404 });
    }
    
    await recordCompletion(db, user.userId, id);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error in POST /api/community-levels/[id]/complete:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
