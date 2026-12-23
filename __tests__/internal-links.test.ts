import fs from 'node:fs'
import path from 'node:path'

/**
 * Every hard-coded link to our own site has to land on a real page, and every
 * `#section` has to exist. Links built from data are covered by their own tests.
 */

const ROOT = process.cwd()
const SOURCE_DIRS = ['app', 'components', 'lib', 'content']

function walk(dir: string): string[] {
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name)
    return entry.isDirectory() ? walk(file) : [file]
  })
}

const files = SOURCE_DIRS.flatMap(walk).filter((file) => /\.(tsx?|mdx)$/.test(file))
const sources = new Map(files.map((file) => [file, fs.readFileSync(path.join(ROOT, file), 'utf8')]))

const routes = files
  .filter((file) => /^app\/(.*\/)?(page|route)\.tsx?$/.test(file))
  .map((file) =>
    file
      .replace(/^app/, '')
      .replace(/\/(page|route)\.tsx?$/, '')
      .replace(/\/\([^)]+\)/g, ''),
  )
  .map((route) => new RegExp(`^${route.replace(/\./g, '\\.').replace(/\[[^\]]+\]/g, '[^/]+')}/?$`))

const redirects = [
  ...fs
    .readFileSync(path.join(ROOT, 'next.config.mjs'), 'utf8')
    .matchAll(/source: '([^':]+)',\s*destination:/g),
].map((match) => match[1])

// Next builds these from app/robots.ts and app/sitemap.ts.
const GENERATED = ['/robots.txt', '/sitemap.xml']

const posts = new Set(
  fs.readdirSync(path.join(ROOT, 'content/blog')).map((file) => file.replace(/\.mdx$/, '')),
)

const links = [...sources].flatMap(([file, source]) => {
  const pattern = file.endsWith('.mdx')
    ? /(?:\]\(|href=")((?:\/(?!\/)|#)[^)"\s]*)/g
    : /href(?:=|: )["']((?:\/(?!\/)|#)[^"'\s]*)["']/g
  return [...source.matchAll(pattern)].map((match) => ({ file, href: match[1] }))
})

const allSource = [...sources.values()].join('\n')

describe('links to our own pages', () => {
  it('finds links to check', () => {
    expect(links.length).toBeGreaterThan(200)
  })

  it('all open a page that exists, without a redirect', () => {
    const broken = links.filter(({ href }) => {
      const pathname = href.split(/[?#]/)[0]
      if (!pathname || pathname === '/' || GENERATED.includes(pathname)) return false
      if (redirects.includes(pathname)) return true
      const post = pathname.match(/^\/blog\/([^/.]+)$/)
      if (post) return !posts.has(post[1])
      if (fs.existsSync(path.join(ROOT, 'public', pathname))) return false
      return !routes.some((route) => route.test(pathname))
    })

    expect(broken).toEqual([])
  })

  it('all point at a section that exists', () => {
    const broken = links.filter(({ file, href }) => {
      const id = href.split('#')[1]
      // Headings in posts get their ids when the post renders.
      if (!id || file.endsWith('.mdx') || href.startsWith('/blog/')) return false
      return !new RegExp(`\\b(?:\\w*[iI]d|anchor|slug)(?:=|: )\\{?["'\`]${id}["'\`]`).test(allSource)
    })

    expect(broken).toEqual([])
  })
})

describe('page navigation', () => {
  it('never slides the whole page after a link or the back button', () => {
    // `scroll-behavior: smooth` on the root made phones open the next page far
    // down and glide to the top.
    const offenders = [...sources]
      .filter(([, source]) =>
        /(?:documentElement|body)\.style\.scrollBehavior|scroll-behavior['"]?,/.test(source),
      )
      .map(([file]) => file)
    expect(offenders).toEqual([])
  })

  it('opens the thank-you links as real links, not pop-ups', () => {
    for (const page of ['app/thanks/client-page.tsx', 'app/thanks-call/client-page.tsx']) {
      expect(sources.get(page)).not.toContain('window.open')
    }
  })
})
