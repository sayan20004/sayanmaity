import { Suspense } from "react"

import { BlogSection } from "@/components/blog-section"
import { BlurLoadingSkeleton } from "@/components/blur-loading-skeleton"
import { ContactSection } from "@/components/contact-section"
import { ExperienceSection } from "@/components/experience-section"
import { HeroSection } from "@/components/hero-section"
import { ProjectsSection } from "@/components/projects-section"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { Separator } from "@/components/ui/separator"

export default function HomePage() {
  return (
    <div id="top" className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 sm:px-6">
        <HeroSection />
        <Separator />
        <ProjectsSection />
        <Separator />
        <ExperienceSection />
        <Separator />
        <Suspense fallback={<BlurLoadingSkeleton variant="blog-section" />}>
          <BlogSection />
        </Suspense>
        <Separator />
        <ContactSection />
      </main>
      <SiteFooter />
    </div>
  )
}
