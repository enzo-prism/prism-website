import GithubSlugger from 'github-slugger'
import { visit } from 'unist-util-visit'

/** Text blocks that may not contain a `<p>` in HTML. */
const PARAGRAPH_HOSTS = new Set(['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'])
const JSX_HEADINGS = new Set(['h2', 'h3'])

// MDX's hast adds JSX nodes the hast types do not know about.
type MdxNode = {
  type: string
  name?: string
  tagName?: string
  value?: string
  attributes?: Array<{ type: string; name?: string; value?: unknown }>
  properties?: { id?: unknown }
  children?: MdxNode[]
}

function textOf(node: MdxNode): string {
  if (node.type === 'text') return node.value ?? ''
  return (node.children ?? []).map(textOf).join('')
}

/**
 * Older posts write headings and paragraphs as JSX (`<h2 class="…">`), which
 * rehype-slug skips and which MDX fills with nested paragraphs:
 *
 * - JSX h2/h3 get the id `getMdxToc` links to, so "On this page" jumps work.
 * - A `<p>` inside a `<p>` or heading is unwrapped. Browsers split invalid
 *   nesting apart, which broke hydration for the whole article.
 *
 * Run after rehype-slug: ids it already gave to Markdown headings are kept.
 */
export function rehypeMdxJsxBlocks() {
  return (tree: unknown) => {
    const slugger = new GithubSlugger()

    visit(tree as never, (visited: unknown) => {
      const node = visited as MdxNode

      if (node.type === 'element' && /^h[23]$/.test(node.tagName ?? '')) {
        // Keep the counter in step with headings rehype-slug has handled.
        slugger.slug(textOf(node).replace(/\s+/g, ' ').trim())
        return
      }
      if (node.type !== 'mdxJsxFlowElement' && node.type !== 'mdxJsxTextElement') return
      const name = node.name ?? ''

      if (PARAGRAPH_HOSTS.has(name) && node.children) {
        node.children = node.children.flatMap((child, index, all) => {
          if (child.type !== 'element' || child.tagName !== 'p') return [child]
          const later = all
            .slice(index + 1)
            .some((next) => next.type === 'element' && next.tagName === 'p')
          return later
            ? [...(child.children ?? []), { type: 'element', tagName: 'br', properties: {}, children: [] }]
            : (child.children ?? [])
        })
      }

      if (JSX_HEADINGS.has(name)) {
        node.attributes ??= []
        const hasId = node.attributes.some((attribute) => attribute.name === 'id')
        const label = textOf(node).replace(/\s+/g, ' ').trim()
        if (hasId || !label) return
        node.attributes.push({ type: 'mdxJsxAttribute', name: 'id', value: slugger.slug(label) })
      }
    })
  }
}
