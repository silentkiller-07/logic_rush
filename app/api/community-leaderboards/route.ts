import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { ensureStatsIndexes } from "@/lib/stats";
import { WithId, Document } from "mongodb";

interface CommunityLevelDoc extends WithId<Document> {
  name?: string;
  creatorName?: string;
  playCount?: number;
  likeCount?: number;
  completionCount?: number;
  mapData?: {
    rules?: {
      theme?: number;
    };
  };
}

interface CreatorStatsDoc extends WithId<Document> {
  userId?: string;
  creatorName?: string;
  publishedLevelsCount?: number;
  totalPlays?: number;
  totalCompletions?: number;
  totalLikes?: number;
  totalUniquePlayers?: number;
}

// GET /api/community-leaderboards - Fetch leaderboard data
export async function GET() {
  try {
    const { db } = await connectToDatabase();
    await ensureStatsIndexes(db);

    // 1. Global Creators Leaderboard (exclude soft-deleted creators)
    const creatorQuery = { isDeleted: { $ne: true } };
    const creatorsByLikes = await db
      .collection<CreatorStatsDoc>("creator_stats")
      .find(creatorQuery)
      .sort({ totalLikes: -1, totalPlays: -1 })
      .limit(10)
      .toArray();

    const creatorsByPlays = await db
      .collection<CreatorStatsDoc>("creator_stats")
      .find(creatorQuery)
      .sort({ totalPlays: -1, totalLikes: -1 })
      .limit(10)
      .toArray();

    const creatorsByCompletions = await db
      .collection<CreatorStatsDoc>("creator_stats")
      .find(creatorQuery)
      .sort({ totalCompletions: -1, totalLikes: -1 })
      .limit(10)
      .toArray();

    // 2. Top Levels Leaderboard (exclude published levels of soft-deleted creators)
    const levelQuery = { isPublished: true, creatorIsDeleted: { $ne: true } };
    const levelsByPlays = await db
      .collection<CommunityLevelDoc>("community_levels")
      .find(levelQuery)
      .sort({ playCount: -1, likeCount: -1 })
      .limit(10)
      .toArray();

    const levelsByLikes = await db
      .collection<CommunityLevelDoc>("community_levels")
      .find(levelQuery)
      .sort({ likeCount: -1, playCount: -1 })
      .limit(10)
      .toArray();

    const levelsByCompletions = await db
      .collection<CommunityLevelDoc>("community_levels")
      .find(levelQuery)
      .sort({ completionCount: -1, likeCount: -1 })
      .limit(10)
      .toArray();

    // Format payloads with strict types
    const formatLevel = (lvl: CommunityLevelDoc) => ({
      id: lvl._id.toString(),
      name: lvl.name || "Untitled Level",
      creatorName: lvl.creatorName || "Unknown Hero",
      playCount: lvl.playCount || 0,
      likeCount: lvl.likeCount || 0,
      completionCount: lvl.completionCount || 0,
      theme: lvl.mapData?.rules?.theme || 1,
    });

    const formatCreator = (c: CreatorStatsDoc) => ({
      userId: c.userId || "",
      creatorName: c.creatorName || "Anonymous",
      publishedLevelsCount: c.publishedLevelsCount || 0,
      totalPlays: c.totalPlays || 0,
      totalCompletions: c.totalCompletions || 0,
      totalLikes: c.totalLikes || 0,
      totalUniquePlayers: c.totalUniquePlayers || 0,
    });

    return NextResponse.json({
      creators: {
        byLikes: creatorsByLikes.map(formatCreator),
        byPlays: creatorsByPlays.map(formatCreator),
        byCompletions: creatorsByCompletions.map(formatCreator),
      },
      levels: {
        byPlays: levelsByPlays.map(formatLevel),
        byLikes: levelsByLikes.map(formatLevel),
        byCompletions: levelsByCompletions.map(formatLevel),
      },
    });
  } catch (error) {
    console.error("Error fetching community leaderboards:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
