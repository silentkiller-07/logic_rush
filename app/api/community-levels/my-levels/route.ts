import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/auth";

// GET /api/community-levels/my-levels - Fetch current user's levels (drafts & published)
export async function GET() {
  try {
    const { db } = await connectToDatabase();
    const user = await getAuthenticatedUser(db);
    
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    // Fetch levels belonging to this user
    const levelsCursor = db
      .collection("community_levels")
      .find({ userId: user.userId })
      .sort({ updatedAt: -1 });
    const levels = await levelsCursor.toArray();
    
    // Map _id to id
    const formattedLevels = levels.map((lvl) => ({
      id: lvl._id.toString(),
      userId: lvl.userId,
      creatorName: lvl.creatorName || "Unknown Hero",
      name: lvl.name,
      description: lvl.description,
      mapData: lvl.mapData,
      isPublished: lvl.isPublished,
      playCount: lvl.playCount || 0,
      likeCount: lvl.likeCount || 0,
      likedBy: lvl.likedBy || [],
      createdAt: lvl.createdAt,
      updatedAt: lvl.updatedAt
    }));
    
    return NextResponse.json({ levels: formattedLevels });
  } catch (error) {
    console.error("Error in GET /api/community-levels/my-levels:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
