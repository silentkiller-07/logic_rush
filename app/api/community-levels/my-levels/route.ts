import { NextResponse } from "next/server";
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
      completionCount: lvl.completionCount || 0,
      likedBy: lvl.likedBy || [],
      createdAt: lvl.createdAt,
      updatedAt: lvl.updatedAt,
    }));

    // Fetch creator stats for the dashboard
    const creatorStats = await db
      .collection("creator_stats")
      .findOne({ userId: user.userId });
    const statsPayload = creatorStats
      ? {
          publishedLevelsCount: creatorStats.publishedLevelsCount || 0,
          totalPlays: creatorStats.totalPlays || 0,
          totalCompletions: creatorStats.totalCompletions || 0,
          totalLikes: creatorStats.totalLikes || 0,
          totalUniquePlayers: creatorStats.totalUniquePlayers || 0,
        }
      : {
          publishedLevelsCount: levels.filter((lvl) => lvl.isPublished).length,
          totalPlays: levels.reduce(
            (acc, lvl) => acc + (lvl.playCount || 0),
            0,
          ),
          totalCompletions: levels.reduce(
            (acc, lvl) => acc + (lvl.completionCount || 0),
            0,
          ),
          totalLikes: levels.reduce(
            (acc, lvl) => acc + (lvl.likeCount || 0),
            0,
          ),
          totalUniquePlayers: 0,
        };

    return NextResponse.json({
      levels: formattedLevels,
      creatorStats: statsPayload,
    });
  } catch (error) {
    console.error("Error in GET /api/community-levels/my-levels:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
