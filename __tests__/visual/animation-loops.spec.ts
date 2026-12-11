import { expect, test } from '@playwright/test'

test.describe('Hero motion', () => {
  test('homepage refraction scene and logo rail are in motion', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/', { waitUntil: 'domcontentloaded' })

    const scene = page.locator('[data-testid="home-refraction"] svg')
    await scene.scrollIntoViewIfNeeded()
    await expect(scene).toBeVisible()
    // The spectrum extends from the glass on load (CSS keyframes).
    const spectrumAnimations = await page.evaluate(() =>
      Array.from(
        document.querySelectorAll('[data-testid="home-refraction"] polygon'),
      ).map((node) => getComputedStyle(node).animationName),
    )
    expect(spectrumAnimations.some((name) => name && name !== 'none')).toBe(
      true,
    )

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
  await expect(scene.locator('img')).toBeVisible()
  expect(
    await scene.locator('img').evaluate(async (img: HTMLImageElement) => {
      await img.decode()
      return img.naturalWidth
    }),
  ).toBe(1536)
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
