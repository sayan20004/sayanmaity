import { isAdminAuthenticated } from "@/lib/admin-auth"
import { saveMediaAsset } from "@/lib/media-repository"
import { isMongoConfigured } from "@/lib/mongodb"

const ALLOWED_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
])

const MAX_UPLOAD_BYTES = 2 * 1024 * 1024 // 2 MB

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

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return Response.json({ error: "Invalid multipart form data." }, { status: 400 })
  }

  const file = formData.get("file")
  if (!(file instanceof File)) {
    return Response.json({ error: "Image file is required." }, { status: 400 })
  }

  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return Response.json(
      { error: "Only PNG, JPEG, WebP, and GIF images are supported." },
      { status: 400 }
    )
  }

  if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
    return Response.json(
      { error: "Image size must be between 1 byte and 2 MB." },
      { status: 400 }
    )
  }

  try {
    const arrayBuffer = await file.arrayBuffer()
    const saved = await saveMediaAsset({
      filename: file.name || "og-image",
      contentType: file.type,
      buffer: Buffer.from(arrayBuffer),
    })

    return Response.json(saved, { status: 201 })
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to save image.",
      },
      { status: 500 }
    )
  }
}
