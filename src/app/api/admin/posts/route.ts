import { isAdminAuthenticated } from "@/lib/admin-auth"
import { invalidateBlogCaches } from "@/lib/blog-revalidation"
import {
  createAdminBlogPost,
  getAdminBlogPosts,
} from "@/lib/blog-repository"
import { validateBlogPostPayload } from "@/lib/blog-validation"
import { isMongoConfigured } from "@/lib/mongodb"

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  const result = await getAdminBlogPosts()
  return Response.json(result)
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (!isMongoConfigured()) {
    return Response.json(
      { error: "MONGODB_URI is not configured in environment variables." },
      { status: 503 }
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 })
  }

  const parsed = validateBlogPostPayload(body)
  if ("error" in parsed) {
    return Response.json({ error: parsed.error }, { status: 400 })
  }

  try {
    const created = await createAdminBlogPost(parsed.data)
    invalidateBlogCaches([created.slug])
    return Response.json({ post: created }, { status: 201 })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create blog post."
    const status = message.includes("already exists") ? 409 : 500
    return Response.json({ error: message }, { status })
  }
}
