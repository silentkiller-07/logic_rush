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
    // 1. Completing level i unlocks level i + 1
    const nextLevel = completedLevelId + 1;
    if (nextLevel <= ALL_LEVELS.length && !unlockedLevels.includes(nextLevel)) {
      unlockedLevels.push(nextLevel);
    }

    // 2. Explicit rule mapping for user request:
    // "completing level 30 unlocks medium, and level 60 unlocks advanced"
    // Since our handcrafted categories are divided into:
    // - Easy: 1-5
    // - Medium: 6-10
    // - Advanced: 11-15
    // Let's support both:
    // - Completing level 3 (or 30 if typo) unlocks Medium (Level 6)
    // - Completing level 6 (or 60 if typo) unlocks Advanced (Level 11)
    // - Standard category boundaries (completing level 5 unlocks level 6, and completing level 10 unlocks level 11)
    
    // Unlock Medium (Level 6)
    if (completedLevelId === 3 || completedLevelId === 30 || completedLevelId === 5) {
      if (!unlockedLevels.includes(6)) {
        unlockedLevels.push(6);
      }
    }

    // Unlock Advanced (Level 11)
    if (completedLevelId === 6 || completedLevelId === 60 || completedLevelId === 10) {
      if (!unlockedLevels.includes(11)) {
        unlockedLevels.push(11);
      }
    }

    // Sort unlocked levels for cleanliness
    unlockedLevels.sort((a, b) => a - b);

    // Calculate category-wise progress
    const easyLevels = ALL_LEVELS.filter((l) => l.category === "easy").map((l) => l.id);
    const mediumLevels = ALL_LEVELS.filter((l) => l.category === "medium").map((l) => l.id);
    const advancedLevels = ALL_LEVELS.filter((l) => l.category === "advanced").map((l) => l.id);

    const easyCompleted = completedLevels.filter((id) => easyLevels.includes(id)).length;
    const mediumCompleted = completedLevels.filter((id) => mediumLevels.includes(id)).length;
    const advancedCompleted = completedLevels.filter((id) => advancedLevels.includes(id)).length;

    const categoryProgress = {
      easy: easyLevels.length > 0 ? Math.round((easyCompleted / easyLevels.length) * 100) : 0,
      medium: mediumLevels.length > 0 ? Math.round((mediumCompleted / mediumLevels.length) * 100) : 0,
      advanced: advancedLevels.length > 0 ? Math.round((advancedCompleted / advancedLevels.length) * 100) : 0,
    };

    const newProgress = {
      currentLevel: Math.max(currentProgress.currentLevel, nextLevel),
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
