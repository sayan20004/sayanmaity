import { revalidatePath, revalidateTag } from "next/cache"

/** Immediately expires cached blog pages and metadata across all public routes. */
export function invalidateBlogCaches(slugs: string[] = []): void {
  revalidateTag("blog-posts", { expire: 0 })

  for (const slug of slugs) {
    if (slug) {
      revalidateTag(`blog-post-${slug}`, { expire: 0 })
      revalidatePath(`/blog/${slug}`)
    }
  }

  revalidatePath("/")
  revalidatePath("/blog")
}
