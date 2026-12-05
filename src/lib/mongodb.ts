import { MongoClient, type Db } from "mongodb"

declare global {
  var __mongoClientPromise: Promise<MongoClient> | undefined
  var __mongoIndexesReady: Promise<void> | undefined
}

export function isMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI?.trim())
}

export function getMongoDbName(): string {
  return process.env.MONGODB_DB?.trim() || "portfolio"
}

export async function getMongoClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI?.trim()
  if (!uri) {
    throw new Error(
      "MONGODB_URI environment variable is not set. Add it to .env.local to connect MongoDB."
    )
  }

  if (!globalThis.__mongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    })
    globalThis.__mongoClientPromise = client.connect().catch((error) => {
      globalThis.__mongoClientPromise = undefined
      throw error
    })
  }

  return globalThis.__mongoClientPromise
}

export async function getMongoDb(): Promise<Db> {
  const client = await getMongoClient()
  const db = client.db(getMongoDbName())

  if (!globalThis.__mongoIndexesReady) {
    globalThis.__mongoIndexesReady = db
      .collection("blog_posts")
      .createIndex({ slug: 1 }, { unique: true })
      .then(() => undefined)
      .catch((error) => {
        globalThis.__mongoIndexesReady = undefined
        throw error
      })
  }

  await globalThis.__mongoIndexesReady
  return db
}
