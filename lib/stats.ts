import { Db, ObjectId } from "mongodb";

export interface LevelStats {
  levelId: string;
  playCount: number;
  completionCount: number;
  likeCount: number;
  uniquePlayerCount: number;
}

export interface CreatorStats {
  userId: string;
  creatorName: string;
  publishedLevelsCount: number;
  totalPlays: number;
  totalCompletions: number;
  totalLikes: number;
  totalUniquePlayers: number;
}

/**
 * Ensures indexes exist for statistics and uniqueness constraints.
 */
export async function ensureStatsIndexes(db: Db) {
  try {
    await db.collection("community_level_likes").createIndex({ userId: 1, levelId: 1 }, { unique: true });
    await db.collection("community_level_stats").createIndex({ levelId: 1 }, { unique: true });
    await db.collection("creator_stats").createIndex({ userId: 1 }, { unique: true });
    await db.collection("community_level_plays").createIndex({ userId: 1, levelId: 1 });
    await db.collection("community_levels").createIndex({ playCount: -1 });
    await db.collection("community_levels").createIndex({ likeCount: -1 });
    await db.collection("community_levels").createIndex({ completionCount: -1 });
  } catch (err) {
    console.error("Error creating statistics indexes:", err);
  }
}

/**
 * Gets or creates the stats record for a community level.
 */
export async function getOrCreateLevelStats(db: Db, levelId: string): Promise<LevelStats> {
  const existing = await db.collection<LevelStats>("community_level_stats").findOne({ levelId });
  if (existing) return existing;

  const newStats: LevelStats = {
    levelId,
    playCount: 0,
    completionCount: 0,
    likeCount: 0,
    uniquePlayerCount: 0,
  };

  try {
    await db.collection("community_level_stats").insertOne(newStats);
  } catch (err) {
    // Suppress duplicate key error in case of concurrent requests
  }
  return newStats;
}

/**
 * Gets or creates the stats record for a creator.
 */
export async function getOrCreateCreatorStats(db: Db, userId: string, creatorName: string = "Anonymous"): Promise<CreatorStats> {
  const existing = await db.collection<CreatorStats>("creator_stats").findOne({ userId });
  if (existing) {
    if (creatorName && creatorName !== "Anonymous" && existing.creatorName !== creatorName) {
      await db.collection("creator_stats").updateOne({ userId }, { $set: { creatorName } });
      existing.creatorName = creatorName;
    }
    return existing;
  }

  const newStats: CreatorStats = {
    userId,
    creatorName,
    publishedLevelsCount: 0,
    totalPlays: 0,
    totalCompletions: 0,
    totalLikes: 0,
    totalUniquePlayers: 0,
  };

  try {
    await db.collection("creator_stats").insertOne(newStats);
  } catch (err) {
    // Suppress duplicate key error
  }
  return newStats;
}

/**
 * Logs a play attempt and increments play counters.
 */
export async function recordPlay(db: Db, userId: string, levelId: string) {
  await ensureStatsIndexes(db);

  // 1. Find the level to locate the creator details
  let queryId: ObjectId;
  try {
    queryId = new ObjectId(levelId);
  } catch {
    return;
  }
  const level = await db.collection("community_levels").findOne({ _id: queryId });
  if (!level) return;

  const creatorId = level.userId;
  const creatorName = level.creatorName || "Anonymous";

  // 2. Check if this user has ever played this level before
  const previousPlaysCount = await db.collection("community_level_plays").countDocuments({
    userId,
    levelId,
  });
  const isUniqueLevelPlay = previousPlaysCount === 0;

  // 3. Check if this user has ever played any of this creator's levels before
  let isUniqueCreatorPlay = false;
  if (creatorId) {
    const creatorLevels = await db.collection("community_levels")
      .find({ userId: creatorId }, { projection: { _id: 1 } })
      .toArray();
    const creatorLevelIds = creatorLevels.map(lvl => lvl._id.toString());
    
    if (creatorLevelIds.length > 0) {
      const playsOfCreatorCount = await db.collection("community_level_plays").countDocuments({
        userId,
        levelId: { $in: creatorLevelIds },
      });
      isUniqueCreatorPlay = playsOfCreatorCount === 0;
    }
  }

  // 4. Log the play start record
  await db.collection("community_level_plays").insertOne({
    userId,
    levelId,
    startedAt: new Date(),
    completedAt: null,
  });

  // 5. Update level-specific stats
  await getOrCreateLevelStats(db, levelId);
  await db.collection("community_level_stats").updateOne(
    { levelId },
    {
      $inc: {
        playCount: 1,
        uniquePlayerCount: isUniqueLevelPlay ? 1 : 0,
      },
    }
  );

  // Sync back to community_levels for display compatibility
  await db.collection("community_levels").updateOne(
    { _id: queryId },
    { $inc: { playCount: 1 } }
  );

  // 6. Update creator stats
  if (creatorId) {
    await getOrCreateCreatorStats(db, creatorId, creatorName);
    await db.collection("creator_stats").updateOne(
      { userId: creatorId },
      {
        $inc: {
          totalPlays: 1,
          totalUniquePlayers: isUniqueCreatorPlay ? 1 : 0,
        },
      }
    );
  }
}

/**
 * Logs a completed play attempt and increments completion counters.
 */
export async function recordCompletion(db: Db, userId: string, levelId: string) {
  await ensureStatsIndexes(db);

  // 1. Find the level to locate the creator
  let queryId: ObjectId;
  try {
    queryId = new ObjectId(levelId);
  } catch {
    return;
  }
  const level = await db.collection("community_levels").findOne({ _id: queryId });
  if (!level) return;

  const creatorId = level.userId;
  const creatorName = level.creatorName || "Anonymous";

  // 2. Update the latest open play record with completedAt time
  await db.collection("community_level_plays").updateOne(
    { userId, levelId, completedAt: null },
    { $set: { completedAt: new Date() } },
    { sort: { startedAt: -1 } }
  );

  // 3. Update level-specific stats
  await getOrCreateLevelStats(db, levelId);
  await db.collection("community_level_stats").updateOne(
    { levelId },
    { $inc: { completionCount: 1 } }
  );

  // Sync back to community_levels for display compatibility
  await db.collection("community_levels").updateOne(
    { _id: queryId },
    { $inc: { completionCount: 1 } }
  );

  // 4. Update creator stats
  if (creatorId) {
    await getOrCreateCreatorStats(db, creatorId, creatorName);
    await db.collection("creator_stats").updateOne(
      { userId: creatorId },
      { $inc: { totalCompletions: 1 } }
    );
  }
}

/**
 * Handles adding/removing a like and updating related aggregations.
 */
export async function toggleLike(db: Db, userId: string, levelId: string): Promise<boolean> {
  await ensureStatsIndexes(db);

  let queryId: ObjectId;
  try {
    queryId = new ObjectId(levelId);
  } catch {
    return false;
  }
  const level = await db.collection("community_levels").findOne({ _id: queryId });
  if (!level) return false;

  const creatorId = level.userId;
  const creatorName = level.creatorName || "Anonymous";

  // Check if like exists
  const existingLike = await db.collection("community_level_likes").findOne({ userId, levelId });
  const hasLiked = !!existingLike;

  if (hasLiked) {
    // Remove Like
    await db.collection("community_level_likes").deleteOne({ userId, levelId });

    // Decrement stats
    await getOrCreateLevelStats(db, levelId);
    await db.collection("community_level_stats").updateOne(
      { levelId },
      { $inc: { likeCount: -1 } }
    );

    if (creatorId) {
      await getOrCreateCreatorStats(db, creatorId, creatorName);
      await db.collection("creator_stats").updateOne(
        { userId: creatorId },
        { $inc: { totalLikes: -1 } }
      );
    }

    // Keep community_levels.likedBy array synced for compatibility
    await db.collection<{ likedBy: string[]; likeCount: number }>("community_levels").updateOne(
      { _id: queryId },
      {
        $pull: { likedBy: userId },
        $inc: { likeCount: -1 }
      }
    );
  } else {
    // Add Like
    try {
      await db.collection("community_level_likes").insertOne({ userId, levelId });
    } catch (err) {
      // Duplicate like safety
      return true;
    }

    // Increment stats
    await getOrCreateLevelStats(db, levelId);
    await db.collection("community_level_stats").updateOne(
      { levelId },
      { $inc: { likeCount: 1 } }
    );

    if (creatorId) {
      await getOrCreateCreatorStats(db, creatorId, creatorName);
      await db.collection("creator_stats").updateOne(
        { userId: creatorId },
        { $inc: { totalLikes: 1 } }
      );
    }

    // Keep community_levels.likedBy array synced for compatibility
    await db.collection<{ likedBy: string[]; likeCount: number }>("community_levels").updateOne(
      { _id: queryId },
      {
        $addToSet: { likedBy: userId },
        $inc: { likeCount: 1 }
      }
    );
  }

  return !hasLiked;
}

/**
 * Updates a creator's published levels count.
 */
export async function syncCreatorPublishCount(db: Db, userId: string, creatorName: string) {
  await ensureStatsIndexes(db);
  const count = await db.collection("community_levels").countDocuments({ userId, isPublished: true });
  await getOrCreateCreatorStats(db, userId, creatorName);
  await db.collection("creator_stats").updateOne(
    { userId },
    { $set: { publishedLevelsCount: count } }
  );
}
