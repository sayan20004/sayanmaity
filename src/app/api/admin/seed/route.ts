import { isAdminAuthenticated } from "@/lib/admin-auth"
import { invalidateBlogCaches } from "@/lib/blog-revalidation"
import { seedMissingDefaultPosts } from "@/lib/blog-repository"
import { isMongoConfigured } from "@/lib/mongodb"

export async function POST() {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (!isMongoConfigured()) {
    return Response.json(
      { error: "MONGODB_URI is not configured in environment variables." },
      { status: 503 }
    )
  }

  try {
    const result = await seedMissingDefaultPosts()
    invalidateBlogCaches()
    return Response.json(result)
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to seed blog posts.",
      },
      { status: 500 }
    )
  }
}
