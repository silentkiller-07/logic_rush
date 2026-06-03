import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { ALL_LEVELS } from "@/config/levels";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("quest_session")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { db } = await connectToDatabase();
    const user = await getSessionUser(db, token);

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
    const cookieStore = await cookies();
    const token = cookieStore.get("quest_session")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { db } = await connectToDatabase();
    const user = await getSessionUser(db, token);

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { completedLevelId } = await req.json();
    if (typeof completedLevelId !== "number") {
      return NextResponse.json({ error: "Invalid level ID" }, { status: 400 });
    }

    // Get existing user progress
    const dbUser = await db.collection("users").findOne({ userId: user.userId });
    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const currentProgress = dbUser.progress || {
      currentLevel: 1,
      unlockedLevels: [1],
      completedLevels: [],
    };

    const completedLevels = [...new Set([...currentProgress.completedLevels, completedLevelId])];
    const unlockedLevels = [...currentProgress.unlockedLevels];

    // Mark current level as unlocked if it isn't
    if (!unlockedLevels.includes(completedLevelId)) {
      unlockedLevels.push(completedLevelId);
    }

    // Unlock next level logic:
    // Completing level i unlocks level i + 1
    const nextLevel = completedLevelId + 1;
    if (nextLevel <= ALL_LEVELS.length && !unlockedLevels.includes(nextLevel)) {
      unlockedLevels.push(nextLevel);
    }

    // Sort unlocked levels for cleanliness
    unlockedLevels.sort((a, b) => a - b);

    // Calculate overall campaign progress
    const overallProgress = ALL_LEVELS.length > 0
      ? Math.round((completedLevels.length / ALL_LEVELS.length) * 100)
      : 0;

    const categoryProgress = {
      easy: overallProgress,
      medium: overallProgress,
      advanced: overallProgress,
    };

    const newProgress = {
      currentLevel: Math.max(currentProgress.currentLevel, nextLevel > ALL_LEVELS.length ? ALL_LEVELS.length : nextLevel),
      unlockedLevels,
      completedLevels,
      categoryProgress,
      lastUpdated: new Date(),
    };

    await db.collection("users").updateOne(
      { userId: user.userId },
      { $set: { progress: newProgress } }
    );

    return NextResponse.json({ success: true, progress: newProgress });
  } catch (error) {
    console.error("Error in POST /api/progress:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
