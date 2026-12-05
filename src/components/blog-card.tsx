import Link from "next/link"
import { ArrowUpRight, Calendar, Clock } from "lucide-react"

import { formatBlogDate, type BlogPost } from "@/data/blog"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

interface BlogCardProps {
  post: BlogPost
  className?: string
  showFeaturedBadge?: boolean
  onTagClick?: (tag: string) => void
}

export function BlogCard({
  post,
  className,
  showFeaturedBadge = false,
  onTagClick,
}: BlogCardProps) {
  const postHref = `/blog/${post.slug}`

  return (
    <Card
      className={cn(
        "flex h-full flex-col justify-between transition-all hover:ring-foreground/25",
        className
      )}
    >
      <div className="space-y-4">
        <CardHeader className="gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs text-muted-foreground">
              <span>{post.index}</span>
              <span aria-hidden="true">/</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="size-3" />
                {formatBlogDate(post.publishedAt)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3" />
                {post.readingTime}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {showFeaturedBadge && post.featured && (
                <Badge variant="secondary" className="text-[11px]">
                  Featured
                </Badge>
              )}
              <Badge variant="outline" className="text-[11px]">
                {post.category}
              </Badge>
            </div>
          </div>

          <CardTitle className="text-lg leading-snug">
            <Link
              href={postHref}
              className="transition-colors hover:underline underline-offset-4"
            >
              {post.title}
            </Link>
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-sm leading-relaxed text-muted-foreground">
            {post.excerpt}
          </p>

          <div className="flex flex-wrap gap-1.5">
            {post.tags.map((tag) =>
              onTagClick ? (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onTagClick(tag)}
                  className="rounded-4xl transition-opacity hover:opacity-80"
                >
                  <Badge
                    variant="secondary"
                    className="cursor-pointer font-normal text-[11px]"
                  >
                    {tag}
                  </Badge>
                </button>
              ) : (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="font-normal text-[11px]"
                >
                  {tag}
                </Badge>
              )
            )}
          </div>
        </CardContent>
      </div>

      <CardFooter className="mt-4 justify-between gap-2 py-3">
        <span className="font-mono text-[11px] text-muted-foreground">
          {post.relatedProject}
        </span>
        <Link
          href={postHref}
          className={cn(
            buttonVariants({ variant: "ghost", size: "sm" }),
            "group/btn h-7 px-2 text-xs"
          )}
        >
          Read article
          <ArrowUpRight className="size-3.5 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
        </Link>
      </CardFooter>
    </Card>
  )
}
