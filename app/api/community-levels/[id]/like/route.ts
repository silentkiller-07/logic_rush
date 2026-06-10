import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/auth";
import { ObjectId } from "mongodb";

// POST /api/community-levels/[id]/like - Toggle like/unlike for a level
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
    
    const likedBy = level.likedBy || [];
    const hasLiked = likedBy.includes(user.userId);
    
    let updateDoc;
    if (hasLiked) {
      // Unlike: remove userId from array and decrement count
      updateDoc = {
        $pull: { likedBy: user.userId },
        $inc: { likeCount: -1 }
      };
    } else {
      // Like: add userId to array and increment count
      updateDoc = {
        $addToSet: { likedBy: user.userId },
        $inc: { likeCount: 1 }
      };
    }
    
    await db.collection("community_levels").updateOne({ _id: queryId }, updateDoc);
    
    const updatedLevel = await db.collection("community_levels").findOne({ _id: queryId });
    
    return NextResponse.json({
      success: true,
      hasLiked: !hasLiked,
      likeCount: updatedLevel!.likeCount || 0
    });
  } catch (error) {
    console.error("Error in POST /api/community-levels/[id]/like:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
