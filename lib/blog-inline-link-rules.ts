export type OutboundLinkConfidence = "high" | "medium"

export type OutboundLinkRule = {
  phrase: string
  href: string
  reason: string
  confidence?: OutboundLinkConfidence
  /** Other names for the same thing. Never a related topic. */
  variants?: string[]
}

export type BlogOutboundLinkContext = {
  slug: string
}

export type BlogOutboundLinkProfile = {
  rules: OutboundLinkRule[]
  maxLinks?: number
  skipIfNotHighConfidence?: boolean
}

const MAX_LINKS_PER_POST = 6

/**
 * One rule for this list: the words a reader taps must name the place they
 * land. A product or company links to its own site and nothing else. Everyday
 * words ("business", "lead", "design", "practice") used to link to generic
 * articles, so readers left the post for a page that had nothing to do with
 * the sentence; `__tests__/blog-inline-links.test.ts` keeps them out.
 */
export const NAMED_DESTINATION_RULES: OutboundLinkRule[] = [
  {
    phrase: "Google Business Profile",
    href: "https://www.google.com/business/",
    reason: "Google's own setup page for business profiles.",
    confidence: "high",
  },
  {
    phrase: "Google Search Console",
    href: "https://search.google.com/search-console/about",
    reason: "Google's own Search Console page.",
    confidence: "high",
    variants: ["Search Console"],
  },
  {
    phrase: "Google Ads",
    href: "https://ads.google.com/home/",
    reason: "Google Ads home.",
    confidence: "high",
  },
  {
    phrase: "Keyword Planner",
    href: "https://ads.google.com/home/tools/keyword-planner/",
    reason: "Google's Keyword Planner page.",
    confidence: "high",
  },
  {
    phrase: "Facebook Ads",
    href: "https://www.facebook.com/business/ads",
    reason: "Meta's own ads page.",
    confidence: "high",
    variants: ["Meta Ads"],
  },
  {
    phrase: "ChatGPT",
    href: "https://chatgpt.com/",
    reason: "The ChatGPT app.",
    confidence: "high",
  },
  {
    phrase: "OpenAI",
    href: "https://openai.com/",
    reason: "OpenAI's site.",
    confidence: "high",
  },
  {
    phrase: "Anthropic",
    href: "https://www.anthropic.com/",
    reason: "Anthropic's site.",
    confidence: "high",
  },
  {
    phrase: "Claude Code",
    href: "https://claude.com/product/claude-code",
    reason: "The Claude Code product page.",
    confidence: "high",
  },
  {
    phrase: "Model Context Protocol",
    href: "https://modelcontextprotocol.io/",
    reason: "The protocol's own site.",
    confidence: "high",
    variants: ["MCP"],
  },
  {
    phrase: "Next.js",
    href: "https://nextjs.org/",
    reason: "The Next.js site.",
    confidence: "high",
  },
  {
    phrase: "Vercel",
    href: "https://vercel.com/",
    reason: "Vercel's site.",
    confidence: "high",
  },
  {
    phrase: "Replit",
    href: "https://replit.com/",
    reason: "Replit's site.",
    confidence: "high",
  },
  {
    phrase: "GitHub",
    href: "https://github.com/",
    reason: "GitHub's site.",
    confidence: "high",
  },
  {
    phrase: "Figma",
    href: "https://www.figma.com/",
    reason: "Figma's site.",
    confidence: "high",
  },
]

/** Names only one post talks about, tried before the shared list. */
export const SLUG_RULES: Record<string, OutboundLinkRule[]> = {
  "the-dark-factory-is-already-running-and-it-is-about-to-move-out-of-the-building": [
    {
      phrase: "StrongDM",
      href: "https://factory.strongdm.ai/",
      reason: "The software factory this post describes.",
      confidence: "high",
    },
    {
      phrase: "Web4.ai",
      href: "https://web4.ai/",
      reason: "The Web4 site.",
      confidence: "high",
      variants: ["web4", "web 4"],
    },
    {
      phrase: "x402",
      href: "https://www.x402.org/",
      reason: "The x402 payment protocol's site.",
      confidence: "high",
    },
  ],
  "the-grind-that-builds-empires": [
    {
      phrase: "Jeff Bezos",
      href: "https://en.wikipedia.org/wiki/Jeff_Bezos",
      reason: "Background on Jeff Bezos.",
      confidence: "high",
    },
    {
      phrase: "The Blind Watchmaker",
      href: "https://en.wikipedia.org/wiki/The_Blind_Watchmaker",
      reason: "The book this post refers to.",
      confidence: "high",
    },
  ],
}

/** Posts whose own links already cover it. */
const SLUGS_WITHOUT_INJECTED_LINKS = new Set([
  "the-founders-guide-to-shipping-apps-on-the-apple-app-store-in-2026",
])

export function getOutboundLinkRulesForPost({
  slug,
}: BlogOutboundLinkContext): BlogOutboundLinkProfile {
  const key = slug.toLowerCase().trim()
  if (SLUGS_WITHOUT_INJECTED_LINKS.has(key)) return { rules: [] }
  return {
    rules: [...(SLUG_RULES[key] ?? []), ...NAMED_DESTINATION_RULES],
    maxLinks: MAX_LINKS_PER_POST,
  }
}
