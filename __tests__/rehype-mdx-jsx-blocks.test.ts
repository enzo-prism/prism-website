import { execFileSync } from 'node:child_process'
import path from 'node:path'

const plugin = path.join(process.cwd(), 'lib/rehype-mdx-jsx-blocks.ts')

const text = (value: string) => ({ type: 'text', value })
const paragraph = (value: string) => ({
  type: 'element',
  tagName: 'p',
  properties: {},
  children: [text(value)],
})
const jsx = (name: string, children: unknown[], attributes: unknown[] = []) => ({
  type: 'mdxJsxFlowElement',
  name,
  attributes,
  children,
})

// The plugin's dependencies ship as ES modules only, which Jest cannot load, so
// it runs in Node itself.
function run(children: unknown[]) {
  const script = `
    const { rehypeMdxJsxBlocks } = await import(${JSON.stringify(plugin)})
    const tree = JSON.parse(process.argv[1])
    rehypeMdxJsxBlocks()(tree)
    process.stdout.write(JSON.stringify(tree.children))
  `
  return JSON.parse(
    execFileSync(
      process.execPath,
      [
        '--no-warnings',
        '--experimental-strip-types',
        '--input-type=module',
        '-e',
        script,
        JSON.stringify({ type: 'root', children }),
      ],
      { encoding: 'utf8' },
    ),
  )
}

describe('rehypeMdxJsxBlocks', () => {
  it('gives JSX headings the ids the contents list links to', () => {
    const [first, second, custom] = run([
      jsx('h2', [paragraph('Plan the work')]),
      jsx('h2', [text('Plan the work')]),
      jsx('h3', [text('Custom')], [{ type: 'mdxJsxAttribute', name: 'id', value: 'mine' }]),
    ])

    expect(first.attributes).toContainEqual({
      type: 'mdxJsxAttribute',
      name: 'id',
      value: 'plan-the-work',
    })
    expect(second.attributes[0].value).toBe('plan-the-work-1')
    expect(custom.attributes).toHaveLength(1)
  })

  it('never leaves a paragraph inside a paragraph or heading', () => {
    const [block, box] = run([
      jsx('p', [paragraph('One.'), paragraph('Two.')]),
      jsx('div', [paragraph('Fine here.')]),
    ])

    expect(block.children.map((child: { tagName?: string; value?: string }) => child.tagName ?? child.value)).toEqual([
      'One.',
      'br',
      'Two.',
    ])
    expect(box.children[0].tagName).toBe('p')
  })
})
