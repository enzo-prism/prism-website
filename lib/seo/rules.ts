export const BRAND_NAME = "Prism"
export const BRAND_SUFFIX = " | Prism"

/**
 * The one entity description answer engines should repeat about Prism. The
 * Organization schema uses it directly; `public/llms.txt` (the blockquote
 * under the H1) and `public/ai-data.json` (`company.description`) must carry
 * it word for word (`__tests__/entity-description.test.ts`). It names the
 * four services in `lib/services.ts` and says "Design Prism" + the domain
 * because "Prism" alone is shared by many unrelated companies.
 */
export const PRISM_ENTITY_DESCRIPTION =
  "Prism (Design Prism, design-prism.com) is a marketing agency for small businesses and founder-led teams with a product or service people love. It helps the right people discover them and turns that attention into growth through four services: website design, content, ads, and AEO (answer engine optimization). Owners work directly with a small team of designers, engineers and marketers."

/** `<link rel="alternate" type="application/rss+xml">` for the blog feed. */
export const BLOG_FEED_ALTERNATE = {
  url: "/blog/feed.xml",
  title: "Prism Blog",
} as const

/** Organization.disambiguatingDescription: tells this Prism apart from others. */
export const PRISM_DISAMBIGUATION =
  "The marketing agency at design-prism.com, founded by Enzo Sison in 2023."

export const TITLE_MIN_LENGTH = 10
// Matches Google's ~580-600px SERP display window so commercial titles keep
// complete phrases and high-intent qualifiers without mid-thought truncation.
export const TITLE_MAX_LENGTH = 60
export const DESCRIPTION_MIN_LENGTH = 24
// Room for one complete, plain-language thought. 96 cut most authored
// descriptions mid-sentence; ~155 matches what search results display.
export const DESCRIPTION_MAX_LENGTH = 155

export const DEFAULT_OG_IMAGE = "/prism-opengraph.png"
export const DEFAULT_OG_IMAGE_ALT = "Prism logo on a black background"

export type SocialImage = { url: string; alt: string }

/**
 * The only routes allowed to replace the site-wide social image, keyed by
 * path. Each entry is a deliberate, approved exception (1200x630 JPEG or
 * PNG under public/); every other route keeps DEFAULT_OG_IMAGE.
 */
export const SOCIAL_IMAGE_EXCEPTIONS: Readonly<Record<string, SocialImage>> = {
  // Approved 2026-10-19: the flagship Mach 1 case study shares its own card.
  "/case-studies/mach-1": {
    url: "/case-studies/mach-1/og.jpg",
    alt: "Prism × Mach 1 case study: the Mach 1 homepage on a laptop and a phone",
  },
  // Approved 2026-11-09: the iPhone app page shares its own card.
  "/app": {
    url: "/prism-app/og.jpg",
    alt: "Prism Grow for iPhone. A fictional website received 30 leads: 21 appointment requests and 9 contact messages.",
  },
}

export const BLOG_MANUAL_OVERRIDE_KEYWORDS = /(dental|seo|ads|local|website|agency|consultant|checklist|playbook)/i

const TERMINAL_BRAND_PATTERN = /\s*(?:\||-|–|—|:)\s*(?:design\s+)?prism(?:\s+((?:agency|blog|careers|podcast|services|openai\s+guide|case\s+study)))?\s*$/i
const LEADING_BRAND_PATTERN = /^\s*(?:design\s+)?prism(?:\s+((?:ai|blog|careers|podcast|services|openai\s+guide)))?\s*(?:\||-|–|—|:)\s*/i
const REPEATED_PIPE_PATTERN = /\|{2,}/g
const TRAILING_TITLE_JOINER_PATTERN = /\s+(?:and|or|for|to|with|in|on|at|by|of|the|a|an)$/i
const TRAILING_TITLE_PUNCTUATION_PATTERN = /[\s,:;+&/-]+$/g
const TRAILING_TITLE_PARTIAL_GROUP_PATTERN = /\s*[\(\[\{][^)\]\}]*$/g
const TRAILING_DESCRIPTION_JOINER_PATTERN = /\s+(?:and|or|for|to|with|in|on|at|by|of|the|a|an|but)$/i
const TRAILING_DESCRIPTION_PUNCTUATION_PATTERN = /[\s,:;+–—-]+$/g
const SENTENCE_END_PATTERN = /[.!?](?=\s|$)/g
const DESCRIPTION_CLAUSE_END_PATTERN = /[,;:](?=\s|$)/g

const COMMON_TERM_REPLACEMENTS: Array<[RegExp, string]> = [
  [/\bai\b/gi, "AI"],
  [/\bseo\b/gi, "SEO"],
  [/\baeo\b/gi, "AEO"],
  [/\bgeo\b/gi, "GEO"],
  [/\bppc\b/gi, "PPC"],
  [/\bcro\b/gi, "CRO"],
  [/\bui\b/gi, "UI"],
  [/\bux\b/gi, "UX"],
  [/\bga4\b/gi, "GA4"],
  [/\bgbp\b/gi, "GBP"],
  [/\bcta\b/gi, "CTA"],
  [/\bctas\b/gi, "CTAs"],
  [/\bfaq\b/gi, "FAQ"],
  [/\bfaqs\b/gi, "FAQs"],
  [/\bcms\b/gi, "CMS"],
  [/\bcrm\b/gi, "CRM"],
  [/\bhipaa\b/gi, "HIPAA"],
  [/\bada\b/gi, "ADA"],
  [/\bdns\b/gi, "DNS"],
  [/\bapi\b/gi, "API"],
  [/\broi\b/gi, "ROI"],
  [/\bgoogle maps\b/gi, "Google Maps"],
  [/\bapple maps\b/gi, "Apple Maps"],
  [/\bgoogle business profile\b/gi, "Google Business Profile"],
  [/\bgoogle ads\b/gi, "Google Ads"],
  [/\bchatgpt\b/gi, "ChatGPT"],
  [/\bopenai\b/gi, "OpenAI"],
  [/\btiktok\b/gi, "TikTok"],
  [/\byoutube\b/gi, "YouTube"],
  [/\bwordpress\b/gi, "WordPress"],
  [/\bshopify\b/gi, "Shopify"],
  [/\bmeta\b/gi, "Meta"],
  [/\byelp\b/gi, "Yelp"],
  [/\bprism\b/gi, "Prism"],
]

const MINIMAL_TITLE_REPLACEMENTS: Array<[RegExp, string]> = [
  [/\banswer engine optimization\b/gi, "AEO"],
  // "Website design" is the service's name (2026-10-19), so titles keep it
  // whole; "web design" folds into the same phrase.
  [/\bweb design\b/gi, "website design"],
  [/\bgoogle maps seo\b/gi, "SEO"],
  [/\blocal seo\b/gi, "SEO"],
  [/\bseo services?\b/gi, "SEO"],
  [/\bpaid ads management\b/gi, "Ads"],
  [/\bpaid ads\b/gi, "Ads"],
  [/\bpaid media\b/gi, "Ads"],
  [/\bcontent systems?\b/gi, "Content"],
  [/\bmobile app development\b/gi, "Apps"],
  [/\bai website builder\b/gi, "AI websites"],
  [/\bai website launch\b/gi, "AI websites"],
  [/\bportfolio\s*&\s*services\b/gi, ""],
  [/\bfor small businesses?\b/gi, ""],
  [/\bfor dental practices?\b/gi, ""],
  [/\bfor dentists\b/gi, ""],
  [/\bfor local (?:brands|teams|businesses)\b/gi, ""],
  [/\bmanagement\b/gi, ""],
  [/\bservices?\b/gi, ""],
  [/\bagency\b/gi, ""],
  [/\bconsultant\b/gi, ""],
  [/\bexpert\b/gi, ""],
]

export function collapseWhitespace(value: string): string {
  return value.replace(/\s+/g, " ").trim()
}

export function sentenceCaseIfNeeded(value: string): string {
  const collapsed = collapseWhitespace(value)
  if (!collapsed) return ""
  const hasLetters = /[a-zA-Z]/.test(collapsed)
  if (!hasLetters) return collapsed

  // If authoring is all lowercase, normalize to sentence case.
  if (collapsed === collapsed.toLowerCase()) {
    return collapsed.charAt(0).toUpperCase() + collapsed.slice(1)
  }

  return collapsed
}

function normalizeCommonSeoTerms(value: string): string {
  return COMMON_TERM_REPLACEMENTS.reduce(
    (output, [pattern, replacement]) => output.replace(pattern, replacement),
    value,
  )
}

function simplifyMinimalTitle(value: string): string {
  const simplified = MINIMAL_TITLE_REPLACEMENTS.reduce(
    (output, [pattern, replacement]) => output.replace(pattern, replacement),
    value,
  )

  return collapseWhitespace(
    simplified
      .replace(/\ba\s+(SEO|AEO|AI)\b/g, "an $1")
      .replace(/\b(SEO|Ads|Apps|Content|AEO)\s+\1\b/gi, "$1")
      .replace(/\s+([|/&,+-])/g, " $1")
      .replace(/([|/&,+-])\s+/g, "$1 ")
      .replace(/\s{2,}/g, " "),
  ).trim()
}

function capitalizeLeadingLetter(value: string): string {
  const match = value.match(/[A-Za-z]/)
  if (!match || typeof match.index !== "number") return value

  const index = match.index
  return `${value.slice(0, index)}${value.charAt(index).toUpperCase()}${value.slice(index + 1)}`
}

export function trimToWordBoundary(value: string, maxLength: number): string {
  if (maxLength <= 0) return ""
  const collapsed = collapseWhitespace(value)
  if (collapsed.length <= maxLength) return collapsed

  const hardSlice = collapsed.slice(0, maxLength)
  const boundary = hardSlice.lastIndexOf(" ")
  if (boundary >= Math.floor(maxLength * 0.6)) {
    return hardSlice.slice(0, boundary).trim()
  }

  return hardSlice.trim()
}

export function cleanTrimmedTitle(value: string): string {
  let output = collapseWhitespace(value)

  while (output.length > 0) {
    const withoutPartialGroup = output
      .replace(TRAILING_TITLE_PARTIAL_GROUP_PATTERN, "")
      .trim()
    if (withoutPartialGroup !== output) {
      output = withoutPartialGroup
      continue
    }

    const withoutPunctuation = output.replace(TRAILING_TITLE_PUNCTUATION_PATTERN, "").trim()
    if (withoutPunctuation !== output) {
      output = withoutPunctuation
      continue
    }

    const withoutJoiner = output.replace(TRAILING_TITLE_JOINER_PATTERN, "").trim()
    if (withoutJoiner !== output) {
      output = withoutJoiner
      continue
    }

    break
  }

  return output
}

function cleanTrimmedDescription(value: string): string {
  let output = collapseWhitespace(value)

  while (output.length > 0) {
    const withoutPunctuation = output.replace(TRAILING_DESCRIPTION_PUNCTUATION_PATTERN, "").trim()
    if (withoutPunctuation !== output) {
      output = withoutPunctuation
      continue
    }

    const withoutJoiner = output.replace(TRAILING_DESCRIPTION_JOINER_PATTERN, "").trim()
    if (withoutJoiner !== output) {
      output = withoutJoiner
      continue
    }

    break
  }

  return output
}

function formatBrandDescriptor(descriptor?: string): string | null {
  if (!descriptor) return null

  switch (descriptor.toLowerCase()) {
    case "blog":
      return "Blog"
    case "careers":
      return "Careers"
    case "podcast":
      return "Podcast"
    case "services":
      return "Services"
    case "openai guide":
      return "OpenAI Guide"
    case "case study":
      return "Case Study"
    default:
      return null
  }
}

export function stripTerminalBrand(input: string): string {
  let output = collapseWhitespace(input).replace(REPEATED_PIPE_PATTERN, "|")
  let match = output.match(TERMINAL_BRAND_PATTERN)

  while (match) {
    const descriptor = formatBrandDescriptor(match[1])
    const prefix = output
      .slice(0, match.index)
      .replace(/\s*(?:\||-|–|—|:)\s*$/, "")
      .trim()

    output = descriptor && prefix ? `${prefix} | ${descriptor}` : prefix
    match = output.match(TERMINAL_BRAND_PATTERN)
  }

  return output.replace(/\s*(?:\||-|–|—|:)\s*$/, "").trim()
}

export function stripLeadingBrand(input: string): string {
  const collapsed = collapseWhitespace(input)
  const match = collapsed.match(LEADING_BRAND_PATTERN)
  if (!match) return collapsed

  const label = formatBrandDescriptor(match[1]?.trim()) ?? normalizeCommonSeoTerms(sentenceCaseIfNeeded(match[1]?.trim() ?? ""))
  const rest = collapsed.slice(match[0].length).trim()
  if (!rest) return BRAND_NAME
  if (!label) return rest

  return `${label}: ${rest}`
}

// Normalize a title stem while preserving the words that distinguish the page.
export function normalizeTitleStem(input: string): string {
  const withoutBrand = stripTerminalBrand(stripLeadingBrand(input))
  const cased = capitalizeLeadingLetter(
    normalizeCommonSeoTerms(sentenceCaseIfNeeded(withoutBrand)),
  )
  return cased || BRAND_NAME
}

// Collapse a stem to its most minimal keyword form for editorial tooling.
export function simplifyTitleStem(input: string): string {
  const withoutBrand = stripTerminalBrand(stripLeadingBrand(input))
  const cased = capitalizeLeadingLetter(
    simplifyMinimalTitle(
      normalizeCommonSeoTerms(sentenceCaseIfNeeded(withoutBrand)),
    ),
  )
  return cased || BRAND_NAME
}

export function buildAbsoluteTitle(stem: string): string {
  const maxStemLength = TITLE_MAX_LENGTH - BRAND_SUFFIX.length

  // Keep the page's distinguishing words and trim cleanly at the compact budget.
  const normalizedStem = normalizeTitleStem(stem)
  const fullStem = cleanTrimmedTitle(normalizedStem)
  if (/^Prism(?:\s|$)/i.test(fullStem)) {
    return cleanTrimmedTitle(trimToWordBoundary(fullStem, TITLE_MAX_LENGTH))
  }
  if (normalizedStem && normalizedStem !== BRAND_NAME && normalizedStem.length <= maxStemLength) {
    return `${normalizedStem}${BRAND_SUFFIX}`
  }
  const trimmedStem = cleanTrimmedTitle(
    trimToWordBoundary(fullStem, maxStemLength),
  )
  return `${trimmedStem || BRAND_NAME}${BRAND_SUFFIX}`
}

export function normalizeDescription(input: string): string {
  const cased = normalizeCommonSeoTerms(sentenceCaseIfNeeded(input))
  const collapsed = collapseWhitespace(cased)
  if (collapsed.length <= DESCRIPTION_MAX_LENGTH) {
    return cleanTrimmedDescription(collapsed)
  }

  const hardSlice = collapsed.slice(0, DESCRIPTION_MAX_LENGTH)
  const sentenceEndings = Array.from(hardSlice.matchAll(SENTENCE_END_PATTERN))
  const lastSentenceEnd = sentenceEndings.at(-1)?.index

  if (
    typeof lastSentenceEnd === "number" &&
    lastSentenceEnd >= DESCRIPTION_MIN_LENGTH
  ) {
    return hardSlice.slice(0, lastSentenceEnd + 1).trim()
  }

  const clauseEndings = Array.from(hardSlice.matchAll(DESCRIPTION_CLAUSE_END_PATTERN))
  const lastClauseEnd = clauseEndings.at(-1)?.index
  if (
    typeof lastClauseEnd === "number" &&
    lastClauseEnd >= Math.floor(DESCRIPTION_MAX_LENGTH * 0.55)
  ) {
    return cleanTrimmedDescription(hardSlice.slice(0, lastClauseEnd))
  }

  return cleanTrimmedDescription(trimToWordBoundary(collapsed, DESCRIPTION_MAX_LENGTH))
}

function ensureSentenceEnd(value: string): string {
  if (!value) return `${BRAND_NAME}.`
  if (/[.!?]$/.test(value)) return value
  const trimmed = cleanTrimmedDescription(
    trimToWordBoundary(value, DESCRIPTION_MAX_LENGTH - 1),
  )
  return `${trimmed || BRAND_NAME}.`
}

// Build a meta description for a route. Prefers the authored, keyword-rich prose
// description (normalized + trimmed to the SERP window) and only synthesizes a
// short description from the title stem when no usable prose is supplied.
export function buildMinimalDescription(
  titleStem: string,
  description?: string,
): string {
  const prose = (description ?? "").trim()
  if (prose.length >= DESCRIPTION_MIN_LENGTH) {
    const normalized = normalizeDescription(prose)
    if (normalized) {
      return ensureSentenceEnd(normalized)
    }
  }

  // Only synthesize an overview when no usable authored prose was supplied.
  // A long description still carries more page-specific meaning than boilerplate.
  const fromStem = buildAbsoluteTitle(
    titleStem.trim().length > 0 ? titleStem : BRAND_NAME,
  ).replace(BRAND_SUFFIX, "")
  if (fromStem && fromStem !== BRAND_NAME) {
    return ensureSentenceEnd(
      normalizeDescription(
        `${fromStem}. A concise overview with the key details from Prism.`,
      ),
    )
  }

  // Last resort: use whatever prose we have, even if short.
  if (prose) return ensureSentenceEnd(normalizeDescription(prose))

  return `${BRAND_NAME}.`
}

export function requiresManualBlogSeo(slug: string, title: string): boolean {
  return title.length > TITLE_MAX_LENGTH || BLOG_MANUAL_OVERRIDE_KEYWORDS.test(slug)
}

export function computeSeoIssueFlags(
  value: string,
  kind: "title" | "description",
): string[] {
  const length = value.trim().length
  const issues: string[] = []

  if (length === 0) {
    issues.push("missing")
    return issues
  }

  if (kind === "title") {
    if (length < TITLE_MIN_LENGTH) issues.push("too_short")
    if (length > TITLE_MAX_LENGTH) issues.push("too_long")
  } else {
    if (length < DESCRIPTION_MIN_LENGTH) issues.push("too_short")
    if (length > DESCRIPTION_MAX_LENGTH) issues.push("too_long")
  }

  return issues
}
