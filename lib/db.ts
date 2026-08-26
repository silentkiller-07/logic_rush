import { MongoClient, Db } from "mongodb";

// Global is used here to maintain a cached connection across hot reloads
// in development. This prevents connections from growing exponentially
// during API Route usage.
let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;

export async function connectToDatabase() {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }

  const MONGODB_URI = process.env.MONGODB_URI;
  const MONGODB_DB = process.env.MONGODB_DB;

  if (!MONGODB_URI || !MONGODB_DB) {
    throw new Error(
      "Please provide MONGODB_URI and MONGODB_DB in the environment variables",
    );
  }

  // Set the connection options
  const client = new MongoClient(MONGODB_URI);

  await client.connect();
  const db = client.db(MONGODB_DB);

  cachedClient = client;
  cachedDb = db;

  // Create indexes for performance and uniqueness
  try {
    await db.collection("users").createIndex({ name: 1 }, { unique: true });
    await db.collection("users").createIndex({ userId: 1 }, { unique: true });
  } catch (err) {
    console.error("Error creating database indexes:", err);
  }

  return { client, db };
}
