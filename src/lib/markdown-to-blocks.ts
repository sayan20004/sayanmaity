import {
  slugifyText,
  type BlogBlock,
  type BlogCategory,
  type BlogKeyTakeaway,
} from "@/data/blog"

export interface ParsedMarkdownImport {
  title?: string
  slug?: string
  excerpt?: string
  category?: BlogCategory
  publishedAt?: string
  relatedProject?: string
  tags?: string[]
  metaTitle?: string
  metaDescription?: string
  keywords?: string[]
  ogTitle?: string
  ogDescription?: string
  ogImage?: string
  blocks: BlogBlock[]
  suggestedTakeaways: BlogKeyTakeaway[]
}

const VALID_CATEGORIES = new Set<string>([
  "Mobile & Real-Time",
  "Full-Stack & SaaS",
  "CMS & Web",
  "QA & Validation",
])

function parseCommaOrArrayValue(rawValue: string): string[] {
  const trimmed = rawValue.trim()
  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    return trimmed
      .slice(1, -1)
      .split(",")
      .map((item) => item.trim().replace(/^["']|["']$/g, ""))
      .filter(Boolean)
  }
  return trimmed
    .split(",")
    .map((item) => item.trim().replace(/^["']|["']$/g, ""))
    .filter(Boolean)
}

function parseFrontmatter(source: string): {
  meta: Record<string, string>
  body: string
} {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
  if (!match) {
    return { meta: {}, body: source }
  }

  const meta: Record<string, string> = {}
  for (const line of match[1].split(/\r?\n/)) {
    const colonIdx = line.indexOf(":")
    if (colonIdx === -1) continue
    const key = line.slice(0, colonIdx).trim()
    const val = line
      .slice(colonIdx + 1)
      .trim()
      .replace(/^["']|["']$/g, "")
    if (key) {
      meta[key] = val
    }
  }

  return { meta, body: match[2] }
}

/** Parses Markdown (with optional YAML frontmatter) into structured BlogBlocks. */
export function parseMarkdownToBlogImport(rawInput: string): ParsedMarkdownImport {
  const { meta, body } = parseFrontmatter(rawInput.trim())
  const lines = body.split(/\r?\n/)

  const blocks: BlogBlock[] = []
  const usedHeadingIds = new Set<string>()
  let paragraphLines: string[] = []
  let listItems: string[] = []
  let quoteLines: string[] = []
  let inCode = false
  let codeLanguage = "ts"
  let codeFilename: string | undefined
  let codeLines: string[] = []
  let extractedTitle = meta.title

  const flushParagraph = () => {
    if (paragraphLines.length === 0) return
    const text = paragraphLines.join(" ").trim()
    if (text) blocks.push({ type: "paragraph", text })
    paragraphLines = []
  }

  const flushList = () => {
    if (listItems.length === 0) return
    blocks.push({ type: "list", items: listItems })
    listItems = []
  }

  const flushQuote = () => {
    if (quoteLines.length === 0) return
    const first = quoteLines[0] ?? ""
    const boldTitleMatch = first.match(/^\*\*(.+?)\*\*$/)
    if (boldTitleMatch && quoteLines.length > 1) {
      blocks.push({
        type: "callout",
        title: boldTitleMatch[1].trim(),
        text: quoteLines.slice(1).join(" ").trim(),
      })
    } else {
      blocks.push({
        type: "callout",
        title: "Key Note",
        text: quoteLines.join(" ").trim(),
      })
    }
    quoteLines = []
  }

  for (const line of lines) {
    if (inCode) {
      if (line.trim().startsWith("```")) {
        blocks.push({
          type: "code",
          language: codeLanguage,
          filename: codeFilename,
          code: codeLines.join("\n"),
        })
        inCode = false
        codeLines = []
        codeFilename = undefined
      } else {
        codeLines.push(line)
      }
      continue
    }

    const fenceMatch = line.match(/^```([^\s]*)(?:\s+(.+))?$/)
    if (fenceMatch) {
      flushParagraph()
      flushList()
      flushQuote()
      inCode = true
      codeLanguage = fenceMatch[1]?.trim() || "ts"
      codeFilename = fenceMatch[2]?.trim() || undefined
      continue
    }

    if (!line.trim()) {
      flushParagraph()
      flushList()
      flushQuote()
      continue
    }

    const h1Match = line.match(/^#\s+(.+)$/)
    if (h1Match && !extractedTitle) {
      extractedTitle = h1Match[1].trim()
      continue
    }

    const headingMatch = line.match(/^#{1,3}\s+(.+)$/)
    if (headingMatch) {
      flushParagraph()
      flushList()
      flushQuote()
      const text = headingMatch[1].trim()
      const baseId = slugifyText(text) || `section-${blocks.length + 1}`
      let uniqueId = baseId
      let counter = 2
      while (usedHeadingIds.has(uniqueId)) {
        uniqueId = `${baseId}-${counter}`
        counter += 1
      }
      usedHeadingIds.add(uniqueId)
      blocks.push({ type: "heading", id: uniqueId, text })
      continue
    }

    const listMatch = line.match(/^[-*]\s+(.+)$/)
    if (listMatch) {
      flushParagraph()
      flushQuote()
      listItems.push(listMatch[1].trim())
      continue
    }

    const quoteMatch = line.match(/^>\s?(.*)$/)
    if (quoteMatch) {
      flushParagraph()
      flushList()
      if (quoteMatch[1].trim()) {
        quoteLines.push(quoteMatch[1].trim())
      }
      continue
    }

    flushList()
    flushQuote()
    paragraphLines.push(line.trim())
  }

  flushParagraph()
  flushList()
  flushQuote()

  const headings = blocks.filter(
    (block): block is Extract<BlogBlock, { type: "heading" }> =>
      block.type === "heading"
  )

  const suggestedTakeaways: BlogKeyTakeaway[] = headings
    .slice(0, 3)
    .map((h) => ({ text: h.text, sectionId: h.id }))

  return {
    title: extractedTitle,
    slug: meta.slug ? slugifyText(meta.slug) : undefined,
    excerpt: meta.excerpt || meta.description,
    category:
      meta.category && VALID_CATEGORIES.has(meta.category)
        ? (meta.category as BlogCategory)
        : undefined,
    publishedAt:
      meta.publishedAt && /^\d{4}-\d{2}-\d{2}$/.test(meta.publishedAt)
        ? meta.publishedAt
        : undefined,
    relatedProject: meta.relatedProject,
    tags: meta.tags ? parseCommaOrArrayValue(meta.tags) : undefined,
    metaTitle: meta.metaTitle,
    metaDescription: meta.metaDescription,
    keywords: meta.keywords ? parseCommaOrArrayValue(meta.keywords) : undefined,
    ogTitle: meta.ogTitle,
    ogDescription: meta.ogDescription,
    ogImage: meta.ogImage,
    blocks,
    suggestedTakeaways,
  }
}
