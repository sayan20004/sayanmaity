import { Binary, ObjectId } from "mongodb"

import { getMongoDb } from "@/lib/mongodb"

interface BlogMediaDoc {
  _id?: ObjectId
  filename: string
  contentType: string
  size: number
  data: Binary
  createdAt: string
}

export async function saveMediaAsset(input: {
  filename: string
  contentType: string
  buffer: Buffer
}): Promise<{ id: string; url: string; contentType: string; size: number }> {
  const db = await getMongoDb()
  const collection = db.collection<BlogMediaDoc>("blog_media")

  const doc: BlogMediaDoc = {
    filename: input.filename,
    contentType: input.contentType,
    size: input.buffer.byteLength,
    data: new Binary(input.buffer),
    createdAt: new Date().toISOString(),
  }

  const result = await collection.insertOne(doc)
  const id = result.insertedId.toString()

  return {
    id,
    url: `/api/media/${id}`,
    contentType: input.contentType,
    size: input.buffer.byteLength,
  }
}

export async function getMediaAssetById(id: string): Promise<{
  contentType: string
  buffer: Buffer
  filename: string
} | null> {
  if (!ObjectId.isValid(id)) {
    return null
  }

  const db = await getMongoDb()
  const doc = await db
    .collection<BlogMediaDoc>("blog_media")
    .findOne({ _id: new ObjectId(id) })

  if (!doc) {
    return null
  }

  return {
    contentType: doc.contentType,
    buffer: Buffer.from(doc.data.buffer),
    filename: doc.filename,
  }
}
