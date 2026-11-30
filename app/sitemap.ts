import { getAllPosts } from "@/lib/mdx-data"
import type { MetadataRoute } from "next"
import { CASE_STUDIES } from "@/lib/case-study-data"
import { INDEXABLE_STATIC_ROUTES } from "@/lib/seo/search-visibility"

// Always normalize to the canonical host for sitemap links
const CANONICAL_HOST = "www.design-prism.com"
function normalizedOrigin(envUrl?: string): string {
  try {
    const u = new URL(envUrl || `https://${CANONICAL_HOST}`)
    u.hostname = CANONICAL_HOST
    u.protocol = "https:"
    u.port = ""
    return u.origin
  } catch {
    return `https://${CANONICAL_HOST}`
  }
}
const baseOrigin = normalizedOrigin(process.env.NEXT_PUBLIC_BASE_URL)

type StaticRouteInput = {
  url: string
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]
  priority: number
  lastModified?: Date
}

function buildSitemapEntry(route: StaticRouteInput): MetadataRoute.Sitemap[number] {
  const entry: MetadataRoute.Sitemap[number] = {
    url: route.url,
  }

  // Only set lastModified when we actually know it (blog/case studies/library).
  // Google ignores changefreq/priority, so we avoid emitting unsupported hints.
  if (route.lastModified && Number.isFinite(route.lastModified.getTime())) {
    entry.lastModified = route.lastModified
  }

  return entry
}

// Truthful last-modified dates for static indexable routes (updated on real
// content/markup releases; never generated from `new Date()` per request).
const STATIC_ROUTE_LASTMOD: Record<string, string> = {
  "/": "2026-11-30",
  "/about": "2026-11-25",
  "/pricing": "2026-11-25",
  "/waitlist": "2026-11-30",
  "/faq": "2026-11-25",
  "/services": "2026-11-25",
  "/website-design": "2026-11-30",
  "/content": "2026-11-30",
  "/ads": "2026-11-30",
  "/aeo": "2026-11-30",
  "/app": "2026-11-29",
  "/chatgpt-ads": "2026-11-25",
  "/local-listings": "2026-11-25",
  "/seo": "2026-11-25",
  "/seo/audit": "2026-11-25",
  "/proof": "2026-11-30",
  "/wall-of-love": "2026-11-25",
  "/case-studies": "2026-11-29",
  "/blog": "2026-11-30",
  "/privacy-policy": "2026-11-09",
  "/terms-of-service": "2026-11-09",
  "/why-dental-practices-love-prism": "2026-11-30",
  "/why-consulting-companies-love-prism": "2026-11-25",
  "/why-local-shop-owners-love-prism": "2026-11-29",
  "/why-nonprofits-love-prism": "2026-11-25",
  "/why-online-community-founders-love-prism": "2026-11-25",
  "/dental-website": "2026-11-29",
  "/dental-practice-seo-expert": "2026-11-25",
  "/custom-email-for-dental-practices": "2026-11-29",
  "/dental-photography": "2026-11-25",
  "/dental-photography/before-after": "2026-11-25",
  "/dental-photography/office-team": "2026-11-25",
  "/google/dental-ads": "2026-11-25",
  "/google/dental-patient-forms": "2026-11-25",
  "/facebook-ads-for-dentists": "2026-11-29",
  "/tiktok-ads-for-dentists": "2026-11-29",
  "/ai-agents/dental": "2026-11-25",
  "/local-seo-agency": "2026-11-25",
}

function segmentRoutes(base: string): StaticRouteInput[] {
  return INDEXABLE_STATIC_ROUTES.map((route) => {
    const mod = STATIC_ROUTE_LASTMOD[route]
    return {
      url: route === "/" ? base : `${base}${route}`,
      changeFrequency: route === "/pricing" ? "weekly" : "monthly",
      priority: 0.75,
      lastModified: mod ? new Date(`${mod}T00:00:00.000Z`) : undefined,
    }
  })
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes: StaticRouteInput[] = segmentRoutes(baseOrigin)

  // Case study detail pages
  for (const study of CASE_STUDIES) {
    const lastMod =
      study.structured?.dateModified ||
      study.structured?.datePublished ||
      "2026-11-25"
    routes.push({
      url: `${baseOrigin}/case-studies/${study.slug}`,
      changeFrequency: "monthly",
      priority: 0.7,
      lastModified: new Date(
        lastMod.includes("T") ? lastMod : `${lastMod}T00:00:00.000Z`,
      ),
    })
  }

  // Blog posts
  try {
    const posts = await getAllPosts()
    if (posts && posts.length > 0) {
      for (const post of posts) {
        routes.push({
          url: `${baseOrigin}/blog/${post.slug}`,
          changeFrequency: "monthly",
          priority: 0.7,
          lastModified: new Date(post.openGraph?.modifiedTime || post.date),
        })
      }
    }
  } catch {
    // Fail silently; static routes will still be returned
  }

  return routes.map((route) => buildSitemapEntry(route))
}
