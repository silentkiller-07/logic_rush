import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { ObjectId } from "mongodb";

// POST /api/community-levels/[id]/play - Increment level play count
export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { db } = await connectToDatabase();
    
    let queryId: ObjectId;
    try {
      queryId = new ObjectId(id);
    } catch {
      return NextResponse.json({ error: "Invalid level ID format" }, { status: 400 });
    }
    
    const result = await db.collection("community_levels").updateOne(
      { _id: queryId },
      { $inc: { playCount: 1 } }
    );
    
    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Level not found" }, { status: 404 });
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error in POST /api/community-levels/[id]/play:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
