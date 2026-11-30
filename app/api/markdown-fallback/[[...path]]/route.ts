import type { NextRequest } from "next/server"

import { canonicalUrl } from "@/lib/canonical"
import { htmlPageToMarkdown } from "@/lib/html-to-markdown"
import { markdownNotFoundResponse } from "@/lib/seo/markdown-routes"

/**
 * Handles requests that sent `Accept: text/markdown` for a path that is not in
 * the indexable markdown route list. Checks the upstream route with
 * `redirect: "manual"` so legacy redirects still forward cleanly, and returns
 * an agent-friendly HTTP 404 Markdown body for nonexistent routes.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path?: string[] }> },
) {
  const { path: segments } = await params
  const pagePath = segments?.length ? `/${segments.join("/")}` : "/"
  const pageUrl = new URL(pagePath, request.nextUrl.origin)

  try {
    const response = await fetch(pageUrl, {
      headers: { accept: "text/html" },
      redirect: "manual",
      cache: "no-store",
    })

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location")
      if (location) {
        return new Response(null, {
          status: response.status,
          headers: {
            Location: location,
            Vary: "Accept",
          },
        })
      }
    }

    if (response.status === 404) {
      return markdownNotFoundResponse(pagePath)
    }

    if (!response.ok) {
      return new Response(`Page returned ${response.status}`, {
        status: response.status,
        headers: { Vary: "Accept" },
      })
    }

    const html = await response.text()
    const canonical = canonicalUrl(pagePath)
    return new Response(htmlPageToMarkdown({ html, url: canonical }), {
      status: 200,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "X-Robots-Tag": "noindex, follow",
        Link: `<${canonical}>; rel="canonical"`,
        Vary: "Accept",
        "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
      },
    })
  } catch {
    return markdownNotFoundResponse(pagePath)
  }
}
