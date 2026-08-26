import { Db } from "mongodb";

/**
 * Called lazily from community-level GET requests.
 * Finds all DEACTIVATED accounts whose 7-day window has expired and permanently wipes their data.
 * Converts the user document to status "DELETED" and renames the `name` field to a unique deleted string,
 * freeing the original username for new registrations without violating MongoDB's unique index constraint.
 */
export async function cleanupExpiredAccounts(db: Db): Promise<void> {
  try {
    const now = new Date();

    // Clean up any legacy name: null documents to prevent unique index conflicts
    await db.collection("users").updateMany(
      { name: null },
      {
        $set: {
          name: `deleted_legacy_${now.getTime()}_${Math.random().toString(36).substring(2, 7)}`,
          status: "DELETED",
        },
      },
    );

    // Find all deactivated users whose 7-day grace period has passed
    const expiredUsers = await db
      .collection("users")
      .find({
        $or: [
          { status: "DEACTIVATED", permanentDeleteAt: { $lte: now } },
          { isDeleted: true, permanentDeleteAt: { $lte: now } },
        ],
        name: { $not: /^deleted_/ },
      })
      .toArray();

    if (expiredUsers.length === 0) return;

    for (const user of expiredUsers) {
      const { userId } = user;

      // 1. Delete all community levels created by this user
      await db.collection("community_levels").deleteMany({ userId });

      // 2. Delete their creator_stats entry
      await db.collection("creator_stats").deleteOne({ userId });

      // 3. Convert user document to status "DELETED"
      // Rename `name` to `deleted_${userId}` so original username is freed for new signups
      // while avoiding MongoDB E11000 duplicate key error on unique name_1 index.
      await db.collection("users").updateOne(
        { userId },
        {
          $unset: {
            password: "",
            avatar: "",
            progress: "",
            permanentDeleteAt: "",
            deactivatedAt: "",
            isDeleted: "",
            deletedAt: "",
          },
          $set: {
            name: `deleted_${userId}`,
            status: "DELETED",
            cleanedUpAt: now,
          },
        },
      );
    }
  } catch (err) {
    console.error("[cleanup] Error cleaning up expired accounts:", err);
  }
}

/**
 * Immediately and permanently deletes a user's data.
 * Converts user status to "DELETED" and renames `name` to `deleted_${userId}`, freeing the original username immediately.
 */
export async function permanentlyDeleteUser(
  db: Db,
  userId: string,
): Promise<void> {
  const now = new Date();

  // 1. Delete community levels
  await db.collection("community_levels").deleteMany({ userId });

  // 2. Delete creator stats
  await db.collection("creator_stats").deleteOne({ userId });

  // 3. Convert to DELETED status (renames name to deleted_${userId} — original username freed immediately)
  await db.collection("users").updateOne(
    { userId },
    {
      $unset: {
        password: "",
        avatar: "",
        progress: "",
        permanentDeleteAt: "",
        deactivatedAt: "",
        isDeleted: "",
        deletedAt: "",
      },
      $set: {
        name: `deleted_${userId}`,
        status: "DELETED",
        cleanedUpAt: now,
      },
    },
  );
}
