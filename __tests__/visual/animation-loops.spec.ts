import { expect, test } from '@playwright/test'

test.describe('Hero motion', () => {
  test('the first viewport defers story captures until the work link is focused', async ({
    page,
    browserName,
  }) => {
    test.skip(
      browserName !== 'chromium',
      'Check the request budget on desktop and mobile Chrome',
    )
    const captures = new Set<string>()
    const fonts = new Set<string>()
    page.on('request', (request) => {
      const url = new URL(request.url())
      const image = url.searchParams.get('url') || url.pathname
      if (image.startsWith('/case-studies/scroll/')) captures.add(image)
      if (url.pathname.endsWith('.woff2')) fonts.add(url.pathname)
    })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/')
    await expect(
      page.getByRole('button', { name: 'Pause prism animation' }),
    ).toBeVisible()
    await page.evaluate(() => document.fonts.ready.then(() => true))
    expect(page.workers().length).toBeGreaterThan(0)
    expect(fonts.size).toBe(2)
    expect([...captures]).toEqual([])
    await page
      .locator('#homepage-hero')
      .getByRole('link', { name: 'See the work', exact: true })
      .focus()
    await expect.poll(() => captures.size).toBe(2)
    await page
      .locator('#work article')
      .first()
      .locator('img')
      .evaluateAll((images) =>
        Promise.all(
          images.map((image) => (image as HTMLImageElement).decode()),
        ),
      )
  })

  test('homepage refraction scene and logo rail are in motion', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/', { waitUntil: 'domcontentloaded' })

    const scene = page.getByTestId('home-refraction')
    const light = scene.locator('canvas')
    await expect(light).toBeVisible()
    await light.scrollIntoViewIfNeeded()
    // Compare actual pixels in the outgoing beam rather than animation names.
    const sample = () =>
      light.evaluate((canvas: HTMLCanvasElement) => {
        // A transferred canvas cannot expose its worker context on the page.
        // Sample the actual composited beam in a single-pixel-wide copy.
        const sample = document.createElement('canvas')
        sample.width = 1
        sample.height = canvas.height
        const ctx = sample.getContext('2d')!
        const x = Math.round(canvas.width * 0.75)
        ctx.drawImage(canvas, -x, 0)
        const column = ctx.getImageData(0, 0, 1, canvas.height).data
        return column.reduce((sum, value, index) => sum + value * index, 0)
      })
    const initial = await sample()
    await expect.poll(sample).not.toBe(initial)
    await scene.getByRole('button', { name: 'Pause prism animation' }).click()
    const frozen = await sample()
    await page.waitForTimeout(240)
    expect(await sample()).toBe(frozen)
    await scene.getByRole('button', { name: 'Resume prism animation' }).click()
    await expect.poll(sample).not.toBe(frozen)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(light).toBeHidden()
    await expect(scene.getByRole('button')).toHaveCount(0)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await expect(light).toBeVisible()

    for (const id of ['clients']) {
      await page.locator(`#${id}`).scrollIntoViewIfNeeded()
      const track = page.locator(`#${id} .prism-marquee-track`).first()
      const before = await track.evaluate(
        (el) => getComputedStyle(el).transform,
      )
      await page.waitForTimeout(600)
      const after = await track.evaluate((el) => getComputedStyle(el).transform)
      expect(after, `#${id} marquee is static`).not.toBe(before)
    }
  })
})

test('the work link lands below the header and both loops can be stopped', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const track = page.locator('#clients .prism-marquee-track').first()
  await page.getByRole('button', { name: 'Pause client logos' }).click()
  await expect(track).toHaveCSS('animation-play-state', 'paused')
  await page.getByRole('button', { name: 'Resume client logos' }).click()
  await expect(track).toHaveCSS('animation-play-state', 'running')

  await page
    .locator('#homepage-hero')
    .getByRole('link', { name: 'See the work' })
    .click()
  await expect(page).toHaveURL(/#work$/)
  const work = page.locator('#work')
  await expect(work.locator('h2')).toBeInViewport()
  await expect(
    work
      .getByRole('navigation', { name: 'Featured projects' })
      .getByRole('link'),
  ).toHaveCount(3)
  const preview = work.getByRole('article', { name: 'Exquisite Dentistry' })
  await preview.getByRole('button', { name: /^Pause/ }).click()
  await expect(preview.getByRole('img').first()).toHaveCSS(
    'animation-play-state',
    'paused',
  )
  await preview.getByRole('button', { name: /^Resume/ }).click()
  await expect(preview.getByRole('img').first()).toHaveCSS(
    'animation-play-state',
    'running',
  )
  await expect(preview.getByRole('link', { name: /^Explore/ })).toHaveAttribute(
    'href',
    '/case-studies/exquisite-dentistry',
  )
})

test('reduced motion shows the finished artwork and usable service links', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const scene = page.getByTestId('home-refraction')
  await expect(scene.locator('img:visible')).toHaveCount(2)
  await expect(scene.locator('canvas')).toBeHidden()
  await expect(scene.getByRole('button')).toHaveCount(0)
  expect(
    await scene.locator('img').evaluateAll(async (images) =>
      Promise.all(
        images.map(async (node) => {
          const image = node as HTMLImageElement
          await image.decode()
          // With srcset, naturalWidth is density-corrected for the chosen candidate.
          return {
            source: new URL(image.currentSrc).searchParams.get('url'),
            originalWidth: image.getAttribute('width'),
            decoded: image.naturalWidth > 0 && image.naturalHeight > 0,
          }
        }),
      ),
    ),
  ).toEqual([
    { source: '/illustrations/prism-crystal.webp', originalWidth: '1254', decoded: true },
    { source: '/illustrations/prism-spectrum.webp', originalWidth: '1600', decoded: true },
  ])
  // WebKit reports a 0.01ms tab-size transition on descendants when the
  // webfont replaces its fallback. Inspect the painted, font-ready scene.
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    )
  })
  expect(
    await scene.evaluate(
      (node) => node.getAnimations({ subtree: true }).length,
    ),
  ).toBe(0)
  await expect(page.locator('[data-loop-paused]:visible')).toHaveCount(0)
  const services = page.locator('#homepage-hero nav a')
  expect(
    await services.evaluateAll((links) =>
      links.map((link) => link.getAttribute('href')),
    ),
  ).toEqual(['/website-design', '/content', '/ads', '/aeo'])
  await services.last().click()
  await expect(page).toHaveURL(/\/aeo$/)
  await expect(page.locator('#service-hero-title')).toBeVisible()
})

test('pausing a story leaves the next panel reachable as the deck stacks', async ({
  page,
  isMobile,
  browserName,
}) => {
  test.skip(isMobile, 'The sticky deck only applies on desktop.')
  await page.setViewportSize({ width: 1440, height: 960 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const deck = page.getByRole('list', { name: 'Client stories' })
  await expect(deck).toHaveAttribute('data-fit', 'true')
  const panels = deck.getByRole('article')
  const first = panels.first()
  const next = panels.nth(1)
  await first.getByRole('button', { name: /^Pause/ }).click()
  await next.evaluate((panel) => {
    panel.parentElement?.scrollIntoView({ behavior: 'instant', block: 'start' })
  })

  const frontPanel = () =>
    next.evaluate((panel) => {
      const { left, top, width, height } = panel.getBoundingClientRect()
      return document
        .elementFromPoint(left + width / 2, top + height / 2)
        ?.closest('article')
        ?.getAttribute('aria-labelledby')
    })
  await expect.poll(frontPanel).toBe(await next.getAttribute('aria-labelledby'))

  // Keyboard users must still be able to uncover the earlier card.
  await next.getByRole('link', { name: /^Read/ }).focus()
  // macOS WebKit needs Option to include buttons in tab navigation.
  const optionTab = browserName === 'webkit' && process.platform === 'darwin'
  await page.keyboard.press(optionTab ? 'Alt+Shift+Tab' : 'Shift+Tab')
  await expect(first.locator(':focus-visible')).toHaveCount(1)
  await expect
    .poll(frontPanel)
    .toBe(await first.getAttribute('aria-labelledby'))
})
