import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'

import { resolveBlogAuthor } from '@/lib/blog-author'
import { INDEXABLE_BLOG_SLUGS } from '@/lib/seo/search-visibility'

describe('indexable blog authorship E-E-A-T guard', () => {
  it('assigns a named human Person author to every indexable blog post', () => {
    const missing: string[] = []
    for (const slug of INDEXABLE_BLOG_SLUGS) {
      const filePath = path.join(process.cwd(), 'content/blog', `${slug}.mdx`)
      const raw = fs.readFileSync(filePath, 'utf8')
      const { data } = matter(raw)
      const resolved = resolveBlogAuthor(data.author)
      if (resolved.kind === 'organization') {
        missing.push(`${slug} (raw author: ${String(data.author ?? 'missing')})`)
      }
    }
    expect(missing).toEqual([])
  })
})
