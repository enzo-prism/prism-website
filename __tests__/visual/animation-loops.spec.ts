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

  test('the light dial follows keyboard input and live motion preferences', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/')
    const dial = page.getByRole('slider', { name: 'Move the light' })
    await expect(dial).toBeVisible({ timeout: 15_000 })
    await dial.press('Home')
    await expect(dial).toHaveValue('0')
    await dial.press('ArrowRight')
    await expect(dial).toHaveValue('1')
    await dial.press('End')
    await expect(dial).toHaveValue((await dial.getAttribute('max'))!)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(dial).toBeHidden()
    await expect(page.locator('#homepage-hero canvas')).not.toHaveAttribute('data-ready', 'true')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await expect(dial).toBeVisible({ timeout: 15_000 })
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

test('Back from a service restores the homepage after See the work', async ({ page }) => {
  await page.goto('/')
  await page.locator('#homepage-hero').getByRole('link', { name: 'See the work' }).click()
  await expect(page).toHaveURL(/#work$/)
  await expect(page.locator('#work h2')).toBeInViewport()
  const cards = page.locator('#services [data-home-service-card]')
  await expect(cards).toHaveCount(4)
  const link = cards.last().getByRole('link')
  await link.scrollIntoViewIfNeeded()
  await link.click()
  await expect(page).toHaveURL(/\/aeo$/)
  await expect(page.locator('#service-hero-title')).toBeVisible()
  // A plain hash entry can restore the URL without restoring the home route.
  await page.goBack()
  await expect(page).toHaveURL(/\/#work$/)
  await expect(page.locator('#service-hero-title')).toBeHidden()
  await expect(page.locator('#work h2')).toBeVisible()
  // History can restore the original scroll offset or the URL fragment.
  await expect
    .poll(() =>
      page.locator('#work h2').or(cards.last()).evaluateAll(
        (elements) =>
          elements.some((el) => {
            const { top, bottom } = el.getBoundingClientRect()
            return top < innerHeight && bottom > 0
          }),
      ),
    )
    .toBe(true)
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

test('service glass waits for interaction and shows a traced frame', async ({
  page,
}) => {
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
  const canvas = card.locator('.glass-turn')
  await expect(canvas).toBeInViewport()
  if (mouse) await card.hover()
  else
    await page.evaluate(() =>
      window.scrollBy({ top: 120, behavior: 'instant' }),
    )
  await expect(canvas).toBeVisible()
  expect(frames.length).toBeGreaterThan(0)
  expect(frames.every((url) => !url.endsWith('/08.avif'))).toBe(true)
  if (mouse) {
    await page.mouse.move(0, 0)
    await expect(canvas).toBeHidden()
  }
})

test('home glass turns on focus, reverses and respects a live motion change', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Pointer and keyboard')
  const frames: string[] = []
  page.on('request', (request) => {
    if (/\/glass\/website-day\/\d+\.avif/.test(request.url()))
      frames.push(request.url().split('/').pop()!)
  })
  await page.goto('/')
  const card = page.locator('[data-home-service-card]').first()
  const canvas = card.locator('.glass-turn')
  await card.scrollIntoViewIfNeeded()
  await expect(canvas).toBeInViewport()
  await card.getByRole('link').focus()
  await expect(canvas).toBeVisible()
  await expect.poll(() => frames.length).toBe(3)
  expect(frames.sort()).toEqual(['05.avif', '06.avif', '07.avif'])
  await card.getByRole('link').blur()
  await expect(canvas).toBeHidden()

  const box = (await card.boundingBox())!
  const y = box.y + box.height / 2
  await page.mouse.move(box.x + box.width - 5, y)
  await expect(canvas).toBeVisible()
  await page.mouse.move(box.x + 5, y)
  await expect.poll(() => frames.includes('00.avif')).toBe(true)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(canvas).toBeHidden()
  await expect(card.locator('img:visible')).toBeVisible()
  const count = frames.length
  await page.mouse.move(box.x + box.width - 5, y, { steps: 10 })
  expect(frames).toHaveLength(count)
})

test('Save-Data keeps the glass still and the service link usable', async ({
  page,
  isMobile,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'connection', {
      configurable: true,
      value: { saveData: true },
    })
  })
  const requests: string[] = []
  page.on('request', (request) => {
    if (/\/glass\/\w+-(day|night)\/\d+\.avif/.test(request.url()))
      requests.push(request.url())
  })
  await page.goto('/')
  const card = page.locator('[data-home-service-card]').first()
  await card.scrollIntoViewIfNeeded()
  const still = card.locator('img:visible')
  // Firefox can reject decode() before lazy loading picks a source.
  await expect.poll(() => still.evaluate((img: HTMLImageElement) =>
    img.complete && img.naturalWidth > 0,
  )).toBe(true)
  await still.evaluate((img: HTMLImageElement) => img.decode())
  if (isMobile) {
    await page.evaluate(() =>
      window.scrollBy({ top: 80, behavior: 'instant' }),
    )
  } else {
    await card.hover()
  }
  await card.getByRole('link').focus()
  await expect(card.locator('.glass-turn')).toBeHidden()
  await expect(still).toBeVisible()
  await card.getByRole('link').click()
  await expect(page).toHaveURL(/\/website-design$/)
  expect(requests).toEqual([])
})

test('a missing glass view is skipped and the sharp still returns', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Keyboard focus')
  let failures = 0
  await page.route('**/glass/website-day/07.avif', (route) => {
    failures++
    return route.abort()
  })
  await page.goto('/')
  const card = page.locator('[data-home-service-card]').first()
  const link = card.getByRole('link')
  await card.scrollIntoViewIfNeeded()
  await link.focus()
  await expect(card.locator('.glass-turn')).toBeVisible()
  await link.blur()
  await expect(card.locator('.glass-turn')).toBeHidden()
  await expect(card.locator('img:visible')).toBeVisible()
  expect(failures).toBe(1)
})

test('showreel scrubs across projects, replays and returns focus on Escape', async ({ page }) => {
  await page.goto('/')
  const launch = page.getByRole('button', { name: 'Play showreel' })
  await launch.click()
  const player = page.getByRole('dialog', { name: 'Prism client showreel' })
  const slider = player.getByRole('slider')
  await player.getByRole('button', { name: 'Pause showreel' }).click()
  await player.getByRole('button', { name: 'Jump to Olympic Bootworks' }).click()
  await expect(slider).toHaveValue('6')
  await expect(player.getByRole('link')).toHaveAttribute('href', '/case-studies/olympic-bootworks')
  await slider.press('End')
  await expect(player.getByRole('link')).toHaveAttribute('href', '/case-studies/mach-1')
  await player.getByRole('button', { name: 'Replay showreel' }).click()
  await expect.poll(() => slider.evaluate(el => (el as HTMLInputElement).valueAsNumber)).toBeLessThan(6)
  await page.keyboard.press('Escape')
  await expect(player).toBeHidden()
  await expect(launch).toBeFocused()
})

test('reduced motion opens a paused gallery and keeps chapter selection available', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Play showreel' }).click()
  const player = page.getByRole('dialog', { name: 'Prism client showreel' })
  await expect(player.getByRole('slider')).toHaveValue('0')
  await expect(player.getByRole('button', { name: 'Play showreel' })).toBeVisible()
  await player.getByRole('button', { name: 'Jump to Practice Transitions Institute' }).click()
  await expect(player.getByRole('slider')).toHaveValue('12')
  await player.getByRole('button', { name: 'Close showreel' }).click()
  await expect(player).toBeHidden()
})

test('film controls can scroll clear of both bars on short phones', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Phone action bar only')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 664 }]) {
    await page.setViewportSize(viewport)
    const buttons = page.locator('#work [data-slot] button:visible')
    await expect(buttons).toHaveCount(3)
    for (const button of await buttons.all()) {
      await button.evaluate((element) =>
        element.scrollIntoView({ block: 'center', behavior: 'instant' }),
      )
      await expect.poll(() => button.evaluate((element) => {
        const rect = element.getBoundingClientRect()
        return [0.1, 0.5, 0.9].every((fraction) =>
          element.contains(document.elementFromPoint(
            rect.left + rect.width / 2,
            rect.top + rect.height * fraction,
          )),
        )
      })).toBe(true)
      await button.tap()
      await expect(button).toHaveAccessibleName(/^Pause /)
      await button.tap()
      await expect(button).toHaveAccessibleName(/^Play /)
    }
  }
})

test('Homepage light folds from the keyboard and leaves a still on motion change', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const fold = page.getByRole('button', { name: 'Fold glass', exact: true })
  const unfold = page.getByRole('button', { name: 'Unfold glass', exact: true })
  const dial = page.getByRole('slider', { name: 'Move the light' })
  await expect(fold).toBeVisible({ timeout: 15_000 })
  await fold.press('Enter')
  await expect(unfold).toBeFocused()
  await expect(dial).toHaveValue('26')
  await unfold.press('Space')
  await expect(fold).toBeVisible()
  await expect(dial).toHaveValue('50')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(fold).toBeHidden()
  await expect(dial).toBeHidden()
})

test('Work gallery keeps the caption and screen in sync and opens the selected project', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/case-studies')
  const wheel = page.getByRole('region', { name: 'Explore client websites' })
  const caption = wheel.getByRole('link').last()
  const screen = wheel.getByRole('link').first()
  const next = wheel.getByRole('button', { name: 'Next project' })
  const first = await caption.getAttribute('href')
  await next.click()
  await expect(caption).not.toHaveAttribute('href', first!)
  await next.press('ArrowLeft')
  await expect(screen).toHaveAttribute('href', first!)
  await next.press('ArrowLeft')
  await expect(caption).not.toHaveAttribute('href', first!)
  const selected = await caption.getAttribute('href')
  await expect(screen).toHaveAttribute('href', selected!)
  await screen.click()
  await expect(page).toHaveURL(selected!)
  await expect(page.locator('#case-study-title')).toBeVisible()
})

test('Back restores the Work gallery after Browse the work and a project visit', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/case-studies')
  await page.getByRole('link', { name: 'Browse the work', exact: true }).click()
  await expect(page).toHaveURL(/#case-studies-list$/)
  await expect(page.locator('#case-studies-list')).toBeInViewport()
  const wheel = page.getByRole('region', { name: 'Explore client websites' })
  await wheel.getByRole('button', { name: 'Next project' }).click()
  await wheel.getByRole('link').first().click()
  await expect(page.locator('#case-study-title')).toBeVisible()
  await page.goBack()
  // A fragment can restore the correct URL while leaving the project on screen.
  await expect(page).toHaveURL('/case-studies#case-studies-list')
  await expect(page.locator('#case-study-title')).toBeHidden()
  await expect(wheel).toBeVisible()
})

test('Work gallery drag advances without following the link under the pointer', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Mouse gesture')
  await page.goto('/case-studies')
  const wheel = page.getByRole('region', { name: 'Explore client websites' })
  const screen = wheel.getByRole('link').first()
  const first = await screen.getAttribute('href')
  await screen.scrollIntoViewIfNeeded()
  const rect = (await screen.boundingBox())!
  const y = rect.y + rect.height / 2
  await page.mouse.move(rect.x + rect.width * 0.8, y)
  await page.mouse.down()
  await page.mouse.move(rect.x + rect.width * 0.05, y, { steps: 12 })
  await page.mouse.up()
  await expect(screen).not.toHaveAttribute('href', first!)
  await expect(page).toHaveURL('/case-studies')
})
