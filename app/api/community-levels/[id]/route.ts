import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/auth";
import { ObjectId } from "mongodb";
import { syncCreatorPublishCount } from "@/lib/stats";

// GET /api/community-levels/[id] - Fetch details of a single level
export async function GET(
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
    
    const level = await db.collection("community_levels").findOne({ _id: queryId });
    if (!level) {
      return NextResponse.json({ error: "Level not found" }, { status: 404 });
    }
    
    // Check access: drafts should only be visible to the creator
    if (!level.isPublished) {
      const user = await getAuthenticatedUser(db);
      if (!user || user.userId !== level.userId) {
        return NextResponse.json({ error: "Unauthorized access to draft" }, { status: 403 });
      }
    }
    
    const formattedLevel = {
      id: level._id.toString(),
      userId: level.userId,
      creatorName: level.creatorName || "Unknown Hero",
      name: level.name,
      description: level.description,
      mapData: level.mapData,
      isPublished: level.isPublished,
      playCount: level.playCount || 0,
      likeCount: level.likeCount || 0,
      likedBy: level.likedBy || [],
      createdAt: level.createdAt,
      updatedAt: level.updatedAt
    };
    
    return NextResponse.json({ level: formattedLevel });
  } catch (error) {
    console.error("Error in GET /api/community-levels/[id]:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// PUT /api/community-levels/[id] - Update a level (requires ownership)
export async function PUT(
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
    
    // Ownership check
    if (level.userId !== user.userId) {
      return NextResponse.json({ error: "Forbidden: You do not own this level" }, { status: 403 });
    }
    
    const { name, description, mapData, isPublished } = await req.json();
    
    const updatePayload: Record<string, unknown> = {
      updatedAt: new Date()
    };
    
    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length === 0) {
        return NextResponse.json({ error: "Level name is required" }, { status: 400 });
      }
      updatePayload.name = name.trim();
    }
    
    if (description !== undefined) {
      updatePayload.description = (description || "").trim();
    }
    
    if (mapData !== undefined) {
      if (!mapData.grid || !Array.isArray(mapData.grid)) {
        return NextResponse.json({ error: "Invalid map data grid" }, { status: 400 });
      }
      updatePayload.mapData = mapData;
    }
    
    if (isPublished !== undefined) {
      updatePayload.isPublished = !!isPublished;
    }
    
    await db.collection("community_levels").updateOne(
      { _id: queryId },
      { $set: updatePayload }
    );

    await syncCreatorPublishCount(db, user.userId, user.name);
    
    const updatedLevel = await db.collection("community_levels").findOne({ _id: queryId });
    
    return NextResponse.json({
      success: true,
      level: {
        id: updatedLevel!._id.toString(),
        userId: updatedLevel!.userId,
        creatorName: updatedLevel!.creatorName || "Unknown Hero",
        name: updatedLevel!.name,
        description: updatedLevel!.description,
        mapData: updatedLevel!.mapData,
        isPublished: updatedLevel!.isPublished,
        playCount: updatedLevel!.playCount || 0,
        likeCount: updatedLevel!.likeCount || 0,
        likedBy: updatedLevel!.likedBy || [],
        createdAt: updatedLevel!.createdAt,
        updatedAt: updatedLevel!.updatedAt
      }
    });
  } catch (error) {
    console.error("Error in PUT /api/community-levels/[id]:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// DELETE /api/community-levels/[id] - Delete a level (requires ownership)
export async function DELETE(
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
    
    // Ownership check
    if (level.userId !== user.userId) {
      return NextResponse.json({ error: "Forbidden: You do not own this level" }, { status: 403 });
    }
    
    await db.collection("community_levels").deleteOne({ _id: queryId });
    await syncCreatorPublishCount(db, user.userId, user.name);
    
    return NextResponse.json({ success: true, message: "Level deleted successfully" });
  } catch (error) {
    console.error("Error in DELETE /api/community-levels/[id]:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
