# Blog Content Architecture

## Overview

The blog is built from MDX sources in `content/blog`. Posts are rendered on the server via `lib/mdx.tsx`, which parses frontmatter, normalizes text (e.g., Codex casing), and exposes strongly typed metadata to the App Router pages.

Recent updates introduced:

- **Normalized category slugs** for filterable taxonomies
- **Related post recommendations** per article
- **An RSS feed** served from `/blog/feed.xml`
- **Automatic table of contents generation** from H2/H3 headings
- **A header-level "Copy markdown" action** that copies the full post MDX source for AI workflows
- **Growth-first search curation** (with dental as a strong specialty proof cluster) so only approved posts appear in `/blog`, sitemap, RSS, latest-post APIs, and related-post blocks by default

Long URLs in article text wrap within the reading column on narrow screens.

Use this document when adding posts or customizing the discovery experience.

---

## Frontmatter Requirements

Each MDX file must define:

| Field                                          | Required | Notes                                                     |
| ---------------------------------------------- | -------- | --------------------------------------------------------- |
| `title`                                        | ✅       | Used for metadata + card headings                         |
| `author`                                       | optional | Byline for cards + post header (defaults to "Prism Team") |
| `description`                                  | ✅       | Summary for cards, RSS, and SEO                           |
| `date`                                         | ✅       | ISO timestamp with explicit timezone, e.g. `2026-09-09T09:00:00-07:00`; date-only values can display as the previous day in Pacific time |
| `category`                                     | ✅       | Free-form label; slug auto-generated                      |
| `gradientClass`                                | ✅       | Tailwind gradient utilities for OG art                    |
| `image`                                        | optional | Relative path for hero image + cards                      |
| `seoTitle`, `seoDescription`                   | optional | Manual SEO overrides for search snippets                   |
| `searchVisibility`                             | optional | `"index"` or `"noindex"` override; most posts should rely on the curated allowlist |
| `h1Title`, `openGraph`, `twitter`, `canonical` | optional | Overrides for layout + social metadata                     |

The current blog index and article layout are text-first: the article does not render a hero image from frontmatter. Place explanatory artwork inline in the MDX with `<figure>`, an `<img>` carrying descriptive alt text, explicit width/height, `loading="lazy"`, and `decoding="async"`, and a `<figcaption>`. Store optimized assets under `public/images/blog/<topic>/`. The globally registered `<YouTubeVideoEmbed videoId="..." title="..." />` needs no import and can be the final body element for a video-led article. For a complete example, see `content/blog/build-ai-business-system-you-own.mdx`. Legacy image consumers still use the shared featured-image fallback.

Social previews resolve per post: explicit `socialImage` (with descriptive `socialImageAlt`) wins, then the first usable authored `openGraph.images` entry, then the featured `image` when it is a real per-post asset rather than the shared fallback, and finally `public/prism-opengraph.png`. Local files must exist under `public/`, entries pointing at the deleted `/api/og/blog/...` route are skipped as dead, and external image URLs are used as-is. Custom artwork should be 1200×630.

`lib/mdx.tsx` automatically derives `categorySlug` from the `category` label by lowercasing and replacing non-alphanumeric characters with hyphens. Stick to meaningful labels; the slug keeps filters URL-safe.

Open Graph and Twitter metadata in `app/blog/[slug]/page.tsx` share the resolved social image described above (`socialImage` → authored `openGraph.images` → featured `image` → `/prism-opengraph.png`). The date-based `getBlogOpenGraphImage()` helper remains only for legacy callers and does not control page metadata.

The old `app/api/og/blog/[slug]` image route was deleted on 2026-10-07: no page referenced it, and it exposed `next/og` `ImageResponse` publicly. Legacy `openGraph.images` entries pointing at `/api/og/blog/...` in post frontmatter are skipped during social-image resolution because that route no longer exists. `/api/latest-posts` revalidates hourly, and the homepage uses that normal cache.

`components/blog/copy-blog-markdown-button.tsx` powers the header "Copy markdown" action on blog post routes (`/blog/[slug]`). It fetches the raw MDX source from `app/api/blog/[slug]/markdown/route.ts` on demand, then copies the full post (frontmatter + body) for use in AI tools without inflating initial page payloads.

Agents can also ask for `/blog/<slug>.md` (or send `Accept: text/markdown` to the post URL): `proxy.ts` rewrites both to this endpoint (`lib/seo/markdown-routes.ts`). The Markdown endpoint responds with `text/markdown; charset=utf-8`, keeps the source readable to crawlers, and sends `X-Robots-Tag: noindex, follow` plus an HTTP `Link` canonical to the HTML article. Missing or unrenderable posts return 404. The article advertises this source on the canonical production host regardless of preview environment configuration. Article schema uses the same canonical as page metadata, rather than a potentially stale `openGraph.url`.

`seoTitle` and `seoDescription` are optional manual overrides used by the post metadata generator. If omitted, the generator falls back to `title` and `description`, then normalizes with the shared SEO rules (`lib/seo/rules.ts`) to enforce sentence case, canonical host, and consistent Prism title branding.

Use overrides sparingly. The default workflow is:

- Start with a strong on-page `title` and `description`.
- Keep the post noindex unless it clearly supports Prism's growth-system authority, local-growth authority, or a deliberate specialty cluster. Search-visible posts are controlled by `INDEXABLE_BLOG_SLUGS` in `lib/seo/search-visibility.ts`; use `searchVisibility: "noindex"` when a post should remain available but never enter search.
- `getAllPosts()` returns only indexable/curated posts by default. Use `getAllPosts({ includeNoindex: true })` only for internal audits, migrations, or explicit admin-style tooling.
- Regenerate `seo/inventory.csv` and inspect the final rendered `final_title` + `meta_description`.
- Only add `seoTitle` or `seoDescription` when the rendered snippet is weak, duplicated, clipped, or misses the real search intent.
- Keep overrides aligned with the visible article promise; avoid writing search snippets that oversell or materially diverge from the post itself.

Headings (H2/H3) are assigned stable anchor IDs during MDX rendering (`rehype-slug`), and `lib/mdx-toc.ts` parses the MDX source to build the table of contents.

---

## Category Filtering

`components/blog-filter-navigation-server.tsx` renders the topic pills on `/blog` (All, Engineering, Design, Marketing, with post counts). They are plain links (`/blog?category=<topic>`), so filtering works without client JavaScript. Each post's frontmatter `category` maps to a topic bucket through `getBlogFilterFromCategory()` in `lib/blog-topic-filters.ts`.

The index (`app/blog/page.tsx`) leads page one with the newest post in the current topic as a featured card, then pages the rest in a 12-card grid (`components/blog/blog-post-cards.tsx`). Posts with their own cover art render it through `next/image`; posts that only carry the shared Prism placeholder image get a generated cover (`components/blog/blog-cover.tsx`): grid, two-color spectrum light seeded by the slug, and the topic icon.

Every listing URL canonicalizes to itself through `generateMetadata` (2026-11-02): `/blog`, `/blog?page=N`, and `/blog?category=<topic>&page=N` each name their own URL, page 2+ titles add ", page N", out-of-range pages canonicalize to the last real page, and `q` never enters the canonical. Pointing every page at `/blog` had marked pages 2+ as duplicates, so Search Console showed most posts linked only from them as never crawled. `__tests__/blog-canonical.test.ts` guards this.

---

## Related Posts

`app/blog/[slug]/page.tsx` fetches all posts on the server, prioritizes those in the same topic bucket, then fills remaining slots with the latest posts from other topics. The top three are passed to `components/blog-post-layout.tsx`, which renders them with the same `BlogGridCard` used on `/blog`, followed by the shared `FinalCta` (location `blog final cta`).

The post layout also renders an "On this page" table of contents from `lib/mdx-toc.ts` when a post has at least three H2/H3 headings (a sticky rail on wide screens, a disclosure above the article on smaller ones), a reading-time estimate, and the copy-as-Markdown button in the header.

To tweak behavior (e.g., change the count or ranking), adjust the logic in `app/blog/[slug]/page.tsx`.

## Unified "How this translates at Prism" section

All blog posts now receive a shared Prism-impact footer from the rendering layer instead of manual edits in each MDX file.

The flow is driven by:

- `components/blog-post-layout.tsx` receives an optional `prismImpact` prop and renders the section after article body content and before related posts.
- `app/blog/[slug]/page.tsx` resolves the config at request time and passes `prismImpact={getPrismImpactForPost(...)}`.
- `lib/prism-blog-impact.ts` stores all resolver behavior and shared link strategies.

The resolver strategy in `lib/prism-blog-impact.ts`:

1. checks for a slug-specific override in `SLUG_OVERRIDES`
2. falls back to category rules in `CATEGORY_RULES`
3. falls back to `DEFAULT_IMPACT`
4. applies optional skip guard when a post already contains a Prism-specific closeout section

`PrismImpactConfig` has:

```
- title (optional)
- impactSummary
- clientOutcomes (2-4 bullets)
- serviceLinks (2-4 internal links)
- referenceLinks (2-4 external links)
- forceRender?: boolean
```

`PrismLink` (alias of `PrismImpactLink`) enforces `label`, `href`, `kind` (`internal` | `external`), and `reason`.

To add or change links:

1. Open `lib/prism-blog-impact.ts`.
2. Adjust `SLUG_OVERRIDES` for topic-specific posts.
3. Adjust `CATEGORY_RULES` for a taxonomy shift.
4. Update `PrismImpactConfig` objects to add internal service links and external references.

Outbound link behavior is enforced in `components/mdx-components.tsx` so all Markdown HTTP/HTTPS links open in a new tab with `rel="noopener noreferrer"` automatically. This also applies to links added later in Markdown content.

## Outbound link enrichment for blog posts

To add outbound references without editing each `.mdx` file, outbound-link injection now runs in the blog rendering pipeline:

- `lib/blog-inline-link-rules.ts` defines resolver data:
  - `OutboundLinkRule`
  - `BlogOutboundLinkProfile`
  - `getOutboundLinkRulesForPost({ slug, category, title, content })`
- `lib/blog-inline-link-injector.ts` performs safe text-only injection with:
  - protection for code blocks, inline code, existing markdown links, and inline HTML
  - boundary-aware phrase matching
  - max-link caps (default 6)
  - candidate scoring across the full line, with context-aware disambiguation for short terms
  - dedupe by paragraph anchor and overlap avoidance
- `app/blog/[slug]/page.tsx` resolves a profile for each post and injects links into the MDX string before passing it into `renderPost(...)`.
- `components/blog-post-layout.tsx` receives the rendered post and keeps section logic unchanged.

Resolver behavior:
1. Slug-level overrides
2. Category-level defaults
3. Global defaults

Injected links use:
- `target="_blank"`
- `rel="noopener noreferrer"`
- `className="blog-inline-link"` for styling

A link-quality validation script is available:

- `pnpm validate:blog-links` runs `scripts/validate-blog-links.ts`
- checks link counts per post
- checks for duplicate injected phrases and unbalanced anchor markup
- checks resolver URLs for HTTP status

## Autolink scoring and disambiguation

The ranking model in `lib/blog-inline-link-injector.ts` can be tuned by editing these values:

- `SHORT_TERM_CONTEXT_WINDOW` (`lib/blog-inline-link-injector.ts`): context window around a short match used for keyword hint checks.
- `DEFAULT_MIN_SCORE`: global floor below which candidate links are skipped.
- `SHORT_TERM_CONTEXT_HINTS`: per-phrase context tokens that help prevent false positives for ambiguous short terms.

Current short-term context gating is enabled for `ai` (including `gpt`, `claude`, `chatgpt`, `agent`, etc.) so generic "AI"/"Agents"-style matches only score high when surrounding copy indicates AI tooling context.

For rule-level disambiguation, use precise variants in `lib/blog-inline-link-rules.ts` and avoid extremely broad variants (for example, the generic `agents` variant was replaced with `AI agents` to reduce accidental matches).

When adjusting precision:

1. Start by reducing broad variants in `AI_RULES` and similar pools.
2. Then tighten `DEFAULT_MIN_SCORE` and/or expand `SHORT_TERM_CONTEXT_HINTS`.
3. Keep `validate:blog-links` passing after rule edits to avoid silent coverage/regression issues.

This keeps editorial copy untouched while making outbound references consistent across all posts.

---

## RSS Feed (`/blog/feed.xml`)

Located at `app/blog/feed.xml/route.ts`:

- Serves the latest 25 posts in RSS 2.0 format.
- Uses the default curated `getAllPosts()` behavior, so noindex/off-theme posts stay live by direct URL but do not enter RSS.
- Cached for one hour (`revalidate = 3600`); Vercel’s edge caches respect `Cache-Control: s-maxage=3600`.
- Uses the canonical host (`www.design-prism.com` by default) even if `NEXT_PUBLIC_BASE_URL` differs.

### Previewing locally

```bash
pnpm dev
# then visit http://localhost:3000/blog/feed.xml
```

If you rebrand or change domains, update the `CANONICAL_HOST` constant to keep feed URLs consistent.

---

## Adding a New Post

1. Create `content/blog/my-post-slug.mdx`.
2. Populate required frontmatter fields, including an explicit named `author` (for example `Enzo Sison` or `Gwen Smith`) so `BlogPosting` JSON-LD resolves to a `Person` entity (`__tests__/blog-author-schema.test.ts` enforces this for all `INDEXABLE_BLOG_SLUGS`).
3. Write content in Markdown/MDX. Avoid inline styling: the post layout applies the shared reading styles (`proseClassName` in `components/landing/prose.ts`). Standard GFM tables are supported via `remark-gfm` and styled in `components/mdx-components.tsx`.
4. For embeds and interactive widgets, only use MDX components that are registered in `lib/mdx.tsx` / `components/mdx-components.tsx`. Use globally available names like `<YouTubeVideoEmbed />`, `<VideoObjectSchema />`, and `<VideoPlayer />` instead of assuming a post-local import alone will work at runtime.
5. The layout renders the post title as the single H1. Use H2 for major sections and H3 for sub-sections to keep the article hierarchy clear.
6. Decide search visibility:
   - Default/no action: the post remains live by direct URL but noindex and excluded from blog index/RSS/latest-post/sitemap surfaces.
   - Search-visible: add the slug to `INDEXABLE_BLOG_SLUGS` in `lib/seo/search-visibility.ts` only when it supports dental or local-growth authority.
   - Forced noindex: add `searchVisibility: "noindex"` to frontmatter when a post should never enter search even if the allowlist changes later.
7. Run `pnpm typecheck` (or at minimum `pnpm exec jest __tests__/sitemap.test.ts __tests__/blog-canonical.test.ts --runInBand`) to ensure the post parses and route metadata/sitemap remain valid.
8. If search visibility changed, also run `pnpm exec jest __tests__/seo-indexability-guards.test.tsx __tests__/llms.test.ts --runInBand` and `pnpm seo:inventory && pnpm seo:lint`.
9. Commit the MDX file and any search-policy/docs updates.

---

## Debugging Tips

- **Broken filters**: ensure the new post’s `category` isn’t blank—empty strings collapse the slug to `general`.
- **Missing in feed or blog index**: confirm the post is intentionally search-visible. By default, non-allowlisted posts stay live at `/blog/<slug>` but are noindex and excluded from RSS/latest-post/discovery surfaces.
- **OG gradients**: verify `gradientClass` uses Tailwind utilities recognized by `utils/tailwind-to-css.ts`.


## Priority search paths

The Google Ads destination troubleshooting, Prism small-business growth, and
2026 SMB website traffic benchmark (`smb-website-traffic-benchmark-2026`)
articles carry complete authored `seoTitle` values within the 60-character SERP
title budget (`TITLE_MAX_LENGTH = 60` in `lib/seo/rules.ts`). Preserve the full
problem/outcome when editing them; `scripts/seo-lint.ts` rejects titles over 60
characters or ending in dangling/truncated modifiers before `| Prism`. Related
posts on `/blog/[slug]` use a deterministic circular topic offset so every
indexable post receives balanced contextual internal links beyond blog
pagination. Do not change canonical URLs or add internal UTMs for these paths.
