import { expect, test } from '@playwright/test'

test.use({ contextOptions: { reducedMotion: 'reduce' } })

for (const path of [
  '/',
  '/about',
  '/pricing',
  '/services',
  '/waitlist',
  '/website-design',
  '/content',
  '/ads',
  '/aeo',
  '/case-studies',
  '/case-studies/exquisite-dentistry',
  '/case-studies/mach-1',
  '/blog',
  '/dental-website',
]) {
  test(`headlines are solid and whole on ${path}`, async ({ page }) => {
    await page.goto(path)
    await expect(page.locator('h1')).toBeVisible()
    await page.evaluate(() => document.fonts.ready)

    const headings = await page.locator('main :is(h1, h2)').evaluateAll((nodes) =>
      nodes
        // Skip headings meant only for screen readers (1px boxes).
        .filter((node) => node.getBoundingClientRect().height > 2)
        .map((node) => {
          const style = getComputedStyle(node)
          // Ink below the last baseline must stay inside any clipping parent.
          const canvas = document.createElement('canvas').getContext('2d')!
          canvas.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
          const descent = canvas.measureText('gjpqy').actualBoundingBoxDescent
          const marker = document.createElement('span')
          marker.style.cssText = 'display:inline-block;width:0;height:0'
          node.append(marker)
          const ink = marker.getBoundingClientRect().bottom + descent
          marker.remove()
          let clip = Infinity
          for (
            let parent: Element | null = node;
            parent && parent !== document.body;
            parent = parent.parentElement
          ) {
            if (/hidden|clip/.test(getComputedStyle(parent).overflowY)) {
              clip = Math.min(clip, parent.getBoundingClientRect().bottom)
            }
          }
          return {
            text: node.textContent?.trim().slice(0, 80),
            fill: style.webkitTextFillColor,
            clearance: clip === Infinity ? 1 : clip - ink,
          }
        }),
    )
    expect(headings.length).toBeGreaterThan(0)
    for (const heading of headings) {
      expect(heading.fill, JSON.stringify(heading)).not.toBe('rgba(0, 0, 0, 0)')
      expect(heading.clearance, JSON.stringify(heading)).toBeGreaterThanOrEqual(0)
    }
    expect(
      await page.evaluate(
        () => document.body.scrollWidth <= window.innerWidth + 1,
      ),
    ).toBe(true)
  })
}
