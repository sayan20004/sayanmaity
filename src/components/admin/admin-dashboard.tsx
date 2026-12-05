"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowUpRight,
  Database,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react"

import { formatBlogDate, type BlogPost } from "@/data/blog"
import { cn } from "@/lib/utils"
import { BlogPostEditor } from "@/components/admin/blog-post-editor"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface AdminDashboardProps {
  initialPosts: BlogPost[]
  mongoConnected: boolean
  mongoError?: string
  defaultPublishedAt: string
}

export function AdminDashboard({
  initialPosts,
  mongoConnected,
  mongoError,
  defaultPublishedAt,
}: AdminDashboardProps) {
  const router = useRouter()
  const [posts, setPosts] = React.useState<BlogPost[]>(initialPosts)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState<string>("all")
  const [mode, setMode] = React.useState<"list" | "create" | "edit">("list")
  const [editingPost, setEditingPost] = React.useState<BlogPost | null>(null)
  const [deleteTarget, setDeleteTarget] = React.useState<BlogPost | null>(null)
  const [busyAction, setBusyAction] = React.useState(false)
  const [notice, setNotice] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(mongoError ?? null)

  const refreshPosts = async () => {
    setBusyAction(true)
    setError(null)
    try {
      const response = await fetch("/api/admin/posts")
      if (response.status === 401) {
        router.refresh()
        return
      }
      const data = (await response.json()) as {
        posts?: BlogPost[]
        error?: string
      }
      if (data.posts) {
        setPosts(data.posts)
      }
      if (data.error) {
        setError(data.error)
      }
    } catch {
      setError("Failed to refresh posts from MongoDB.")
    } finally {
      setBusyAction(false)
    }
  }

  const handleSeedStarterPosts = async () => {
    setBusyAction(true)
    setError(null)
    setNotice(null)
    try {
      const response = await fetch("/api/admin/seed", { method: "POST" })
      const data = (await response.json()) as {
        insertedCount?: number
        error?: string
      }
      if (!response.ok) {
        setError(data.error ?? "Failed to seed default posts.")
        return
      }
      await refreshPosts()
      setNotice(
        `Seeded ${data.insertedCount ?? 0} starter posts into MongoDB.`
      )
    } catch {
      setError("Network error while seeding default posts.")
    } finally {
      setBusyAction(false)
    }
  }

  const handleTogglePublish = async (post: BlogPost) => {
    setBusyAction(true)
    setError(null)
    setNotice(null)
    const nextStatus = post.status === "published" ? "draft" : "published"

    try {
      const response = await fetch(
        `/api/admin/posts/${encodeURIComponent(post.slug)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...post, status: nextStatus }),
        }
      )
      const data = (await response.json()) as { post?: BlogPost; error?: string }
      if (!response.ok || !data.post) {
        setError(data.error ?? "Failed to update post status.")
        return
      }

      setPosts((prev) =>
        prev.map((item) => (item.slug === post.slug ? data.post! : item))
      )
      setNotice(`"${data.post.title}" is now ${nextStatus}.`)
    } catch {
      setError("Network error while updating status.")
    } finally {
      setBusyAction(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setBusyAction(true)
    setError(null)
    setNotice(null)

    try {
      const response = await fetch(
        `/api/admin/posts/${encodeURIComponent(deleteTarget.slug)}`,
        { method: "DELETE" }
      )
      if (!response.ok) {
        const data = (await response.json()) as { error?: string }
        setError(data.error ?? "Failed to delete post.")
        return
      }

      setPosts((prev) => prev.filter((item) => item.slug !== deleteTarget.slug))
      setNotice(`Deleted "${deleteTarget.title}" from MongoDB.`)
      setDeleteTarget(null)
    } catch {
      setError("Network error while deleting post.")
    } finally {
      setBusyAction(false)
    }
  }

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" })
    router.refresh()
  }

  const filteredPosts = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return posts.filter((post) => {
      if (statusFilter !== "all" && post.status !== statusFilter) return false
      if (!q) return true
      return (
        post.title.toLowerCase().includes(q) ||
        post.slug.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.seo.keywords.some((kw) => kw.toLowerCase().includes(q))
      )
    })
  }, [posts, searchQuery, statusFilter])

  const publishedCount = posts.filter((p) => p.status === "published").length
  const draftCount = posts.filter((p) => p.status === "draft").length

  if (mode === "create" || mode === "edit") {
    return (
      <BlogPostEditor
        initialPost={mode === "edit" ? editingPost : null}
        suggestedIndex={String(posts.length + 1).padStart(2, "0")}
        defaultPublishedAt={defaultPublishedAt}
        mongoConnected={mongoConnected}
        onCancel={() => {
          setMode("list")
          setEditingPost(null)
        }}
        onSaved={(savedPost) => {
          setPosts((prev) => {
            if (mode === "edit" && editingPost) {
              return prev.map((item) =>
                item.slug === editingPost.slug ? savedPost : item
              )
            }
            return [savedPost, ...prev]
          })
          setMode("list")
          setEditingPost(null)
          setNotice(
            `Saved "${savedPost.title}" (${savedPost.status}) to MongoDB.`
          )
        }}
      />
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
            MongoDB Content Management
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Blog CMS
          </h1>
          <p className="text-sm text-muted-foreground">
            Upload, edit, and manage blog articles, SEO meta tags, Open Graph
            cards, and keywords.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/blog"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            View Blog
            <ArrowUpRight className="size-3.5" />
          </Link>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleLogout}
          >
            <LogOut className="size-3.5" />
            Sign out
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setEditingPost(null)
              setMode("create")
            }}
          >
            <Plus className="size-3.5" />
            New Blog Post
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
        <Card size="sm">
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="font-mono text-[11px] text-muted-foreground uppercase">
                Database
              </p>
              <p className="text-sm font-medium">
                {mongoConnected ? "MongoDB Connected" : "Not Connected"}
              </p>
            </div>
            <Database
              className={cn(
                "size-4",
                mongoConnected ? "text-emerald-500" : "text-amber-500"
              )}
            />
          </CardContent>
        </Card>
        <Card size="sm">
          <CardContent>
            <p className="font-mono text-[11px] text-muted-foreground uppercase">
              Total Articles
            </p>
            <p className="text-xl font-semibold">{posts.length}</p>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardContent>
            <p className="font-mono text-[11px] text-muted-foreground uppercase">
              Published
            </p>
            <p className="text-xl font-semibold">{publishedCount}</p>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardContent>
            <p className="font-mono text-[11px] text-muted-foreground uppercase">
              Drafts
            </p>
            <p className="text-xl font-semibold">{draftCount}</p>
          </CardContent>
        </Card>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/50 bg-destructive/10 px-4 py-3 text-xs text-destructive"
        >
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-xl border border-border bg-muted/40 px-4 py-3 text-xs text-foreground">
          {notice}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={statusFilter}
          onValueChange={(value) => setStatusFilter(String(value))}
          className="no-scrollbar w-full overflow-x-auto overflow-y-hidden sm:w-auto"
        >
          <TabsList className="h-9 w-max">
            <TabsTrigger value="all" className="px-2.5 text-xs">
              All ({posts.length})
            </TabsTrigger>
            <TabsTrigger value="published" className="px-2.5 text-xs">
              Published ({publishedCount})
            </TabsTrigger>
            <TabsTrigger value="draft" className="px-2.5 text-xs">
              Drafts ({draftCount})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search posts or keywords..."
              className="h-9 pl-8 pr-8 text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded-sm p-0.5 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            onClick={refreshPosts}
            disabled={busyAction}
            aria-label="Refresh posts"
          >
            <RefreshCw className={cn("size-4", busyAction && "animate-spin")} />
          </Button>
        </div>
      </div>

      {filteredPosts.length === 0 ? (
        <Card className="border-dashed py-10 text-center">
          <CardContent className="flex flex-col items-center gap-3">
            <p className="text-sm text-muted-foreground">
              {mongoConnected
                ? "No blog posts found in MongoDB."
                : "Connect MongoDB to load and manage your blog posts."}
            </p>
            {mongoConnected && (
              <div className="flex flex-wrap justify-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setEditingPost(null)
                    setMode("create")
                  }}
                >
                  <Plus className="size-3.5" />
                  Create First Post
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busyAction}
                  onClick={handleSeedStarterPosts}
                >
                  Restore 5 Starter Posts
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredPosts.map((post) => (
            <Card key={post.slug}>
              <CardHeader className="gap-2 pb-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted-foreground">
                    <span>{post.index}</span>
                    <span>/</span>
                    <span>{formatBlogDate(post.publishedAt)}</span>
                    <Badge
                      variant={
                        post.status === "published" ? "default" : "secondary"
                      }
                      className="text-[11px] capitalize"
                    >
                      {post.status}
                    </Badge>
                    {post.featured && (
                      <Badge variant="outline" className="text-[11px]">
                        Featured
                      </Badge>
                    )}
                    <Badge variant="outline" className="text-[11px]">
                      {post.category}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      disabled={busyAction}
                      onClick={() => handleTogglePublish(post)}
                    >
                      {post.status === "published" ? "Unpublish" : "Publish"}
                    </Button>
                    {post.status === "published" && (
                      <Link
                        href={`/blog/${post.slug}`}
                        target="_blank"
                        className={cn(
                          buttonVariants({ variant: "ghost", size: "xs" })
                        )}
                      >
                        View
                        <ArrowUpRight className="size-3" />
                      </Link>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={() => {
                        setEditingPost(post)
                        setMode("edit")
                      }}
                    >
                      <Pencil className="size-3" />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => setDeleteTarget(post)}
                      aria-label={`Delete ${post.title}`}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>

                <CardTitle className="text-base">{post.title}</CardTitle>
                <CardDescription className="line-clamp-2 text-xs">
                  {post.excerpt}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 font-mono text-[11px] text-muted-foreground">
                <span>/blog/{post.slug}</span>
                <span>
                  Meta: {post.seo.metaTitle ? "Ready" : "Fallback"} · OG:{" "}
                  {post.seo.ogImage ? "Custom Image" : "Auto PNG"} ·{" "}
                  {post.seo.keywords.length} keywords
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
      >
        {deleteTarget && (
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete blog article?</DialogTitle>
              <DialogDescription>
                This permanently removes{" "}
                <span className="font-medium text-foreground">
                  {deleteTarget.title}
                </span>{" "}
                from MongoDB.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={busyAction}
                onClick={handleDelete}
              >
                Delete Permanently
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </div>
  )
}
