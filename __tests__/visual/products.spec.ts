import { expect, test } from '@playwright/test'

for (const width of [1024, 1280, 1440]) {
  test(`Header navigation fits and supports keyboard navigation at ${width}px`, async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'desktop-chromium',
      'Desktop header navigation; touch emulation has its own menu spec.',
    )
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    const nav = page.getByRole('navigation', { name: 'Main', exact: true })
    const links = nav.getByRole('link')
    await expect(links).toHaveText(['Work', 'Wall of Love', 'How we work', 'Pricing'])
    await expect(nav.getByRole('button', { name: /services/i })).toBeVisible()

    const work = nav.getByRole('link', { name: 'Work', exact: true })
    await work.focus()
    await page.keyboard.press('Tab')
    await expect(nav.getByRole('button', { name: /services/i })).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(
      nav.getByRole('link', { name: 'Wall of Love', exact: true }),
    ).toBeFocused()

    await work.click()
    await expect(page).toHaveURL(/\/case-studies$/)
    await expect(
      nav.getByRole('link', { name: 'Work', exact: true }),
    ).toHaveAttribute('aria-current', 'page')

    const geometry = await page.evaluate(() => {
      const logo = document
        .querySelector('header a[aria-label="Prism home"]')
        ?.getBoundingClientRect()
      const nav = document
        .querySelector('header nav[aria-label="Main"]')
        ?.getBoundingClientRect()
      const cta = document
        .querySelector('[data-testid="navbar-cta"]')
        ?.getBoundingClientRect()
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        logoOverlap: logo && nav ? logo.right - nav.left : 0,
        ctaOverlap: cta && nav ? nav.right - cta.left : 0,
      }
    })
    expect(geometry.overflow).toBeLessThanOrEqual(1)
    expect(geometry.logoOverlap).toBeLessThanOrEqual(0)
    expect(geometry.ctaOverlap).toBeLessThanOrEqual(0)
  })
}

test('Services menu opens and links exactly the four services', async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== 'desktop-chromium',
    'Desktop header navigation; touch emulation has its own menu spec.',
  )
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/about')
  const nav = page.getByRole('navigation', { name: 'Main', exact: true })
  await nav.getByRole('button', { name: /services/i }).click()
  const menu = page.locator('[data-slot="navigation-menu-content"]')
  await expect(menu).toBeVisible()
  // Four services (AEO leads), then "All services" and the featured
  // waitlist card.
  await expect(menu.locator('ul > li a')).toHaveCount(4)
  await expect(menu.getByRole('link', { name: 'All services' })).toHaveAttribute(
    'href',
    '/services',
  )
  await expect(menu.locator('ul > li a').first()).toHaveAttribute(
    'href',
    '/aeo',
  )
  for (const [name, href] of [
    ['AEO', '/aeo'],
    ['Website Design', '/website-design'],
    ['Content', '/content'],
    ['Ads', '/ads'],
    ['All services', '/services'],
  ]) {
    await expect(
      menu.getByRole('link', { name: new RegExp(`^${name}`) }).first(),
    ).toHaveAttribute('href', href)
  }
  await expect(
    page.locator('a[href="/dental-os"], a[href="/prism-infinity"]'),
  ).toHaveCount(0)
})

for (const width of [390, 768, 1280]) {
  test(`Products section and footer are usable at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/about#products')
    const section = page.locator('#products')
    await section.scrollIntoViewIfNeeded()
    await expect(
      section.getByRole('heading', {
        name: 'built for our team. free for yours.',
      }),
    ).toBeVisible()
    for (const name of ['Midas', 'zRead']) {
      await expect(
        section.getByRole('link', { name, exact: true }),
      ).toHaveAttribute('target', '_blank')
      await expect(
        page
          .getByRole('navigation', { name: 'Footer', exact: true })
          .getByRole('link', { name, exact: true }),
      ).toHaveAttribute('target', '_blank')
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBeLessThanOrEqual(1)
  })
}

test('All services remains reachable in a short desktop viewport', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 380 })
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Main', exact: true })
  await nav.getByRole('button', { name: 'Services' }).click()
  await nav.getByRole('link', { name: 'All services' }).click()
  await expect(page).toHaveURL(/\/services$/)
})

test('the Services menu survives a click and a slow pointer, and leaves cleanly', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'Mouse behaviour.')
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/')
  const trigger = page
    .getByRole('navigation', { name: 'Main', exact: true })
    .getByRole('button', { name: 'Services' })
  const box = (await trigger.boundingBox())!
  const x = box.x + box.width / 2
  const isOpen = () => trigger.getAttribute('data-state')

  await expect(async () => {
    await page.mouse.move(40, 700)
    await page.mouse.move(x, box.y + 20, { steps: 3 })
    await expect(trigger).toHaveAttribute('data-state', 'open', { timeout: 800 })
  }).toPass()
  await page.mouse.down()
  await page.mouse.up()
  await page.waitForTimeout(300)
  expect(await isOpen(), 'a click after hover keeps it open').toBe('open')

  // Rest in the gap between the bar and the panel.
  await page.mouse.move(x, box.y + box.height + 10, { steps: 4 })
  await page.waitForTimeout(500)
  expect(await isOpen(), 'the gap does not close it').toBe('open')
  await page.mouse.move(x, box.y + 130, { steps: 5 })
  await page.waitForTimeout(400)
  expect(await isOpen(), 'the panel holds it open').toBe('open')

  await page.mouse.move(40, 700, { steps: 3 })
  await expect(trigger).toHaveAttribute('data-state', 'closed')
})
