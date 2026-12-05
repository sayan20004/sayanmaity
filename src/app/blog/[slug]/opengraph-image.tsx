import { ImageResponse } from "next/og"

import { portfolioConfig } from "@/data/portfolio"
import { getPublishedBlogPostBySlug } from "@/lib/blog-repository"

export const alt = "Blog article Open Graph preview"
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = "image/png"

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = await getPublishedBlogPostBySlug(slug)

  const title =
    post?.seo.ogTitle || post?.title || `${portfolioConfig.profile.name} Blog`
  const description =
    post?.seo.ogDescription || post?.excerpt || portfolioConfig.profile.about
  const category = post?.category || "Engineering Notes"
  const readingTime = post?.readingTime || "Article"

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0a0a0a",
          color: "#fafafa",
          padding: "56px 64px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                border: "1px solid #3f3f46",
                backgroundColor: "#18181b",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "16px",
                fontWeight: 700,
              }}
            >
              {portfolioConfig.profile.initials}
            </div>
            <span style={{ fontSize: "20px", fontWeight: 600 }}>
              {portfolioConfig.profile.name}
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              borderRadius: "9999px",
              border: "1px solid #3f3f46",
              backgroundColor: "#18181b",
              padding: "8px 18px",
              fontSize: "16px",
              color: "#d4d4d8",
            }}
          >
            {category} · {readingTime}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            maxWidth: "980px",
          }}
        >
          <div
            style={{
              fontSize: "48px",
              fontWeight: 700,
              lineHeight: 1.15,
              letterSpacing: "-0.02em",
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: "22px",
              lineHeight: 1.45,
              color: "#a1a1aa",
            }}
          >
            {description.slice(0, 175)}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #27272a",
            paddingTop: "20px",
            fontSize: "18px",
            color: "#a1a1aa",
          }}
        >
          <span>{portfolioConfig.profile.role}</span>
          <span>/blog/{slug}</span>
        </div>
      </div>
    ),
    { ...size }
  )
}
