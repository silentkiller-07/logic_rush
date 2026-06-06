import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/auth";

export async function GET() {
  try {
    const { db } = await connectToDatabase();
    const user = await getAuthenticatedUser(db);

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get current progress or set defaults
    const dbUser = await db.collection("users").findOne({ userId: user.userId });
    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const progress = dbUser.progress || {
      currentLevel: 1,
      unlockedLevels: [1],
      completedLevels: [],
    };

    return NextResponse.json({ progress });
  } catch (error) {
    console.error("Error in GET /api/progress:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { db } = await connectToDatabase();
    const user = await getAuthenticatedUser(db);

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { currentLevel, unlockedLevels, completedLevels } = await req.json();

    // Ensure correct shape before persisting
    if (
      typeof currentLevel !== "number" ||
      !Array.isArray(unlockedLevels) ||
      !Array.isArray(completedLevels)
    ) {
      return NextResponse.json({ error: "Invalid progress payload" }, { status: 400 });
    }

    const updatePayload = {
      currentLevel,
      unlockedLevels,
      completedLevels,
      updatedAt: new Date(),
    };

    await db.collection("users").updateOne(
      { userId: user.userId },
      { $set: { progress: updatePayload } }
    );

    return NextResponse.json({ success: true, progress: updatePayload });
  } catch (error) {
    console.error("Error in POST /api/progress:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
