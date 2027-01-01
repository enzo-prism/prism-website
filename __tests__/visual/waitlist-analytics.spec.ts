import { expect, test } from '@playwright/test'

// Chromium resolves *.localhost locally. The production host gate permits this
// test hostname; every external request is intercepted below, including GA/Ads.
const port = process.env.PLAYWRIGHT_PORT ?? '3000'
test.use({ baseURL: `http://prism-audit.localhost:${port}` })

test.beforeEach(async ({ page }) => {
  // No test may send analytics, application data, or other traffic externally.
  await page.route('**/*', (route) =>
    new URL(route.request().url()).hostname === 'prism-audit.localhost'
      ? route.continue()
      : route.abort(),
  )
})

test('accepted waitlist receipt and conversion survive tracking/storage constraints', async ({
  page,
  isMobile,
}) => {
  const receipts: string[] = []
  await page.route('**/*', async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    if (url.hostname === 'prism-audit.localhost') return route.continue()
    if (url.hostname === 'formspree.io' && request.method() === 'POST') {
      receipts.push(request.postData() ?? '')
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: '{"ok":true}',
        headers: { 'Access-Control-Allow-Origin': '*' },
      })
    }
    if (url.hostname === 'formspree.io' && request.method() === 'OPTIONS') {
      return route.fulfill({
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST',
          'Access-Control-Allow-Headers': '*',
        },
      })
    }
    return route.abort()
  })
  await page.addInitScript(() => {
    Object.defineProperty(document, 'referrer', {
      configurable: true,
      value: 'https://chatgpt.com/c/private?email=private@example.com',
    })
    // The conversion must not depend on writing pending context into storage.
    const originalSetItem = Storage.prototype.setItem
    Storage.prototype.setItem = function (key, value) {
      if (this === window.sessionStorage)
        throw new DOMException('Blocked', 'SecurityError')
      originalSetItem.call(this, key, value)
    }
  })
  await page.goto('/waitlist?focus=ads')
  // Step 1: focus (prefilled) + timing.
  const timing = page.getByRole('radio', { name: /in 1–3 months/i })
  if (isMobile) await timing.locator('..').tap()
  else await timing.locator('..').click()
  await expect(timing).toBeChecked()
  await page.getByRole('button', { name: /^continue/i }).click()
  // Step 2: business links + goals.
  const noWebsite = page
    .getByRole('checkbox', { name: /i don.t have a website yet/i })
    .locator('..')
  if (isMobile) await noWebsite.tap()
  else await noWebsite.click()
  await expect(
    page.getByRole('checkbox', { name: /i don.t have a website yet/i }),
  ).toBeChecked()
  await page
    .getByLabel(/your goals/i)
    .fill('Local QA only; the endpoint is intercepted.')
  await page.getByRole('button', { name: /^continue/i }).click()
  // Step 3: contact.
  await page.getByLabel(/first name/i).fill('QA')
  await page.getByLabel(/last name/i).fill('Fixture')
  await page.getByLabel(/^email$/i).fill('qa@example.com')
  await page.getByRole('button', { name: /join the waitlist/i }).click()
  await expect(page).toHaveURL(/\/waitlist\/thank-you$/)
  expect(receipts).toHaveLength(1)
  const id = receipts[0].match(/waitlist-[a-f0-9-]{36}/)?.[0]
  expect(id).toBeTruthy()
  expect(receipts[0]).toContain('chatgpt.com')
  expect(receipts[0]).toContain('project_application')
  const leads = await page.evaluate(() =>
    (window.dataLayer ?? [])
      .map((entry) => Array.from(entry as ArrayLike<unknown>))
      .filter((entry) => entry[0] === 'event' && entry[1] === 'generate_lead'),
  )
  expect(leads).toHaveLength(1)
  expect(leads[0][2]).toMatchObject({
    transaction_id: id,
    lead_type: 'waitlist',
  })
  expect(JSON.stringify(leads)).not.toContain('qa@example.com')
  expect(JSON.stringify(leads)).not.toContain('private@example.com')
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    /you.re on the list/i,
  )
  const reloadedLeads = await page.evaluate(() =>
    (window.dataLayer ?? [])
      .map((entry) => Array.from(entry as ArrayLike<unknown>))
      .filter((entry) => entry[0] === 'event' && entry[1] === 'generate_lead'),
  )
  expect(reloadedLeads).toHaveLength(0)
  expect(receipts).toHaveLength(1)
})

test('priority titles and contextual links are rendered in HTML', async ({
  page,
}, testInfo) => {
  await page.goto('/ads')
  await page
    .getByRole('link', { name: /Google Ads destination fix/i })
    .locator('..')
    .screenshot({ path: testInfo.outputPath('ads-contextual-link.png') })
  await page.getByRole('link', { name: /Google Ads destination fix/i }).click()
  await expect(page).toHaveTitle('Google Ads: destination not working | Prism')
  await page.goto('/services')
  await page
    .getByRole('link', {
      name: /Read the full approach/i,
    })
    .screenshot({ path: testInfo.outputPath('services-contextual-link.png') })
  await page
    .getByRole('link', {
      name: /Read the full approach/i,
    })
    .click()
  await expect(page).toHaveTitle(
    "Small business growth: Prism's approach | Prism",
  )
})

test('queues a clean page view before impressions on a direct waitlist visit', async ({
  page,
}) => {
  await page.goto(
    '/waitlist?focus=ads&utm_source=campaign&private_key=hidden',
    {
      referer: 'https://referrer.example/start?private_key=hidden',
    },
  )
  const commands = () =>
    page.evaluate(() =>
      (window.dataLayer ?? []).map((entry) =>
        Array.from(entry as ArrayLike<unknown>),
      ),
    )
  await expect
    .poll(async () => (await commands()).map((c) => c[1]))
    .toContain('waitlist_form_view')
  const layer = await commands()
  const configs = layer.filter(([kind]) => kind === 'config')
  expect(configs).toEqual([
    ['config', expect.stringMatching(/^G-/), { send_page_view: false }],
    ['config', expect.stringMatching(/^AW-/)],
  ])
  expect(layer.slice(0, 4).map(([kind]) => kind)).toEqual([
    'consent', 'js', 'set', 'config',
  ])
  const events = layer.filter(([kind]) => kind === 'event')
  expect(events[0][1]).toBe('page_view')
  expect(events.filter(([, name]) => name === 'page_view')).toHaveLength(1)
  expect(layer).toContainEqual([
    'set',
    {
      page_location: new URL('/waitlist?utm_source=campaign', page.url()).href,
      page_referrer: 'https://referrer.example/start',
    },
  ])
  expect(JSON.stringify(layer)).not.toContain('private_key')
})

test('measures intentional portfolio actions without counting passive renders or scrubs', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const names = () =>
    page.evaluate(() =>
      (window.dataLayer ?? [])
        .map((entry) => Array.from(entry as ArrayLike<unknown>))
        .filter(
          ([kind, name]) =>
            kind === 'event' &&
            /^(showreel_|work_project_select|generate_lead)/.test(String(name)),
        )
        .map(([, name]) => name),
    )
  await page.goto('/')
  await page.getByRole('button', { name: 'Play showreel' }).click()
  const dialog = page.getByRole('dialog')
  await dialog
    .getByRole('button', { name: /^Jump to / })
    .nth(1)
    .click()
  await dialog.getByRole('slider').press('End')
  expect(await names()).toEqual(['showreel_open', 'showreel_chapter'])
  await dialog.getByRole('button', { name: 'Replay showreel' }).click()
  await expect
    .poll(names)
    .toEqual(['showreel_open', 'showreel_chapter', 'showreel_play'])
  await dialog.getByRole('button', { name: 'Close showreel' }).click()
  await page.goto('/case-studies')
  const next = page.getByRole('button', { name: 'Next project' })
  await next.click()
  await next.press('ArrowLeft')
  expect(await names()).toEqual(['work_project_select', 'work_project_select'])
})

test('internal traffic stays excluded across reloads and can opt back in', async ({
  page,
}) => {
  // Reload before the app can hydrate. The opt-out must already be durable.
  await page.route('**/_next/static/**/*.js*', (route) => route.abort())
  await page.goto('/waitlist?internal=1')
  expect(await page.evaluate(() => localStorage.getItem('prism_internal'))).toBe('1')
  await page.unroute('**/_next/static/**/*.js*')
  await page.goto('/waitlist')
  await expect(page.locator('#ga-loader')).toHaveCount(0)
  expect(await page.evaluate(() => window.dataLayer)).toBeUndefined()
  await page.goto('/waitlist?internal=0')
  await expect(page.locator('#ga-loader')).toHaveCount(1)
})
