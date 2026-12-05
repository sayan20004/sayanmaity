import { BlurLoadingSkeleton } from "@/components/blur-loading-skeleton"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

export default function BlogDetailLoading() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 sm:px-6">
        <BlurLoadingSkeleton variant="blog-detail" />
      </main>
      <SiteFooter />
    </div>
  )
}
