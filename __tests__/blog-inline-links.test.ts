import {
  NAMED_DESTINATION_RULES,
  SLUG_RULES,
  getOutboundLinkRulesForPost,
} from '@/lib/blog-inline-link-rules'
import { injectOutboundLinks } from '@/lib/blog-inline-link-injector'

const inject = (content: string) =>
  injectOutboundLinks(content, getOutboundLinkRulesForPost({ slug: 'any-post' }))

const hrefs = (content: string) =>
  [...content.matchAll(/<a href="([^"]+)"/g)].map((match) => match[1])

describe('blog inline links', () => {
  it('leaves everyday words alone', () => {
    const copy =
      'Every small business needs a lead, a design, a website, a practice, an agent, and a review.'

    expect(inject(copy)).toBe(copy)
  })

  it('sends a product name to that product', () => {
    expect(hrefs(inject('We set it up in Google Search Console with ChatGPT.'))).toEqual([
      'https://search.google.com/search-console/about',
      'https://chatgpt.com/',
    ])
  })

  it('only names proper nouns', () => {
    const rules = [...NAMED_DESTINATION_RULES, ...Object.values(SLUG_RULES).flat()]

    for (const rule of rules) {
      expect(rule.href).toMatch(/^https:\/\//)
      expect(/[A-Z]|\d/.test(rule.phrase)).toBe(true)
    }
  })

  it.each([
    ['a Markdown heading', '## Why ChatGPT matters'],
    ['a JSX heading', '<h2 className="text-2xl">\nWhy ChatGPT matters\n</h2>'],
    ['a bare URL', 'https://example.com/ChatGPT/guide'],
    ['an existing link', '[ChatGPT tips](/blog/tips)'],
    ['inline code', '`ChatGPT`'],
  ])('does not add a link inside %s', (_label, copy) => {
    expect(inject(copy)).toBe(copy)
  })
})
