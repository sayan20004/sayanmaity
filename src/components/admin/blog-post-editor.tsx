"use client"

import * as React from "react"
import {
  ArrowDown,
  ArrowUp,
  Eye,
  FileUp,
  Globe,
  ImagePlus,
  Plus,
  Save,
  Sparkles,
  Tag,
  Trash2,
} from "lucide-react"

import {
  blogCategories,
  estimateReadingTime,
  slugifyText,
  type BlogBlock,
  type BlogCategory,
  type BlogKeyTakeaway,
  type BlogPost,
  type BlogPostStatus,
} from "@/data/blog"
import { parseMarkdownToBlogImport } from "@/lib/markdown-to-blocks"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"

interface BlogPostEditorProps {
  initialPost?: BlogPost | null
  suggestedIndex?: string
  defaultPublishedAt: string
  mongoConnected: boolean
  onSaved: (post: BlogPost) => void
  onCancel: () => void
}

const SELECTABLE_CATEGORIES = blogCategories.filter(
  (c): c is BlogCategory => c !== "All"
)

function buildInitialDraft(
  initialPost: BlogPost | null | undefined,
  suggestedIndex: string,
  defaultPublishedAt: string
) {
  if (initialPost) {
    return {
      title: initialPost.title,
      slug: initialPost.slug,
      index: initialPost.index,
      excerpt: initialPost.excerpt,
      category: initialPost.category,
      publishedAt: initialPost.publishedAt,
      readingTime: initialPost.readingTime,
      featured: initialPost.featured,
      status: initialPost.status,
      relatedProject: initialPost.relatedProject,
      tagsInput: initialPost.tags.join(", "),
      keyTakeaways: initialPost.keyTakeaways,
      blocks: initialPost.content,
      metaTitle: initialPost.seo.metaTitle,
      metaDescription: initialPost.seo.metaDescription,
      keywordsInput: initialPost.seo.keywords.join(", "),
      ogTitle: initialPost.seo.ogTitle,
      ogDescription: initialPost.seo.ogDescription,
      ogImage: initialPost.seo.ogImage,
      canonicalUrl: initialPost.seo.canonicalUrl ?? "",
    }
  }

  return {
    title: "",
    slug: "",
    index: suggestedIndex,
    excerpt: "",
    category: "Full-Stack & SaaS" as BlogCategory,
    publishedAt: defaultPublishedAt,
    readingTime: "4 min read",
    featured: false,
    status: "published" as BlogPostStatus,
    relatedProject: "Engineering Notes",
    tagsInput: "",
    keyTakeaways: [] as BlogKeyTakeaway[],
    blocks: [
      {
        type: "heading",
        id: "overview",
        text: "Overview",
      },
      {
        type: "paragraph",
        text: "",
      },
    ] as BlogBlock[],
    metaTitle: "",
    metaDescription: "",
    keywordsInput: "",
    ogTitle: "",
    ogDescription: "",
    ogImage: "",
    canonicalUrl: "",
  }
}

export function BlogPostEditor({
  initialPost,
  suggestedIndex = "01",
  defaultPublishedAt,
  mongoConnected,
  onSaved,
  onCancel,
}: BlogPostEditorProps) {
  const isEditing = Boolean(initialPost)
  const init = React.useMemo(
    () => buildInitialDraft(initialPost, suggestedIndex, defaultPublishedAt),
    [initialPost, suggestedIndex, defaultPublishedAt]
  )

  const [title, setTitle] = React.useState(init.title)
  const [slug, setSlug] = React.useState(init.slug)
  const [slugEditedManually, setSlugEditedManually] = React.useState(isEditing)
  const [index, setIndex] = React.useState(init.index)
  const [excerpt, setExcerpt] = React.useState(init.excerpt)
  const [category, setCategory] = React.useState<BlogCategory>(init.category)
  const [publishedAt, setPublishedAt] = React.useState(init.publishedAt)
  const [readingTime, setReadingTime] = React.useState(init.readingTime)
  const [featured, setFeatured] = React.useState(init.featured)
  const [status, setStatus] = React.useState<BlogPostStatus>(init.status)
  const [relatedProject, setRelatedProject] = React.useState(
    init.relatedProject
  )
  const [tagsInput, setTagsInput] = React.useState(init.tagsInput)
  const [blocks, setBlocks] = React.useState<BlogBlock[]>(init.blocks)
  const [keyTakeaways, setKeyTakeaways] = React.useState<BlogKeyTakeaway[]>(
    init.keyTakeaways
  )

  // SEO / Meta / OG / Keywords state
  const [metaTitle, setMetaTitle] = React.useState(init.metaTitle)
  const [metaDescription, setMetaDescription] = React.useState(
    init.metaDescription
  )
  const [keywordsInput, setKeywordsInput] = React.useState(init.keywordsInput)
  const [ogTitle, setOgTitle] = React.useState(init.ogTitle)
  const [ogDescription, setOgDescription] = React.useState(init.ogDescription)
  const [ogImage, setOgImage] = React.useState(init.ogImage)
  const [canonicalUrl, setCanonicalUrl] = React.useState(init.canonicalUrl)

  // Markdown uploader & saving state
  const [markdownSource, setMarkdownSource] = React.useState("")
  const [importNotice, setImportNotice] = React.useState<string | null>(null)
  const [uploadingImage, setUploadingImage] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const headings = React.useMemo(
    () =>
      blocks.filter(
        (block): block is Extract<BlogBlock, { type: "heading" }> =>
          block.type === "heading"
      ),
    [blocks]
  )

  const parsedTags = React.useMemo(
    () =>
      tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    [tagsInput]
  )

  const parsedKeywords = React.useMemo(
    () =>
      keywordsInput
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean),
    [keywordsInput]
  )

  const handleTitleChange = (value: string) => {
    setTitle(value)
    if (!slugEditedManually) {
      setSlug(slugifyText(value))
    }
  }

  const applyMarkdownImport = (rawMarkdown: string) => {
    const parsed = parseMarkdownToBlogImport(rawMarkdown)
    if (parsed.title) {
      setTitle(parsed.title)
      if (!slugEditedManually) {
        setSlug(parsed.slug || slugifyText(parsed.title))
      }
    } else if (parsed.slug && !slugEditedManually) {
      setSlug(parsed.slug)
    }

    if (parsed.excerpt) setExcerpt(parsed.excerpt)
    if (parsed.category) setCategory(parsed.category)
    if (parsed.publishedAt) setPublishedAt(parsed.publishedAt)
    if (parsed.relatedProject) setRelatedProject(parsed.relatedProject)
    if (parsed.tags?.length) setTagsInput(parsed.tags.join(", "))
    if (parsed.metaTitle) setMetaTitle(parsed.metaTitle)
    if (parsed.metaDescription) setMetaDescription(parsed.metaDescription)
    if (parsed.keywords?.length) setKeywordsInput(parsed.keywords.join(", "))
    if (parsed.ogTitle) setOgTitle(parsed.ogTitle)
    if (parsed.ogDescription) setOgDescription(parsed.ogDescription)
    if (parsed.ogImage) setOgImage(parsed.ogImage)

    if (parsed.blocks.length > 0) {
      setBlocks(parsed.blocks)
      setReadingTime(estimateReadingTime(parsed.blocks))
    }
    if (parsed.suggestedTakeaways.length > 0 && keyTakeaways.length === 0) {
      setKeyTakeaways(parsed.suggestedTakeaways)
    }

    setImportNotice(
      `Imported ${parsed.blocks.length} content blocks from Markdown.`
    )
  }

  const handleMarkdownFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0]
    if (!file) return

    const text = await file.text()
    setMarkdownSource(text)
    applyMarkdownImport(text)
    event.target.value = ""
  }

  const handleOgImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0]
    if (!file) return

    setUploadingImage(true)
    setError(null)
    try {
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      })
      const data = (await response.json()) as { url?: string; error?: string }
      if (!response.ok || !data.url) {
        setError(data.error ?? "Failed to upload OG image.")
        return
      }
      setOgImage(data.url)
    } catch {
      setError("Network error while uploading OG image.")
    } finally {
      setUploadingImage(false)
      event.target.value = ""
    }
  }

  const addBlock = (type: BlogBlock["type"]) => {
    setBlocks((prev) => {
      switch (type) {
        case "heading":
          return [
            ...prev,
            {
              type: "heading",
              id: `section-${prev.length + 1}`,
              text: "New Section Heading",
            },
          ]
        case "paragraph":
          return [...prev, { type: "paragraph", text: "" }]
        case "list":
          return [...prev, { type: "list", items: ["Key point"] }]
        case "code":
          return [
            ...prev,
            {
              type: "code",
              language: "ts",
              filename: "example.ts",
              code: "",
            },
          ]
        case "callout":
          return [
            ...prev,
            { type: "callout", title: "Key Note", text: "" },
          ]
      }
    })
  }

  const updateBlock = (idx: number, nextBlock: BlogBlock) => {
    setBlocks((prev) => prev.map((b, i) => (i === idx ? nextBlock : b)))
  }

  const moveBlock = (idx: number, direction: -1 | 1) => {
    setBlocks((prev) => {
      const targetIdx = idx + direction
      if (targetIdx < 0 || targetIdx >= prev.length) return prev
      const copy = [...prev]
      const [item] = copy.splice(idx, 1)
      copy.splice(targetIdx, 0, item)
      return copy
    })
  }

  const removeBlock = (idx: number) => {
    setBlocks((prev) => prev.filter((_, i) => i !== idx))
  }

  const addTakeaway = () => {
    setKeyTakeaways((prev) => [
      ...prev,
      { text: "", sectionId: headings[0]?.id ?? "" },
    ])
  }

  const updateTakeaway = (idx: number, patch: Partial<BlogKeyTakeaway>) => {
    setKeyTakeaways((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    )
  }

  const removeTakeaway = (idx: number) => {
    setKeyTakeaways((prev) => prev.filter((_, i) => i !== idx))
  }

  const submitPost = async (targetStatus: BlogPostStatus) => {
    if (!mongoConnected) {
      setError("Connect MongoDB (MONGODB_URI in .env.local) before saving.")
      return
    }

    setSaving(true)
    setError(null)

    const payload = {
      title,
      slug,
      index,
      excerpt,
      category,
      publishedAt,
      readingTime,
      featured,
      status: targetStatus,
      relatedProject,
      tags: parsedTags,
      keyTakeaways,
      content: blocks,
      seo: {
        metaTitle: metaTitle.trim() || title.trim(),
        metaDescription: metaDescription.trim() || excerpt.trim(),
        keywords: parsedKeywords.length > 0 ? parsedKeywords : parsedTags,
        ogTitle: ogTitle.trim() || metaTitle.trim() || title.trim(),
        ogDescription:
          ogDescription.trim() || metaDescription.trim() || excerpt.trim(),
        ogImage: ogImage.trim(),
        canonicalUrl: canonicalUrl.trim() || undefined,
      },
    }

    try {
      const endpoint = isEditing
        ? `/api/admin/posts/${encodeURIComponent(initialPost!.slug)}`
        : "/api/admin/posts"
      const method = isEditing ? "PUT" : "POST"

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const data = (await response.json()) as { post?: BlogPost; error?: string }
      if (!response.ok || !data.post) {
        setError(data.error ?? "Failed to save blog post.")
        return
      }

      setStatus(targetStatus)
      onSaved(data.post)
    } catch {
      setError("Network error while saving blog post.")
    } finally {
      setSaving(false)
    }
  }

  const effectiveMetaTitle = metaTitle.trim() || title.trim() || "Untitled Article"
  const effectiveMetaDesc =
    metaDescription.trim() ||
    excerpt.trim() ||
    "Article meta description preview."
  const effectiveOgTitle = ogTitle.trim() || effectiveMetaTitle
  const effectiveOgDesc = ogDescription.trim() || effectiveMetaDesc

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
            {isEditing ? `Editing /blog/${initialPost?.slug}` : "New Blog Post"}
          </p>
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            {isEditing ? initialPost?.title : "Upload & Publish Article"}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={saving}
            onClick={() => submitPost("draft")}
          >
            Save Draft
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={saving}
            onClick={() => submitPost("published")}
          >
            <Save className="size-3.5" />
            {saving
              ? "Saving..."
              : isEditing && status === "published"
                ? "Update Published"
                : "Publish to MongoDB"}
          </Button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/50 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive"
        >
          {error}
        </div>
      )}

      <Tabs defaultValue="details" className="w-full">
        <TabsList className="no-scrollbar h-9 w-full justify-start overflow-x-auto overflow-y-hidden sm:w-max">
          <TabsTrigger value="details" className="px-3 text-xs">
            Details &amp; Markdown Upload
          </TabsTrigger>
          <TabsTrigger value="blocks" className="px-3 text-xs">
            Content Blocks ({blocks.length})
          </TabsTrigger>
          <TabsTrigger value="seo" className="px-3 text-xs">
            Meta, OG &amp; Keywords
          </TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="mt-5 space-y-6">
          <Card className="bg-muted/25">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <FileUp className="size-4" />
                    Upload Markdown Article (.md / .mdx)
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Upload a Markdown file (with optional YAML frontmatter for
                    title, tags, meta, OG, and keywords) or paste Markdown to
                    auto-build content blocks.
                  </CardDescription>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium hover:bg-muted">
                  <FileUp className="size-3.5" />
                  Choose .md File
                  <input
                    type="file"
                    accept=".md,.mdx,.txt,text/markdown,text/plain"
                    onChange={handleMarkdownFileUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                rows={4}
                value={markdownSource}
                onChange={(e) => setMarkdownSource(e.target.value)}
                placeholder={`---\ntitle: Scaling MongoDB Queries\nkeywords: mongodb, indexing, aggregation\nogTitle: Scaling MongoDB Queries\n---\n\n## Why compound indexes matter\nYour paragraph here...`}
                className="font-mono text-xs"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground">
                  {importNotice ?? "Supports ## Headings, lists, ```code```, and > callouts."}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  disabled={!markdownSource.trim()}
                  onClick={() => applyMarkdownImport(markdownSource)}
                >
                  <Sparkles className="size-3" />
                  Parse Markdown into Blocks
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Article Details</CardTitle>
              <CardDescription className="text-xs">
                Core metadata displayed on the landing page, /blog archive, and
                article header.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="post-title">Title</Label>
                  <Input
                    id="post-title"
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="Designing Reliable Real-Time State Sync..."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="post-slug">URL Slug (/blog/{slug || "..."})</Label>
                  <Input
                    id="post-slug"
                    value={slug}
                    onChange={(e) => {
                      setSlugEditedManually(true)
                      setSlug(slugifyText(e.target.value))
                    }}
                    placeholder="reliable-real-time-state-sync"
                    className="font-mono text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="post-excerpt">Excerpt / Summary</Label>
                <Textarea
                  id="post-excerpt"
                  rows={3}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Concise summary displayed on blog cards and article intro..."
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="post-category">Category</Label>
                  <select
                    id="post-category"
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as BlogCategory)
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
                  >
                    {SELECTABLE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="post-date">Published Date</Label>
                  <Input
                    id="post-date"
                    type="date"
                    value={publishedAt}
                    onChange={(e) => setPublishedAt(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="post-index">Index</Label>
                  <Input
                    id="post-index"
                    value={index}
                    onChange={(e) => setIndex(e.target.value)}
                    placeholder="06"
                    className="font-mono text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="post-project">Related Project</Label>
                  <Input
                    id="post-project"
                    value={relatedProject}
                    onChange={(e) => setRelatedProject(e.target.value)}
                    placeholder="Yatrayog / Cabkaro"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="post-reading-time">Reading Time</Label>
                    <button
                      type="button"
                      onClick={() => setReadingTime(estimateReadingTime(blocks))}
                      className="text-[11px] text-muted-foreground underline underline-offset-2 hover:text-foreground"
                    >
                      Auto
                    </button>
                  </div>
                  <Input
                    id="post-reading-time"
                    value={readingTime}
                    onChange={(e) => setReadingTime(e.target.value)}
                    placeholder="5 min read"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="post-status">Visibility</Label>
                  <select
                    id="post-status"
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as BlogPostStatus)
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="post-tags">Tags (comma-separated)</Label>
                <Input
                  id="post-tags"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="Next.js, MongoDB, TypeScript, RBAC"
                />
                {parsedTags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {parsedTags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="font-normal">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-sm">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="size-4 rounded border-border accent-primary"
                />
                <span>Feature this article on the landing page Blog section</span>
              </label>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="blocks" className="mt-5 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base">
                    Structured Content Blocks
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Headings automatically populate the clickable Table of
                    Contents and section anchor links.
                  </CardDescription>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => addBlock("heading")}
                  >
                    <Plus className="size-3" /> Heading
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => addBlock("paragraph")}
                  >
                    <Plus className="size-3" /> Paragraph
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => addBlock("list")}
                  >
                    <Plus className="size-3" /> List
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => addBlock("code")}
                  >
                    <Plus className="size-3" /> Code
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => addBlock("callout")}
                  >
                    <Plus className="size-3" /> Callout
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {blocks.map((block, idx) => (
                <div
                  key={`block-${idx}`}
                  className="space-y-3 rounded-xl border border-border bg-muted/20 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="outline" className="font-mono text-[11px] uppercase">
                      {idx + 1}. {block.type}
                    </Badge>
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        disabled={idx === 0}
                        onClick={() => moveBlock(idx, -1)}
                        aria-label="Move block up"
                      >
                        <ArrowUp className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        disabled={idx === blocks.length - 1}
                        onClick={() => moveBlock(idx, 1)}
                        aria-label="Move block down"
                      >
                        <ArrowDown className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => removeBlock(idx)}
                        aria-label="Remove block"
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>

                  {block.type === "heading" && (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="space-y-1">
                        <Label className="text-xs">Heading Text</Label>
                        <Input
                          value={block.text}
                          onChange={(e) => {
                            const nextText = e.target.value
                            updateBlock(idx, {
                              type: "heading",
                              text: nextText,
                              id: slugifyText(nextText) || block.id,
                            })
                          }}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Anchor ID (#)</Label>
                        <Input
                          value={block.id}
                          onChange={(e) =>
                            updateBlock(idx, {
                              ...block,
                              id: slugifyText(e.target.value),
                            })
                          }
                          className="font-mono text-xs"
                        />
                      </div>
                    </div>
                  )}

                  {block.type === "paragraph" && (
                    <Textarea
                      rows={3}
                      value={block.text}
                      onChange={(e) =>
                        updateBlock(idx, { type: "paragraph", text: e.target.value })
                      }
                      placeholder="Write paragraph text..."
                    />
                  )}

                  {block.type === "list" && (
                    <div className="space-y-1.5">
                      <Label className="text-xs">
                        Bullet Items (one per line)
                      </Label>
                      <Textarea
                        rows={4}
                        value={block.items.join("\n")}
                        onChange={(e) =>
                          updateBlock(idx, {
                            type: "list",
                            items: e.target.value.split("\n"),
                          })
                        }
                      />
                    </div>
                  )}

                  {block.type === "code" && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Input
                          value={block.filename ?? ""}
                          onChange={(e) =>
                            updateBlock(idx, {
                              ...block,
                              filename: e.target.value || undefined,
                            })
                          }
                          placeholder="Filename (e.g. route.ts)"
                          className="font-mono text-xs"
                        />
                        <Input
                          value={block.language}
                          onChange={(e) =>
                            updateBlock(idx, {
                              ...block,
                              language: e.target.value,
                            })
                          }
                          placeholder="Language (ts, js, bash)"
                          className="font-mono text-xs"
                        />
                      </div>
                      <Textarea
                        rows={5}
                        value={block.code}
                        onChange={(e) =>
                          updateBlock(idx, { ...block, code: e.target.value })
                        }
                        placeholder="Paste code snippet..."
                        className="font-mono text-xs"
                      />
                    </div>
                  )}

                  {block.type === "callout" && (
                    <div className="space-y-2.5">
                      <Input
                        value={block.title}
                        onChange={(e) =>
                          updateBlock(idx, { ...block, title: e.target.value })
                        }
                        placeholder="Callout title"
                      />
                      <Textarea
                        rows={2}
                        value={block.text}
                        onChange={(e) =>
                          updateBlock(idx, { ...block, text: e.target.value })
                        }
                        placeholder="Callout body text..."
                      />
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base">
                    Clickable Key Takeaways
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Each key takeaway links directly to a section heading in the
                    article.
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={addTakeaway}
                >
                  <Plus className="size-3" /> Add Takeaway
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {keyTakeaways.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No key takeaways added yet.
                </p>
              ) : (
                keyTakeaways.map((item, idx) => (
                  <div
                    key={`takeaway-${idx}`}
                    className="grid grid-cols-1 gap-2 rounded-lg border border-border p-3 sm:grid-cols-[1fr_200px_auto]"
                  >
                    <Input
                      value={item.text}
                      onChange={(e) =>
                        updateTakeaway(idx, { text: e.target.value })
                      }
                      placeholder="Key takeaway summary..."
                    />
                    <select
                      value={item.sectionId}
                      onChange={(e) =>
                        updateTakeaway(idx, { sectionId: e.target.value })
                      }
                      className="h-9 rounded-lg border border-input bg-background px-2 text-xs outline-none focus-visible:border-ring dark:bg-input/30"
                    >
                      {headings.length === 0 ? (
                        <option value="">No headings yet</option>
                      ) : (
                        headings.map((h) => (
                          <option key={h.id} value={h.id}>
                            #{h.id}
                          </option>
                        ))
                      )}
                    </select>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => removeTakeaway(idx)}
                      aria-label="Remove takeaway"
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="seo" className="mt-5 space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Globe className="size-4" />
                  SEO Meta, Open Graph &amp; Keywords
                </CardTitle>
                <CardDescription className="text-xs">
                  Stored in MongoDB and rendered in HTML &lt;head&gt; via
                  Next.js Metadata API.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <Label htmlFor="seo-meta-title">Meta Title</Label>
                    <span className="font-mono text-muted-foreground">
                      {effectiveMetaTitle.length}/60
                    </span>
                  </div>
                  <Input
                    id="seo-meta-title"
                    value={metaTitle}
                    onChange={(e) => setMetaTitle(e.target.value)}
                    placeholder={title || "Defaults to article title"}
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <Label htmlFor="seo-meta-desc">Meta Description</Label>
                    <span className="font-mono text-muted-foreground">
                      {effectiveMetaDesc.length}/160
                    </span>
                  </div>
                  <Textarea
                    id="seo-meta-desc"
                    rows={3}
                    value={metaDescription}
                    onChange={(e) => setMetaDescription(e.target.value)}
                    placeholder={excerpt || "Defaults to article excerpt"}
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="seo-keywords">
                      SEO Keywords (comma-separated)
                    </Label>
                    <button
                      type="button"
                      onClick={() => setKeywordsInput(tagsInput)}
                      className="text-[11px] text-muted-foreground underline underline-offset-2 hover:text-foreground"
                    >
                      Copy from tags
                    </button>
                  </div>
                  <Input
                    id="seo-keywords"
                    value={keywordsInput}
                    onChange={(e) => setKeywordsInput(e.target.value)}
                    placeholder="Next.js, MongoDB, Open Graph, TypeScript"
                  />
                  {parsedKeywords.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {parsedKeywords.map((kw) => (
                        <Badge
                          key={kw}
                          variant="outline"
                          className="gap-1 font-mono text-[11px]"
                        >
                          <Tag className="size-2.5" />
                          {kw}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                <Separator />

                <div className="space-y-1.5">
                  <Label htmlFor="seo-og-title">Open Graph Title (og:title)</Label>
                  <Input
                    id="seo-og-title"
                    value={ogTitle}
                    onChange={(e) => setOgTitle(e.target.value)}
                    placeholder={effectiveMetaTitle}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="seo-og-desc">
                    Open Graph Description (og:description)
                  </Label>
                  <Textarea
                    id="seo-og-desc"
                    rows={2}
                    value={ogDescription}
                    onChange={(e) => setOgDescription(e.target.value)}
                    placeholder={effectiveMetaDesc}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="seo-og-image">
                      Open Graph Image URL (og:image)
                    </Label>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs font-medium hover:bg-muted">
                      <ImagePlus className="size-3.5" />
                      {uploadingImage ? "Uploading..." : "Upload Image"}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        onChange={handleOgImageUpload}
                        disabled={uploadingImage}
                        className="sr-only"
                      />
                    </label>
                  </div>
                  <Input
                    id="seo-og-image"
                    value={ogImage}
                    onChange={(e) => setOgImage(e.target.value)}
                    placeholder="/api/media/... or https://... (leave blank for auto OG card)"
                    className="font-mono text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="seo-canonical">
                    Canonical URL (optional)
                  </Label>
                  <Input
                    id="seo-canonical"
                    value={canonicalUrl}
                    onChange={(e) => setCanonicalUrl(e.target.value)}
                    placeholder="https://www.sayanmaity.me/blog/..."
                    className="font-mono text-xs"
                  />
                </div>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <Eye className="size-4" />
                    Search &amp; Meta Preview
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="font-mono text-xs text-muted-foreground">
                    sayanmaity.me › blog › {slug || "your-slug"}
                  </p>
                  <p className="text-base font-medium text-blue-400">
                    {effectiveMetaTitle}
                  </p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {effectiveMetaDesc}
                  </p>
                  {(parsedKeywords.length > 0 || parsedTags.length > 0) && (
                    <p className="pt-1 font-mono text-[11px] text-muted-foreground">
                      meta[keywords]:{" "}
                      {(parsedKeywords.length > 0
                        ? parsedKeywords
                        : parsedTags
                      ).join(", ")}
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card className="overflow-hidden pt-0">
                {ogImage ? (
                  <div className="aspect-[1200/630] w-full overflow-hidden border-b border-border bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={ogImage}
                      alt={effectiveOgTitle}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-[1200/630] w-full flex-col justify-between border-b border-border bg-neutral-950 p-5 text-neutral-50">
                    <div className="flex items-center justify-between text-xs text-neutral-400">
                      <span className="font-mono">SM · Sayan Maity</span>
                      <span className="rounded-full border border-neutral-800 px-2.5 py-0.5">
                        {category}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <p className="line-clamp-2 text-lg font-semibold leading-snug">
                        {effectiveOgTitle}
                      </p>
                      <p className="line-clamp-2 text-xs text-neutral-400">
                        {effectiveOgDesc}
                      </p>
                    </div>
                    <p className="font-mono text-[11px] text-neutral-500">
                      Auto-generated /blog/{slug || "slug"}/opengraph-image
                    </p>
                  </div>
                )}

                <CardContent className="space-y-1 pt-4">
                  <p className="font-mono text-[11px] text-muted-foreground uppercase">
                    Open Graph Social Card Preview
                  </p>
                  <p className="text-sm font-medium">{effectiveOgTitle}</p>
                  <p className="line-clamp-2 text-xs text-muted-foreground">
                    {effectiveOgDesc}
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
