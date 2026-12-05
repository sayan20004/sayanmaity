import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { cn } from "@/lib/utils"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { buttonVariants } from "@/components/ui/button"

export default function BlogPostNotFound() {
  return (
    <div id="top" className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
        <div className="max-w-md space-y-4">
          <p className="font-mono text-xs tracking-wider text-muted-foreground uppercase">
            404 / Article Not Found
          </p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            This article could not be found
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            The blog post you requested may have been moved or does not exist.
            Browse all published engineering articles or return to the portfolio.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <Link
              href="/blog"
              className={cn(buttonVariants({ variant: "default", size: "sm" }), "gap-1.5")}
            >
              <ArrowLeft className="size-3.5" />
              Browse all articles
            </Link>
            <Link
              href="/"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              Return home
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
