import { getMediaAssetById } from "@/lib/media-repository"
import { isMongoConfigured } from "@/lib/mongodb"

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function GET(_request: Request, { params }: RouteParams) {
  if (!isMongoConfigured()) {
    return new Response("Not Found", { status: 404 })
  }

  const { id } = await params
  const asset = await getMediaAssetById(id)
  if (!asset) {
    return new Response("Not Found", { status: 404 })
  }

  return new Response(new Uint8Array(asset.buffer), {
    status: 200,
    headers: {
      "Content-Type": asset.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  })
}
