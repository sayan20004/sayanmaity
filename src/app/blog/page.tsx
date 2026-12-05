import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { portfolioConfig } from "@/data/portfolio"
import { getPublishedBlogPosts } from "@/lib/blog-repository"
import { cn } from "@/lib/utils"
import { BlogExplorer } from "@/components/blog-explorer"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

export const metadata: Metadata = {
  title: `Blog — ${portfolioConfig.profile.name}`,
  description:
    "Engineering articles and technical notes by Sayan Maity covering real-time mobile apps, full-stack SaaS architecture, CMS systems, and QA validation.",
  keywords: [
    "Sayan Maity blog",
    "Next.js engineering",
    "MongoDB CMS",
    "Socket.IO real-time sync",
    "Full-stack SaaS",
    "QA feature validation",
  ],
  openGraph: {
    type: "website",
    title: `Blog — ${portfolioConfig.profile.name}`,
    description:
      "Practical engineering notes on real-time mobility apps, multi-role SaaS dashboards, custom CMS workflows, and validated billing software.",
    url: "/blog",
  },
}

async function BlogListLoader() {
  const posts = await getPublishedBlogPosts()

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
            Writing &amp; Technical Notes
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Blog
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Practical engineering notes from building real-time mobility apps,
            multi-role SaaS dashboards, custom CMS workflows, and validated
            billing software.
          </p>
        </div>
        <Badge variant="outline" className="w-fit font-mono text-xs">
          {posts.length} published articles
        </Badge>
      </div>

      <Separator className="my-8" />

      <BlogExplorer posts={posts} />
    </>
  )
}

export default function BlogPage() {
  return (
    <div id="top" className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 sm:px-6">
        <section className="py-12 sm:py-16">
          <div className="mb-6">
            <Link
              href="/"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "-ml-2 w-fit gap-1.5 text-muted-foreground hover:text-foreground"
              )}
            >
              <ArrowLeft className="size-3.5" />
              Back to portfolio
            </Link>
          </div>

          <Suspense
            fallback={
              <p className="text-sm text-muted-foreground">Loading articles...</p>
            }
          >
            <BlogListLoader />
          </Suspense>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
