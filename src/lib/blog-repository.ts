import { cacheLife, cacheTag } from "next/cache"
import type { ObjectId } from "mongodb"

import { blogPosts as seedBlogPosts, type BlogPost } from "@/data/blog"
import { getMongoDb, isMongoConfigured } from "@/lib/mongodb"
import type { ValidatedBlogInput } from "@/lib/blog-validation"

interface BlogPostMongoDoc extends Omit<BlogPost, "id"> {
  _id?: ObjectId
  createdAt: string
  updatedAt: string
}

interface CmsMetaDoc {
  _id: string
  seeded: boolean
  seededAt: string
}

function serializeBlogDoc(doc: BlogPostMongoDoc): BlogPost {
  return {
    id: doc._id ? doc._id.toString() : undefined,
    slug: doc.slug,
    index: doc.index,
    title: doc.title,
    excerpt: doc.excerpt,
    category: doc.category,
    publishedAt: doc.publishedAt,
    readingTime: doc.readingTime,
    featured: Boolean(doc.featured),
    status: doc.status === "draft" ? "draft" : "published",
    relatedProject: doc.relatedProject,
    tags: Array.isArray(doc.tags) ? doc.tags : [],
    keyTakeaways: Array.isArray(doc.keyTakeaways) ? doc.keyTakeaways : [],
    content: Array.isArray(doc.content) ? doc.content : [],
    seo: {
      metaTitle: doc.seo?.metaTitle || doc.title,
      metaDescription: doc.seo?.metaDescription || doc.excerpt,
      keywords: Array.isArray(doc.seo?.keywords) ? doc.seo.keywords : [],
      ogTitle: doc.seo?.ogTitle || doc.seo?.metaTitle || doc.title,
      ogDescription:
        doc.seo?.ogDescription || doc.seo?.metaDescription || doc.excerpt,
      ogImage: doc.seo?.ogImage || "",
      ...(doc.seo?.canonicalUrl ? { canonicalUrl: doc.seo.canonicalUrl } : {}),
    },
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  }
}

/** Seeds starter blog posts into MongoDB once on initial database connection. */
async function ensureSeededOnce(): Promise<void> {
  const db = await getMongoDb()
  const metaCollection = db.collection<CmsMetaDoc>("cms_meta")
  const postsCollection = db.collection<BlogPostMongoDoc>("blog_posts")

  const seedMarker = await metaCollection.findOne({ _id: "blog_seed_v1" })
  if (seedMarker?.seeded) {
    return
  }

  const existingCount = await postsCollection.countDocuments({})
  if (existingCount === 0) {
    const now = new Date().toISOString()
    const docs: BlogPostMongoDoc[] = seedBlogPosts.map((post) => ({
      ...post,
      createdAt: now,
      updatedAt: now,
    }))
    await postsCollection.insertMany(docs, { ordered: false }).catch(() => {
      // Ignore duplicate key races on concurrent startup requests.
    })
  }

  await metaCollection.updateOne(
    { _id: "blog_seed_v1" },
    {
      $setOnInsert: {
        seeded: true,
        seededAt: new Date().toISOString(),
      },
    },
    { upsert: true }
  )
}

export async function getPublishedBlogPosts(): Promise<BlogPost[]> {
  "use cache"
  cacheLife("hours")
  cacheTag("blog-posts")

  if (!isMongoConfigured()) {
    return seedBlogPosts.filter((post) => post.status === "published")
  }

  try {
    await ensureSeededOnce()
    const db = await getMongoDb()
    const docs = await db
      .collection<BlogPostMongoDoc>("blog_posts")
      .find({ status: "published" })
      .sort({ publishedAt: -1, createdAt: -1 })
      .toArray()

    return docs.map(serializeBlogDoc)
  } catch (error) {
    console.error("Failed to load published blog posts from MongoDB:", error)
    return seedBlogPosts.filter((post) => post.status === "published")
  }
}

export async function getPublishedBlogPostBySlug(
  slug: string
): Promise<BlogPost | null> {
  "use cache"
  cacheLife("hours")
  cacheTag("blog-posts", `blog-post-${slug}`)

  if (!isMongoConfigured()) {
    return (
      seedBlogPosts.find(
        (post) => post.slug === slug && post.status === "published"
      ) ?? null
    )
  }

  try {
    await ensureSeededOnce()
    const db = await getMongoDb()
    const doc = await db
      .collection<BlogPostMongoDoc>("blog_posts")
      .findOne({ slug, status: "published" })

    return doc ? serializeBlogDoc(doc) : null
  } catch (error) {
    console.error(`Failed to load blog post "${slug}" from MongoDB:`, error)
    return (
      seedBlogPosts.find(
        (post) => post.slug === slug && post.status === "published"
      ) ?? null
    )
  }
}

export async function getAdminBlogPosts(): Promise<{
  posts: BlogPost[]
  mongoConnected: boolean
  error?: string
}> {
  if (!isMongoConfigured()) {
    return {
      posts: [],
      mongoConnected: false,
      error: "MONGODB_URI is not configured in environment variables.",
    }
  }

  try {
    await ensureSeededOnce()
    const db = await getMongoDb()
    const docs = await db
      .collection<BlogPostMongoDoc>("blog_posts")
      .find({})
      .sort({ publishedAt: -1, createdAt: -1 })
      .toArray()

    return {
      posts: docs.map(serializeBlogDoc),
      mongoConnected: true,
    }
  } catch (error) {
    return {
      posts: [],
      mongoConnected: false,
      error:
        error instanceof Error
          ? error.message
          : "Unable to connect to MongoDB.",
    }
  }
}

export async function getAdminBlogPostBySlug(
  slug: string
): Promise<BlogPost | null> {
  if (!isMongoConfigured()) return null
  await ensureSeededOnce()
  const db = await getMongoDb()
  const doc = await db
    .collection<BlogPostMongoDoc>("blog_posts")
    .findOne({ slug })
  return doc ? serializeBlogDoc(doc) : null
}

export async function createAdminBlogPost(
  input: ValidatedBlogInput
): Promise<BlogPost> {
  const db = await getMongoDb()
  const collection = db.collection<BlogPostMongoDoc>("blog_posts")

  const existing = await collection.findOne({ slug: input.slug })
  if (existing) {
    throw new Error(`A blog post with slug "${input.slug}" already exists.`)
  }

  const now = new Date().toISOString()
  const count = await collection.countDocuments({})
  const computedIndex =
    input.index && input.index !== "01"
      ? input.index
      : String(count + 1).padStart(2, "0")

  const doc: BlogPostMongoDoc = {
    ...input,
    index: computedIndex,
    createdAt: now,
    updatedAt: now,
  }

  const result = await collection.insertOne(doc)
  return serializeBlogDoc({ ...doc, _id: result.insertedId })
}

export async function updateAdminBlogPost(
  targetSlug: string,
  input: ValidatedBlogInput
): Promise<BlogPost> {
  const db = await getMongoDb()
  const collection = db.collection<BlogPostMongoDoc>("blog_posts")

  const existing = await collection.findOne({ slug: targetSlug })
  if (!existing) {
    throw new Error(`Blog post "${targetSlug}" not found.`)
  }

  if (input.slug !== targetSlug) {
    const collision = await collection.findOne({ slug: input.slug })
    if (collision) {
      throw new Error(`Another blog post already uses slug "${input.slug}".`)
    }
  }

  const now = new Date().toISOString()
  const updated = await collection.findOneAndUpdate(
    { slug: targetSlug },
    {
      $set: {
        ...input,
        updatedAt: now,
      },
    },
    { returnDocument: "after" }
  )

  if (!updated) {
    throw new Error(`Failed to update blog post "${targetSlug}".`)
  }

  return serializeBlogDoc(updated)
}

export async function deleteAdminBlogPost(slug: string): Promise<boolean> {
  const db = await getMongoDb()
  const result = await db
    .collection<BlogPostMongoDoc>("blog_posts")
    .deleteOne({ slug })
  return result.deletedCount > 0
}

export async function seedMissingDefaultPosts(): Promise<{
  insertedCount: number
}> {
  const db = await getMongoDb()
  const collection = db.collection<BlogPostMongoDoc>("blog_posts")
  const now = new Date().toISOString()

  let insertedCount = 0
  for (const post of seedBlogPosts) {
    const existing = await collection.findOne({ slug: post.slug })
    if (!existing) {
      await collection.insertOne({
        ...post,
        createdAt: now,
        updatedAt: now,
      })
      insertedCount += 1
    }
  }

  await db.collection<CmsMetaDoc>("cms_meta").updateOne(
    { _id: "blog_seed_v1" },
    { $set: { seeded: true, seededAt: now } },
    { upsert: true }
  )

  return { insertedCount }
}
