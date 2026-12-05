import { portfolioConfig } from "@/data/portfolio"

/** Resolves a valid canonical base URL for Metadata and Open Graph URLs. */
export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || portfolioConfig.profile.website

  try {
    const parsed = new URL(raw)
    return parsed.origin
  } catch {
    return "https://www.sayanmaity.me"
  }
}
