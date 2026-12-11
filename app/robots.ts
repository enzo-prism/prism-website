import type { MetadataRoute } from "next"

// AI answer-engine and training crawlers we explicitly welcome so Prism content
// is eligible for citation in ChatGPT, Claude, Perplexity, Google AI Overviews /
// Gemini, and Apple Intelligence. They get full access except private API routes.
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "Claude-Web",
  "anthropic-ai",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
]

// Crawlers with no AI-welcome rule above that are named explicitly for the
// private /proposals/ area (client proposals are never indexed or trained on).
const PRIVATE_ONLY_CRAWLERS = ["Googlebot", "Bytespider", "Amazonbot"]

// Private client proposals (/proposals/*) stay out of every crawler's reach.
const PRIVATE_PATHS = ["/proposals/"]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        // Allow the LLM-readable blog markdown endpoint while keeping the rest
        // of /api private. Longer allow paths win over /api.
        allow: ["/api/blog/"],
        disallow: ["/api/", ...PRIVATE_PATHS],
      },
      {
        userAgent: AI_CRAWLERS,
        allow: ["/", "/api/blog/"],
        disallow: ["/api/", ...PRIVATE_PATHS],
      },
      {
        // A named group replaces the "*" group for these bots, so repeat the
        // /api/ rules next to the private paths.
        userAgent: PRIVATE_ONLY_CRAWLERS,
        allow: ["/api/blog/"],
        disallow: ["/api/", ...PRIVATE_PATHS],
      },
    ],
    sitemap: "https://www.design-prism.com/sitemap.xml",
  }
}
