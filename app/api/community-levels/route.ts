import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/auth";
import { syncCreatorPublishCount } from "@/lib/stats";
import { cleanupExpiredAccounts } from "@/lib/cleanup";

// GET /api/community-levels - Fetch published community levels
export async function GET(req: NextRequest) {
  try {
    const { db } = await connectToDatabase();

    // Lazily clean up any soft-deleted accounts whose 7 days have passed
    await cleanupExpiredAccounts(db);

    // Extract query parameters
    const searchParams = req.nextUrl.searchParams;
    const search = searchParams.get("search") || "";
    const sort = searchParams.get("sort") || "newest";

    // Build query (only show published levels, excluding soft-deleted creators)
    const query: Record<string, unknown> = { isPublished: true, creatorIsDeleted: { $ne: true } };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { creatorName: { $regex: search, $options: "i" } },
      ];
    }

    // Build sort options
    let sortOption: Record<string, 1 | -1> = { createdAt: -1 };
    if (sort === "mostPlayed") {
      sortOption = { playCount: -1, createdAt: -1 };
    } else if (sort === "mostLiked") {
      sortOption = { likeCount: -1, createdAt: -1 };
    } else if (sort === "newest") {
      sortOption = { createdAt: -1 };
    }

    // Fetch levels
    const levelsCursor = db
      .collection("community_levels")
      .find(query)
      .sort(sortOption);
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

    return NextResponse.json({ levels: formattedLevels });
  } catch (error) {
    console.error("Error in GET /api/community-levels:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// POST /api/community-levels - Create/save a community level
export async function POST(req: NextRequest) {
  try {
    const { db } = await connectToDatabase();
    const user = await getAuthenticatedUser(db);

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name, description, mapData, isPublished } = await req.json();

    // Validation
    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return NextResponse.json(
        { error: "Level name is required" },
        { status: 400 },
      );
    }
    if (!mapData || !mapData.grid || !Array.isArray(mapData.grid)) {
      return NextResponse.json(
        { error: "Invalid map data grid" },
        { status: 400 },
      );
    }

    const newLevel = {
      userId: user.userId,
      creatorName: user.name,
      name: name.trim(),
      description: (description || "").trim(),
      mapData,
      isPublished: !!isPublished,
      playCount: 0,
      likeCount: 0,
      likedBy: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("community_levels").insertOne(newLevel);

    if (newLevel.isPublished) {
      await syncCreatorPublishCount(db, user.userId, user.name);
    }

    return NextResponse.json({
      success: true,
      level: {
        id: result.insertedId.toString(),
        ...newLevel,
      },
    });
  } catch (error) {
    console.error("Error in POST /api/community-levels:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
