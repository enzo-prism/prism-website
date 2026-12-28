import { expect, test, type Page } from '@playwright/test'

/** Coarse fingerprint of what the hero canvas currently shows. */
const paintedFrame = (page: Page) =>
  page.locator('#homepage-hero canvas').evaluate((node) => {
    const canvas = node as HTMLCanvasElement
    const copy = document.createElement('canvas')
    copy.width = 24
    copy.height = 24
    const context = copy.getContext('2d')!
    context.drawImage(canvas, 0, 0, 24, 24)
    return context
      .getImageData(0, 0, 24, 24)
      .data.reduce((sum, value, index) => sum + value * (index + 1), 0)
  })

const lightsOff = (page: Page) =>
  page.evaluate(() => document.documentElement.classList.contains('dark'))

test.describe('Homepage light', () => {
  test('the visitor can move the sun', async ({ page, isMobile }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/')
    // Zero until the first frame is painted over the still.
    await expect.poll(() => paintedFrame(page), { timeout: 15_000 }).toBeGreaterThan(0)
    // Let the opening sweep finish.
    await expect
      .poll(async () => {
        const before = await paintedFrame(page)
        await page.waitForTimeout(400)
        return (await paintedFrame(page)) === before
      }, { timeout: 15_000 })
      .toBe(true)

    const rest = await paintedFrame(page)
    if (isMobile) {
      await page.evaluate(() => window.scrollTo({ top: 260, behavior: 'instant' }))
    } else {
      await page.mouse.move(120, 420)
      await page.mouse.move(1100, 420, { steps: 8 })
      await page.mouse.move(160, 420, { steps: 8 })
    }
    await expect.poll(() => paintedFrame(page)).not.toBe(rest)
  })

  test('reduced motion keeps the finished still', async ({ page }) => {
    const frames: string[] = []
    page.on('request', (request) => {
      if (/\/light\/(day|night)-(wide|tall)\//.test(request.url())) frames.push(request.url())
    })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const still = page.locator('#homepage-hero img').first()
    await expect(still).toBeVisible()
    await still.evaluate((image) => (image as HTMLImageElement).decode())
    await page.waitForTimeout(1200)
    expect(frames).toEqual([])
  })

  test('the lights switch works, persists and follows to other pages', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    expect(await lightsOff(page)).toBe(false)
    await page.locator('header').getByRole('switch', { name: 'Lights' }).click()
    await expect.poll(() => lightsOff(page)).toBe(true)
    await page.goto('/pricing')
    expect(await lightsOff(page)).toBe(true)
  })
})

test('the logo rail moves, holds under the pointer, and the work link lands below the header', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const track = page.locator('#clients .prism-marquee-track').first()
  await page.locator('#clients').scrollIntoViewIfNeeded()
  const before = await track.evaluate((el) => getComputedStyle(el).transform)
  await expect
    .poll(() => track.evaluate((el) => getComputedStyle(el).transform))
    .not.toBe(before)
  if (!isMobile) {
    await page.locator('#clients .prism-marquee').hover()
    await expect(track).toHaveCSS('animation-play-state', 'paused')
    await page.mouse.move(5, 5)
    await expect(track).toHaveCSS('animation-play-state', 'running')
  }

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.locator('#homepage-hero').getByRole('link', { name: 'See the work' }).click()
  await expect(page).toHaveURL(/#work$/)
  await expect(page.locator('#work h2')).toBeInViewport()
})

test('a service row opens its room', async ({ page }) => {
  await page.goto('/')
  const cards = page.locator('#services [data-home-service-card]')
  await expect(cards).toHaveCount(4)
  const link = cards.last().getByRole('link')
  await link.scrollIntoViewIfNeeded()
  await link.click()
  await expect(page).toHaveURL(/\/aeo$/)
  await expect(page.locator('#service-hero-title')).toBeVisible()
})

test('a story card comes back lit after scrolling past it', async ({ page }) => {
  await page.goto('/')
  const dim = () =>
    page.locator('#work [data-slot="0"]').evaluate((slot) => {
      const clip = slot.querySelector('[class*="tileClip"]')
      if (!clip) return 1
      const shade = getComputedStyle(clip, '::after')
      // Browsers without scroll timelines get no shade at all.
      return shade.content === 'none' ? 0 : Number(shade.opacity)
    })
  await page.locator('footer').scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.waitForTimeout(400)
  await page.locator('#work h2').scrollIntoViewIfNeeded()
  await page.waitForTimeout(400)
  expect(await dim()).toBeLessThan(0.05)
})

test('the arrow on a service card opens the service too', async ({ page }) => {
  await page.goto('/')
  const card = page.locator('#services [data-home-service-card]').first()
  await card.scrollIntoViewIfNeeded()
  const hit = await card.evaluate((element) => {
    element.scrollIntoView({ block: 'center', behavior: 'instant' })
    const arrow = element.querySelector(':scope > span') as HTMLElement
    const box = arrow.getBoundingClientRect()
    const target = document.elementFromPoint(
      box.left + box.width / 2,
      box.top + box.height / 2,
    )
    return target?.closest('a')?.getAttribute('href')
  })
  expect(hit).toBe('/website-design')
})

test('the turning glass and the film wait for the visitor', async ({ page }) => {
  const frames: string[] = []
  page.on('request', (request) => {
    if (/\/glass\/\w+-(day|night)\/\d+\.avif/.test(request.url()))
      frames.push(request.url())
  })
  await page.goto('/services', { waitUntil: 'load' })
  await page.waitForTimeout(1500)
  expect(frames).toEqual([])

  const mouse = await page.evaluate(
    () => matchMedia('(hover: hover) and (pointer: fine)').matches,
  )
  const card = page.locator('[data-glass-host]').first()
  await card.scrollIntoViewIfNeeded()
  if (mouse) await card.hover()
  else await page.evaluate(() => window.scrollBy(0, 40))
  await expect.poll(() => frames.length).toBeGreaterThan(3)
})
