import { isAdminAuthenticated } from "@/lib/admin-auth"
import { invalidateBlogCaches } from "@/lib/blog-revalidation"
import {
  deleteAdminBlogPost,
  getAdminBlogPostBySlug,
  updateAdminBlogPost,
} from "@/lib/blog-repository"
import { validateBlogPostPayload } from "@/lib/blog-validation"
import { isMongoConfigured } from "@/lib/mongodb"

interface RouteParams {
  params: Promise<{ slug: string }>
}

export async function GET(_request: Request, { params }: RouteParams) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (!isMongoConfigured()) {
    return Response.json(
      { error: "MONGODB_URI is not configured." },
      { status: 503 }
    )
  }

  const { slug } = await params
  const post = await getAdminBlogPostBySlug(slug)
  if (!post) {
    return Response.json({ error: "Post not found." }, { status: 404 })
  }

  return Response.json({ post })
}

export async function PUT(request: Request, { params }: RouteParams) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (!isMongoConfigured()) {
    return Response.json(
      { error: "MONGODB_URI is not configured." },
      { status: 503 }
    )
  }

  const { slug } = await params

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
    const updated = await updateAdminBlogPost(slug, parsed.data)
    invalidateBlogCaches([slug, updated.slug])
    return Response.json({ post: updated })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update blog post."
    const status = message.includes("not found")
      ? 404
      : message.includes("already uses")
        ? 409
        : 500
    return Response.json({ error: message }, { status })
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (!isMongoConfigured()) {
    return Response.json(
      { error: "MONGODB_URI is not configured." },
      { status: 503 }
    )
  }

  const { slug } = await params
  const deleted = await deleteAdminBlogPost(slug)
  if (!deleted) {
    return Response.json({ error: "Post not found." }, { status: 404 })
  }

  invalidateBlogCaches([slug])
  return Response.json({ ok: true })
}
