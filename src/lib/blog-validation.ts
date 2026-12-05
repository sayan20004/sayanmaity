import {
  estimateReadingTime,
  slugifyText,
  type BlogBlock,
  type BlogCategory,
  type BlogKeyTakeaway,
  type BlogPost,
  type BlogPostStatus,
  type BlogSeoMetadata,
} from "@/data/blog"

const VALID_CATEGORIES = new Set<BlogCategory>([
  "Mobile & Real-Time",
  "Full-Stack & SaaS",
  "CMS & Web",
  "QA & Validation",
])

function isSafeUrlOrPath(value: string): boolean {
  if (!value) return true
  if (value.startsWith("/") && !value.startsWith("//")) return true
  try {
    const parsed = new URL(value)
    return parsed.protocol === "https:" || parsed.protocol === "http:"
  } catch {
    return false
  }
}

function normalizeStringArray(value: unknown, maxItems = 25): string[] {
  if (Array.isArray(value)) {
    return [
      ...new Set(
        value
          .map((item) => (typeof item === "string" ? item.trim() : ""))
          .filter(Boolean)
      ),
    ].slice(0, maxItems)
  }

  if (typeof value === "string") {
    return [
      ...new Set(
        value
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      ),
    ].slice(0, maxItems)
  }

  return []
}

function normalizeBlocks(rawBlocks: unknown): BlogBlock[] {
  if (!Array.isArray(rawBlocks)) {
    return []
  }

  const usedHeadingIds = new Set<string>()
  const blocks: BlogBlock[] = []

  for (const item of rawBlocks) {
    if (!item || typeof item !== "object") continue
    const candidate = item as Record<string, unknown>

    switch (candidate.type) {
      case "heading": {
        const text =
          typeof candidate.text === "string" ? candidate.text.trim() : ""
        if (!text) break

        const rawId =
          typeof candidate.id === "string" ? slugifyText(candidate.id) : ""
        const baseId = rawId || slugifyText(text) || `section-${blocks.length + 1}`
        let uniqueId = baseId
        let counter = 2
        while (usedHeadingIds.has(uniqueId)) {
          uniqueId = `${baseId}-${counter}`
          counter += 1
        }
        usedHeadingIds.add(uniqueId)

        blocks.push({ type: "heading", id: uniqueId, text })
        break
      }

      case "paragraph": {
        const text =
          typeof candidate.text === "string" ? candidate.text.trim() : ""
        if (text) {
          blocks.push({ type: "paragraph", text })
        }
        break
      }

      case "list": {
        const items = Array.isArray(candidate.items)
          ? candidate.items
              .map((entry) => (typeof entry === "string" ? entry.trim() : ""))
              .filter(Boolean)
          : []
        if (items.length > 0) {
          blocks.push({ type: "list", items })
        }
        break
      }

      case "code": {
        const code = typeof candidate.code === "string" ? candidate.code : ""
        if (!code.trim()) break

        const language =
          typeof candidate.language === "string" && candidate.language.trim()
            ? candidate.language.trim()
            : "ts"
        const filename =
          typeof candidate.filename === "string" && candidate.filename.trim()
            ? candidate.filename.trim()
            : undefined

        blocks.push({ type: "code", language, filename, code })
        break
      }

      case "callout": {
        const title =
          typeof candidate.title === "string" && candidate.title.trim()
            ? candidate.title.trim()
            : "Note"
        const text =
          typeof candidate.text === "string" ? candidate.text.trim() : ""
        if (text) {
          blocks.push({ type: "callout", title, text })
        }
        break
      }
    }
  }

  return blocks
}

function normalizeTakeaways(
  rawTakeaways: unknown,
  headingIds: string[]
): BlogKeyTakeaway[] {
  if (!Array.isArray(rawTakeaways)) return []
  const fallbackSectionId = headingIds[0] ?? ""
  const headingIdSet = new Set(headingIds)
  const result: BlogKeyTakeaway[] = []

  for (const item of rawTakeaways) {
    if (!item || typeof item !== "object") continue
    const candidate = item as Record<string, unknown>
    const text = typeof candidate.text === "string" ? candidate.text.trim() : ""
    if (!text) continue

    const rawSectionId =
      typeof candidate.sectionId === "string" ? candidate.sectionId.trim() : ""
    const sectionId = headingIdSet.has(rawSectionId)
      ? rawSectionId
      : fallbackSectionId

    result.push({ text, sectionId })
  }

  return result
}

export interface ValidatedBlogInput {
  slug: string
  index: string
  title: string
  excerpt: string
  category: BlogCategory
  publishedAt: string
  readingTime: string
  featured: boolean
  status: BlogPostStatus
  relatedProject: string
  tags: string[]
  keyTakeaways: BlogKeyTakeaway[]
  content: BlogBlock[]
  seo: BlogSeoMetadata
}

export function validateBlogPostPayload(
  payload: unknown
): { data: ValidatedBlogInput } | { error: string } {
  if (!payload || typeof payload !== "object") {
    return { error: "Invalid request payload." }
  }

  const raw = payload as Record<string, unknown>
  const title = typeof raw.title === "string" ? raw.title.trim() : ""
  if (!title) {
    return { error: "Title is required." }
  }

  const slug = slugifyText(
    typeof raw.slug === "string" && raw.slug.trim() ? raw.slug : title
  )
  if (!slug) {
    return { error: "A valid URL slug is required." }
  }

  const excerpt = typeof raw.excerpt === "string" ? raw.excerpt.trim() : ""
  if (!excerpt) {
    return { error: "Excerpt is required." }
  }

  const categoryCandidate =
    typeof raw.category === "string" ? raw.category.trim() : ""
  const category: BlogCategory = VALID_CATEGORIES.has(
    categoryCandidate as BlogCategory
  )
    ? (categoryCandidate as BlogCategory)
    : "Full-Stack & SaaS"

  const publishedAtRaw =
    typeof raw.publishedAt === "string" ? raw.publishedAt.trim() : ""
  if (!/^\d{4}-\d{2}-\d{2}$/.test(publishedAtRaw)) {
    return { error: "Published date must use YYYY-MM-DD format." }
  }

  const content = normalizeBlocks(raw.content)
  if (content.length === 0) {
    return { error: "Add at least one content block before saving." }
  }

  const headingIds = content
    .filter(
      (block): block is Extract<BlogBlock, { type: "heading" }> =>
        block.type === "heading"
    )
    .map((h) => h.id)

  const keyTakeaways = normalizeTakeaways(raw.keyTakeaways, headingIds)
  const tags = normalizeStringArray(raw.tags, 12)
  const status: BlogPostStatus = raw.status === "draft" ? "draft" : "published"
  const featured = Boolean(raw.featured)

  const rawIndex = typeof raw.index === "string" ? raw.index.trim() : ""
  const index = rawIndex || "01"

  const readingTime =
    typeof raw.readingTime === "string" && raw.readingTime.trim()
      ? raw.readingTime.trim()
      : estimateReadingTime(content)

  const relatedProject =
    typeof raw.relatedProject === "string" && raw.relatedProject.trim()
      ? raw.relatedProject.trim()
      : "Engineering Notes"

  const seoRaw =
    raw.seo && typeof raw.seo === "object"
      ? (raw.seo as Record<string, unknown>)
      : {}

  const metaTitle =
    typeof seoRaw.metaTitle === "string" && seoRaw.metaTitle.trim()
      ? seoRaw.metaTitle.trim()
      : title

  const metaDescription =
    typeof seoRaw.metaDescription === "string" && seoRaw.metaDescription.trim()
      ? seoRaw.metaDescription.trim()
      : excerpt

  const keywords = normalizeStringArray(seoRaw.keywords, 20)
  const ogTitle =
    typeof seoRaw.ogTitle === "string" && seoRaw.ogTitle.trim()
      ? seoRaw.ogTitle.trim()
      : metaTitle

  const ogDescription =
    typeof seoRaw.ogDescription === "string" && seoRaw.ogDescription.trim()
      ? seoRaw.ogDescription.trim()
      : metaDescription

  const ogImage =
    typeof seoRaw.ogImage === "string" ? seoRaw.ogImage.trim() : ""
  if (!isSafeUrlOrPath(ogImage)) {
    return { error: "OG image must be an http(s) URL or root-relative path." }
  }

  const canonicalUrl =
    typeof seoRaw.canonicalUrl === "string" && seoRaw.canonicalUrl.trim()
      ? seoRaw.canonicalUrl.trim()
      : undefined
  if (canonicalUrl && !isSafeUrlOrPath(canonicalUrl)) {
    return { error: "Canonical URL must be an http(s) URL or root-relative path." }
  }

  const data: Omit<BlogPost, "id" | "createdAt" | "updatedAt"> = {
    slug,
    index,
    title,
    excerpt,
    category,
    publishedAt: publishedAtRaw,
    readingTime,
    featured,
    status,
    relatedProject,
    tags,
    keyTakeaways,
    content,
    seo: {
      metaTitle,
      metaDescription,
      keywords: keywords.length > 0 ? keywords : tags,
      ogTitle,
      ogDescription,
      ogImage,
      ...(canonicalUrl ? { canonicalUrl } : {}),
    },
  }

  return { data }
}
