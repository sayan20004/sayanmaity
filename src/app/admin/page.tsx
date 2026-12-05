import { Suspense } from "react"
import type { Metadata } from "next"
import { io } from "next/cache"

import {
  isAdminAuthenticated,
  isAdminPasswordConfigured,
} from "@/lib/admin-auth"
import { getAdminBlogPosts } from "@/lib/blog-repository"
import { isMongoConfigured } from "@/lib/mongodb"
import { AdminDashboard } from "@/components/admin/admin-dashboard"
import { AdminLogin } from "@/components/admin/admin-login"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

export const metadata: Metadata = {
  title: "Blog Admin CMS — Sayan Maity",
  robots: {
    index: false,
    follow: false,
  },
}

async function AdminContentLoader() {
  const adminConfigured = isAdminPasswordConfigured()
  const mongoConfigured = isMongoConfigured()
  const authenticated = await isAdminAuthenticated()

  if (!adminConfigured || !authenticated) {
    return (
      <AdminLogin
        adminConfigured={adminConfigured}
        mongoConfigured={mongoConfigured}
      />
    )
  }

  const { posts, mongoConnected, error } = await getAdminBlogPosts()
  await io()
  const defaultPublishedAt = new Date().toISOString().slice(0, 10)

  return (
    <AdminDashboard
      initialPosts={posts}
      mongoConnected={mongoConnected}
      mongoError={error}
      defaultPublishedAt={defaultPublishedAt}
    />
  )
}

export default function AdminPage() {
  return (
    <div id="top" className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <Suspense
          fallback={
            <p className="py-16 text-sm text-muted-foreground">
              Loading Admin CMS...
            </p>
          }
        >
          <AdminContentLoader />
        </Suspense>
      </main>

      <SiteFooter />
    </div>
  )
}
