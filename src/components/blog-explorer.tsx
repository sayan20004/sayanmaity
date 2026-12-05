"use client"

import * as React from "react"
import { Search, X } from "lucide-react"

import { blogCategories, type BlogPost } from "@/data/blog"
import { BlogCard } from "@/components/blog-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface BlogExplorerProps {
  posts: BlogPost[]
}

export function BlogExplorer({ posts }: BlogExplorerProps) {
  const [selectedCategory, setSelectedCategory] = React.useState<string>("All")
  const [searchQuery, setSearchQuery] = React.useState<string>("")

  const filteredPosts = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()

    return posts.filter((post) => {
      const matchesCategory =
        selectedCategory === "All" || post.category === selectedCategory

      if (!matchesCategory) return false
      if (!q) return true

      return (
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.relatedProject.toLowerCase().includes(q) ||
        post.tags.some((tag) => tag.toLowerCase().includes(q)) ||
        post.seo.keywords.some((kw) => kw.toLowerCase().includes(q))
      )
    })
  }, [posts, selectedCategory, searchQuery])

  const handleTagClick = (tag: string) => {
    setSearchQuery((prev) =>
      prev.trim().toLowerCase() === tag.toLowerCase() ? "" : tag
    )
  }

  const isDefaultView = selectedCategory === "All" && searchQuery.trim() === ""

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={selectedCategory}
          onValueChange={(value) => setSelectedCategory(String(value))}
          className="no-scrollbar w-full overflow-x-auto overflow-y-hidden sm:w-auto"
        >
          <TabsList className="h-9 w-max">
            {blogCategories.map((category) => (
              <TabsTrigger key={category} value={category} className="px-2.5 text-xs">
                {category}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter articles or tags..."
              aria-label="Filter articles or tags"
              className="h-9 pl-8 pr-8 text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear article search"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded-sm p-0.5 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
          <Badge variant="outline" className="hidden shrink-0 font-mono text-xs sm:inline-flex">
            {filteredPosts.length} / {posts.length}
          </Badge>
        </div>
      </div>

      {filteredPosts.length === 0 ? (
        <Card className="border-dashed py-10 text-center">
          <CardContent className="flex flex-col items-center gap-3">
            <p className="text-sm text-muted-foreground">
              {posts.length === 0
                ? "No published articles yet."
                : "No articles match the current filter criteria."}
            </p>
            {posts.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedCategory("All")
                  setSearchQuery("")
                }}
              >
                Reset filters
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredPosts.map((post, index) => (
            <BlogCard
              key={post.slug}
              post={post}
              showFeaturedBadge={isDefaultView && index === 0 && post.featured}
              className={
                isDefaultView && index === 0 && filteredPosts.length % 2 === 1
                  ? "md:col-span-2"
                  : undefined
              }
              onTagClick={handleTagClick}
            />
          ))}
        </div>
      )}
    </div>
  )
}
