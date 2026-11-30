import { canonicalUrl } from '@/lib/canonical'
import { getPost, getPostMarkdownSource } from '@/lib/mdx-data'
import { markdownNotFoundResponse } from '@/lib/seo/markdown-routes'

export const revalidate = 3600

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params
  const [post, markdownSource] = await Promise.all([
    getPost(slug),
    getPostMarkdownSource(slug),
  ])

  if (!post || !markdownSource) {
    return markdownNotFoundResponse(`/blog/${slug}`)
  }

  return new Response(markdownSource, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      // Keep source copies readable without competing with the HTML article.
      'X-Robots-Tag': 'noindex, follow',
      Link: `<${canonicalUrl(post.frontmatter.canonical || `/blog/${slug}`)}>; rel="canonical"`,
      Vary: 'Accept',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
      'CDN-Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      'Vercel-CDN-Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
