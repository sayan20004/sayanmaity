import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { getPublishedBlogPosts } from "@/lib/blog-repository"
import { cn } from "@/lib/utils"
import { BlogCard } from "@/components/blog-card"
import { buttonVariants } from "@/components/ui/button"

export async function BlogSection() {
  const allPosts = await getPublishedBlogPosts()
  const featuredCandidates = allPosts.filter((post) => post.featured)
  const displayPosts = (
    featuredCandidates.length > 0 ? featuredCandidates : allPosts
  ).slice(0, 3)

  return (
    <section id="blog" className="scroll-mt-20 py-14 sm:py-16">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
              03 / Writing &amp; Notes
            </p>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Blog
            </h2>
            <p className="max-w-xl text-sm text-muted-foreground">
              Engineering notes on real-time sync, multi-role SaaS architecture,
              CMS workflows, and software quality validation.
            </p>
          </div>
          <Link
            href="/blog"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "w-fit gap-1.5"
            )}
          >
            View all articles ({allPosts.length})
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        {displayPosts.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No articles published yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {displayPosts.map((post, index) => (
              <BlogCard
                key={post.slug}
                post={post}
                showFeaturedBadge={index === 0 && post.featured}
                className={
                  index === 0 && displayPosts.length === 3
                    ? "md:col-span-2"
                    : undefined
                }
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
