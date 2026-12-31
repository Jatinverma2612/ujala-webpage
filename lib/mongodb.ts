import { MongoClient, type Db } from "mongodb";

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

/**
 * Returns a cached MongoDB client promise for serverless/HMR reuse.
 * Returns null if MONGODB_URI is not configured yet.
 */
export function getMongoClientPromise(): Promise<MongoClient> | null {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    return null;
  }

  if (!globalThis._mongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    globalThis._mongoClientPromise = client.connect();
  }

  return globalThis._mongoClientPromise;
}

/**
 * Connects to the configured MongoDB database, throwing if MONGODB_URI is unset.
 */
export async function getDatabase(): Promise<Db> {
  const clientPromise = getMongoClientPromise();
  if (!clientPromise) {
    throw new Error("MONGODB_URI environment variable is not configured.");
  }
  const client = await clientPromise;
  const dbName = process.env.MONGODB_DB?.trim() || "ujala_pumps";
  return client.db(dbName);
}
