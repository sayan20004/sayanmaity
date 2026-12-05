import Link from "next/link"
import { ArrowUp } from "lucide-react"

import { portfolioConfig } from "@/data/portfolio"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

export function SiteFooter() {
  const { profile } = portfolioConfig

  return (
    <footer className="mt-auto border-t border-border/60 py-8">
      <div className="mx-auto flex max-w-4xl flex-col items-start justify-between gap-4 px-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:px-6">
        <p>
          &copy; 2026 {profile.name}. Built with Next.js &amp;{" "}
          <a
            href="https://ui.shadcn.com/"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4 hover:text-foreground"
          >
            shadcn/ui
          </a>
          .
        </p>
        <div className="flex items-center gap-2">
          <Link
            href="/blog"
            className={cn(
              buttonVariants({ variant: "ghost", size: "xs" }),
              "text-muted-foreground hover:text-foreground"
            )}
          >
            Blog
          </Link>
          <Link
            href="/admin"
            className={cn(
              buttonVariants({ variant: "ghost", size: "xs" }),
              "text-muted-foreground hover:text-foreground"
            )}
          >
            CMS
          </Link>
          <a
            href="#top"
            className={cn(
              buttonVariants({ variant: "ghost", size: "xs" }),
              "gap-1 text-muted-foreground hover:text-foreground"
            )}
          >
            Back to top
            <ArrowUp className="size-3" />
          </a>
        </div>
      </div>
    </footer>
  )
}
