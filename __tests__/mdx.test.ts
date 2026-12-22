jest.mock('server-only', () => ({}), { virtual: true })
jest.mock('rehype-slug', () => ({
  __esModule: true,
  default: () => (tree: unknown) => tree,
}), { virtual: true })
jest.mock('remark-gfm', () => ({
  __esModule: true,
  default: () => (tree: unknown) => tree,
}), { virtual: true })

// Its dependencies are ES modules only; rehype-mdx-jsx-blocks.test.ts covers it.
jest.mock('@/lib/rehype-mdx-jsx-blocks', () => ({
  rehypeMdxJsxBlocks: () => (tree: unknown) => tree,
}))

import BlogPostPage, { generateMetadata } from '../app/blog/[slug]/page'
import { renderPost } from '../lib/mdx'
import { getAllPosts, getPost } from '../lib/mdx-data'
import { DEFAULT_BLOG_FEATURED_IMAGE, getBlogOpenGraphImage } from '../lib/blog-images'
import { DEFAULT_OG_IMAGE, DEFAULT_OG_IMAGE_ALT } from '../lib/seo/rules'

jest.mock('next/navigation', () => ({
  notFound: jest.fn(() => {
    throw new Error('NEXT_NOT_FOUND')
  }),
}))

describe('mdx helpers', () => {
  test('getPost returns null for missing slug', async () => {
    const result = await getPost('missing-post-slug')
    expect(result).toBeNull()
  })

  test('BlogPostPage throws NEXT_NOT_FOUND for missing slug', async () => {
    await expect(
      BlogPostPage({ params: Promise.resolve({ slug: 'missing-post-slug' }) }),
    ).rejects.toThrow('NEXT_NOT_FOUND')
  })

  test('falls back to the shared featured image when frontmatter image is missing', async () => {
    const post = await getPost('differentiation-is-survival')
    expect(post?.frontmatter.image).toBe(DEFAULT_BLOG_FEATURED_IMAGE)
  })

  test('uses shared OG image for posts dated before 2026', () => {
    const ogImage = getBlogOpenGraphImage(
      '2025-12-31',
      'https://example.com/featured.png',
      'https://www.design-prism.com',
    )

    expect(ogImage).toBe(DEFAULT_BLOG_FEATURED_IMAGE)
  })

  test('uses featured image for posts dated during and after 2026', () => {
    const ogImage = getBlogOpenGraphImage(
      '2026-01-01',
      '/blog/brand-strategy.png',
      'https://www.design-prism.com',
    )

    expect(ogImage).toBe('https://www.design-prism.com/blog/brand-strategy.png')
  })

  test('generateMetadata skips dead /api/og/blog images and falls back to the site-wide OG image', async () => {
    // This post's only authored OG image points at the deleted
    // /api/og/blog route, and its featured image is the shared fallback.
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: 'how-to-choose-local-seo-agency' }),
    })

    expect(metadata.openGraph?.images).toEqual([
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: DEFAULT_OG_IMAGE_ALT,
      },
    ])
  })

  test('generateMetadata honors authored external openGraph images without rewriting the host', async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: 'openclaw-manus-codex-scaling-business' }),
    })

    expect(metadata.openGraph?.images).toEqual([
      {
        url: 'https://res.cloudinary.com/dhqpqfw6w/image/upload/v1770782009/Skier_xzs8az.png',
        width: 1200,
        height: 630,
        alt: 'Modern website infrastructure tooling',
      },
    ])
  })

  test('generateMetadata prefers explicit socialImage over authored images', async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: '10-ways-dgx-spark-improve-online-business' }),
    })

    expect(metadata.openGraph?.images).toEqual([
      expect.objectContaining({
        url: 'https://www.design-prism.com/images/blog/dgx-spark/opengraph-local-ai-v1.jpg',
      }),
    ])
  })

  test('generateMetadata falls back when the authored local OG file is missing', async () => {
    // The swamp post declares /blog/dental-practice-swamp.png, which does
    // not exist under public/, and uses the shared featured fallback.
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: 'dental-practice-1-3m-swamp' }),
    })

    expect(metadata.openGraph?.images).toEqual([
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: DEFAULT_OG_IMAGE_ALT,
      },
    ])
  })

  test('markdown alternates always point to production even with a preview base URL', async () => {
    const previousBase = process.env.NEXT_PUBLIC_BASE_URL
    process.env.NEXT_PUBLIC_BASE_URL = 'https://preview.example'
    try {
      const metadata = await generateMetadata({
        params: Promise.resolve({ slug: 'dental-seo-guide' }),
      })
      expect(metadata.alternates?.types?.['text/markdown']).toEqual([
        expect.objectContaining({ url: 'https://www.design-prism.com/api/blog/dental-seo-guide/markdown' }),
      ])
    } finally {
      if (previousBase === undefined) delete process.env.NEXT_PUBLIC_BASE_URL
      else process.env.NEXT_PUBLIC_BASE_URL = previousBase
    }
  })

  test('getAllPosts defaults to the curated indexable blog set', async () => {
    const posts = await getAllPosts()
    const slugs = posts?.map((post) => post.slug) ?? []

    expect(slugs).toContain('dental-seo-guide')
    expect(slugs).toContain('ai-search-for-dental-practice')
    expect(slugs).not.toContain('openclaw-manus-codex-scaling-business')
    expect(slugs).not.toContain('breaking-free-education-psyop')
  })

  test('generateMetadata noindexes off-theme blog posts but keeps dental posts indexable', async () => {
    const dentalPostMetadata = await generateMetadata({
      params: Promise.resolve({ slug: 'dental-seo-guide' }),
    })
    const offThemePostMetadata = await generateMetadata({
      params: Promise.resolve({ slug: 'openclaw-manus-codex-scaling-business' }),
    })

    expect(dentalPostMetadata.robots).toEqual({ index: true, follow: true })
    expect(offThemePostMetadata.robots).toEqual({ index: false, follow: true })
  })

  test('renderPost supports the custom VideoPlayer component used in blog MDX', async () => {
    const content = await renderPost('ai-growth-stack-manus-elevenlabs-codex')
    const contentElement = content as unknown as {
      props?: {
        source?: string
        components?: Record<string, unknown>
      }
    }

    expect(contentElement.props?.source).toContain('<VideoPlayer')
    expect(contentElement.props?.components?.VideoPlayer).toBeDefined()
  })
})
