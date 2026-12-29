import fs from 'node:fs'
import path from 'node:path'

import postcss from 'postcss'

const flattenColorMix = require('../../scripts/postcss/flatten-color-mix.cjs')
const tailwindConfig = require('../../tailwind.config.cjs')

const root = path.join(__dirname, '../..')
const skipped: string[] = tailwindConfig.content
  .filter((glob: string) => glob.startsWith('!./'))
  .map((glob: string) => glob.slice(3))

function sources(dir: string): string[] {
  return fs
    .readdirSync(path.join(root, dir), { withFileTypes: true })
    .flatMap((entry) => {
      const file = path.join(dir, entry.name)
      if (entry.isDirectory()) return sources(file)
      return /\.(tsx?|mdx)$/.test(entry.name) ? [file] : []
    })
}

describe('what the stylesheet scans', () => {
  it('leaves out only components that nothing on the site imports', () => {
    expect(skipped.length).toBeGreaterThan(0)
    const imported = new Set<string>()
    for (const file of [
      'app',
      'components',
      'lib',
      'hooks',
      'utils',
      'content',
    ].flatMap(sources)) {
      if (skipped.includes(file)) continue
      const text = fs.readFileSync(path.join(root, file), 'utf8')
      for (const [, target] of text.matchAll(
        /(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g,
      )) {
        const resolved = target.startsWith('@/')
          ? target.slice(2)
          : target.startsWith('.')
            ? path.join(path.dirname(file), target)
            : null
        if (resolved) imported.add(resolved.replace(/\.tsx?$/, ''))
      }
    }
    expect(
      skipped.filter((file) => imported.has(file.replace(/\.tsx?$/, ''))),
    ).toEqual([])
  })

  it('lists files that exist', () => {
    expect(
      skipped.filter((file) => !fs.existsSync(path.join(root, file))),
    ).toEqual([])
  })
})

describe('flatten-color-mix', () => {
  const run = (css: string) =>
    postcss([flattenColorMix()])
      .process(css, { from: undefined })
      .css.replace(/\s+/g, ' ')
      .trim()

  it('keeps the real color and drops its fallback', () => {
    expect(
      run(
        '.a { color: red; background: #fff1; @supports (color: color-mix(in lab, red, red)) { background: color-mix(in oklab, white 6%, transparent); } }',
      ),
    ).toBe(
      '.a { color: red; background: color-mix(in oklab, white 6%, transparent) }',
    )
  })

  it('leaves every other @supports alone', () => {
    const css = '@supports (animation-timeline: scroll()) { .a { color: red } }'
    expect(run(css)).toBe(css)
  })
})
