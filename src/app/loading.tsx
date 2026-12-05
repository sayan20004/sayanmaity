import { BlurLoadingSkeleton } from "@/components/blur-loading-skeleton"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

export default function HomeLoading() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <BlurLoadingSkeleton variant="home" />
      </main>
      <SiteFooter />
    </div>
  )
}
