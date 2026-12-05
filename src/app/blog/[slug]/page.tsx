import { Suspense } from "react"
import type { Metadata } from "next"
import { cacheLife, cacheTag } from "next/cache"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
} from "lucide-react"

import {
  blogPosts as seedBlogPosts,
  formatBlogDate,
  getAdjacentBlogPosts,
  getRelatedBlogPosts,
} from "@/data/blog"
import { portfolioConfig } from "@/data/portfolio"
import {
  getPublishedBlogPostBySlug,
  getPublishedBlogPosts,
} from "@/lib/blog-repository"
import { cn } from "@/lib/utils"
import { BlogArticleContent } from "@/components/blog-article-content"
import { BlogCard } from "@/components/blog-card"
import { BlogTableOfContents } from "@/components/blog-toc"
import { CopyArticleLinkButton } from "@/components/copy-article-link-button"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

interface BlogDetailPageProps {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const posts = await getPublishedBlogPosts()
  const source = posts.length > 0 ? posts : seedBlogPosts
  return source.map((post) => ({
    slug: post.slug,
  }))
}

export async function generateMetadata({
  params,
}: BlogDetailPageProps): Promise<Metadata> {
  "use cache"
  cacheLife("hours")
  const { slug } = await params
  cacheTag("blog-posts", `blog-post-${slug}`)
  const post = await getPublishedBlogPostBySlug(slug)

  if (!post) {
    return {
      title: `Article Not Found — ${portfolioConfig.profile.name}`,
    }
  }

  const metaTitle = post.seo.metaTitle || post.title
  const metaDescription = post.seo.metaDescription || post.excerpt
  const ogTitle = post.seo.ogTitle || metaTitle
  const ogDescription = post.seo.ogDescription || metaDescription
  const keywords =
    post.seo.keywords.length > 0 ? post.seo.keywords : post.tags

  return {
    title: `${metaTitle} — ${portfolioConfig.profile.name}`,
    description: metaDescription,
    keywords,
    authors: [
      {
        name: portfolioConfig.profile.name,
        url: portfolioConfig.profile.website,
      },
    ],
    alternates: post.seo.canonicalUrl
      ? { canonical: post.seo.canonicalUrl }
      : undefined,
    openGraph: {
      type: "article",
      title: ogTitle,
      description: ogDescription,
      url: `/blog/${post.slug}`,
      siteName: portfolioConfig.profile.name,
      publishedTime: `${post.publishedAt}T00:00:00.000Z`,
      modifiedTime: post.updatedAt || `${post.publishedAt}T00:00:00.000Z`,
      section: post.category,
      tags: keywords,
      ...(post.seo.ogImage
        ? {
            images: [
              {
                url: post.seo.ogImage,
                width: 1200,
                height: 630,
                alt: ogTitle,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      ...(post.seo.ogImage ? { images: [post.seo.ogImage] } : {}),
    },
  }
}

async function BlogPostArticleView({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const [post, allPosts] = await Promise.all([
    getPublishedBlogPostBySlug(slug),
    getPublishedBlogPosts(),
  ])

  if (!post) {
    notFound()
  }

  const { profile } = portfolioConfig
  const { previous, next } = getAdjacentBlogPosts(post.slug, allPosts)
  const relatedPosts = getRelatedBlogPosts(post, 2, allPosts)
  const headings = post.content.filter(
    (block): block is Extract<(typeof post.content)[number], { type: "heading" }> =>
      block.type === "heading"
  )

  return (
    <>
      <article className="py-12 sm:py-16">
        <div className="space-y-6">
          <Link
            href="/blog"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "-ml-2 w-fit gap-1.5 text-muted-foreground hover:text-foreground"
            )}
          >
            <ArrowLeft className="size-3.5" />
            Back to all articles
          </Link>

          <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs text-muted-foreground">
            <span>{post.index}</span>
            <span aria-hidden="true">/</span>
            <Badge variant="outline" className="font-sans text-[11px]">
              {post.category}
            </Badge>
            <span className="inline-flex items-center gap-1">
              <Calendar className="size-3.5" />
              {formatBlogDate(post.publishedAt)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5" />
              {post.readingTime}
            </span>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {post.title}
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
              {post.excerpt}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div className="flex items-center gap-3">
              <Avatar className="size-9 border border-border">
                <AvatarFallback className="font-mono text-xs font-semibold">
                  {profile.initials}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium">{profile.name}</p>
                <p className="text-xs text-muted-foreground">
                  {profile.role} · Related project: {post.relatedProject}
                </p>
              </div>
            </div>

            <CopyArticleLinkButton />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {post.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="font-normal">
                {tag}
              </Badge>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_224px] lg:items-start">
          <div className="min-w-0 space-y-8">
            {(post.keyTakeaways.length > 0 || headings.length > 0) && (
              <>
                <Card className="bg-muted/30">
                  <CardContent className="space-y-4">
                    {post.keyTakeaways.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-mono text-xs font-medium tracking-wider text-muted-foreground uppercase">
                            Key Takeaways
                          </p>
                          <span className="font-mono text-[11px] text-muted-foreground">
                            Click to jump
                          </span>
                        </div>
                        <ul className="space-y-1">
                          {post.keyTakeaways.map((takeaway) => (
                            <li key={takeaway.text}>
                              <a
                                href={`#${takeaway.sectionId}`}
                                className="group -mx-2 flex items-start justify-between gap-3 rounded-lg px-2 py-1.5 text-sm leading-relaxed text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
                              >
                                <span className="flex items-start gap-2.5">
                                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-foreground" />
                                  <span>{takeaway.text}</span>
                                </span>
                                <ArrowDownRight className="mt-0.5 size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:text-foreground" />
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {headings.length > 0 && (
                      <>
                        {post.keyTakeaways.length > 0 && (
                          <Separator className="lg:hidden" />
                        )}
                        <div className="space-y-2 lg:hidden">
                          <p className="font-mono text-xs font-medium tracking-wider text-muted-foreground uppercase">
                            In this article
                          </p>
                          <nav aria-label="Article sections">
                            <ol className="space-y-1">
                              {headings.map((heading, index) => (
                                <li key={heading.id}>
                                  <a
                                    href={`#${heading.id}`}
                                    className="group -mx-2 flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
                                  >
                                    <span className="flex items-baseline gap-2">
                                      <span className="font-mono text-[11px]">
                                        {String(index + 1).padStart(2, "0")}
                                      </span>
                                      <span>{heading.text}</span>
                                    </span>
                                    <ArrowDownRight className="size-3.5 shrink-0 opacity-70 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:opacity-100" />
                                  </a>
                                </li>
                              ))}
                            </ol>
                          </nav>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>

                <Separator />
              </>
            )}

            <BlogArticleContent blocks={post.content} />
          </div>

          {headings.length > 0 && (
            <aside className="hidden lg:sticky lg:top-20 lg:block">
              <BlogTableOfContents headings={headings} />
            </aside>
          )}
        </div>
      </article>

      {(previous || next) && (
        <>
          <Separator />
          <nav
            aria-label="Article navigation"
            className="grid grid-cols-1 gap-4 py-10 sm:grid-cols-2"
          >
            {previous ? (
              <Link
                href={`/blog/${previous.slug}`}
                className="group rounded-xl border border-border/80 bg-card/50 p-4 transition-colors hover:border-border hover:bg-card"
              >
                <p className="mb-1 flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                  <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
                  Previous article
                </p>
                <p className="text-sm font-medium tracking-tight group-hover:underline underline-offset-4">
                  {previous.title}
                </p>
              </Link>
            ) : (
              <div className="hidden sm:block" />
            )}

            {next && (
              <Link
                href={`/blog/${next.slug}`}
                className="group rounded-xl border border-border/80 bg-card/50 p-4 text-left transition-colors hover:border-border hover:bg-card sm:text-right"
              >
                <p className="mb-1 flex items-center gap-1.5 font-mono text-xs text-muted-foreground sm:justify-end">
                  Next article
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </p>
                <p className="text-sm font-medium tracking-tight group-hover:underline underline-offset-4">
                  {next.title}
                </p>
              </Link>
            )}
          </nav>
        </>
      )}

      {relatedPosts.length > 0 && (
        <>
          <Separator />
          <section className="py-10 sm:py-12">
            <div className="mb-6 flex items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
                  Continue Reading
                </p>
                <h2 className="text-xl font-semibold tracking-tight">
                  More articles
                </h2>
              </div>
              <Link
                href="/blog"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "gap-1.5"
                )}
              >
                All articles
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {relatedPosts.map((related) => (
                <BlogCard key={related.slug} post={related} />
              ))}
            </div>
          </section>
        </>
      )}
    </>
  )
}

export default function BlogDetailPage({ params }: BlogDetailPageProps) {
  return (
    <div id="top" className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 sm:px-6">
        <Suspense
          fallback={
            <div className="py-16 text-sm text-muted-foreground">
              Loading article...
            </div>
          }
        >
          <BlogPostArticleView params={params} />
        </Suspense>
      </main>

      <SiteFooter />
    </div>
  )
}
