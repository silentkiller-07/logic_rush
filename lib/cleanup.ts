import { Db } from "mongodb";

/**
 * Called lazily from community-level GET requests.
 * Finds all DEACTIVATED accounts whose 7-day window has expired and permanently wipes their data.
 * Converts the user document to status "DELETED" and unsets the name field, freeing the username.
 */
export async function cleanupExpiredAccounts(db: Db): Promise<void> {
  try {
    const now = new Date();

    // Find all deactivated users whose 7-day grace period has passed
    const expiredUsers = await db
      .collection("users")
      .find({
        $or: [
          { status: "DEACTIVATED", permanentDeleteAt: { $lte: now } },
          { isDeleted: true, permanentDeleteAt: { $lte: now } },
        ],
        name: { $exists: true },
      })
      .toArray();

    if (expiredUsers.length === 0) return;

    for (const user of expiredUsers) {
      const { userId } = user;

      // 1. Delete all community levels created by this user
      await db.collection("community_levels").deleteMany({ userId });

      // 2. Delete their creator_stats entry
      await db.collection("creator_stats").deleteOne({ userId });

      // 3. Convert user document to status "DELETED" — remove all personal data and username
      await db.collection("users").updateOne(
        { userId },
        {
          $unset: {
            name: "",
            password: "",
            avatar: "",
            progress: "",
            permanentDeleteAt: "",
            deactivatedAt: "",
            isDeleted: "",
            deletedAt: "",
          },
          $set: {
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
 * Converts user status to "DELETED" and unsets name, freeing the username immediately.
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

  // 3. Convert to DELETED status (removes name — username freed immediately)
  await db.collection("users").updateOne(
    { userId },
    {
      $unset: {
        name: "",
        password: "",
        avatar: "",
        progress: "",
        permanentDeleteAt: "",
        deactivatedAt: "",
        isDeleted: "",
        deletedAt: "",
      },
      $set: {
        status: "DELETED",
        cleanedUpAt: now,
      },
    },
  );
}
