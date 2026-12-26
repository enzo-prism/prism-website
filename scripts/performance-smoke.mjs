import { chromium, devices, firefox, webkit } from '@playwright/test'

const baseUrl = process.env.PERF_BASE_URL ?? 'http://127.0.0.1:3301'

const routes = [
  { path: '/', heading: /turn attention into growth\./i },
  { path: '/about', heading: /built by enzo sison\./i },
  {
    path: '/pricing',
    heading: /a clearer way to invest in growth\./i,
  },
  { path: '/waitlist', heading: /tell us about your business/i },
]

const targetProfiles = [
  {
    name: 'desktop-chromium',
    browserType: chromium,
    contextOptions: {
      ...devices['Desktop Chrome'],
      viewport: { width: 1280, height: 720 },
    },
    budgets: {
      headingVisibleMs: 5000,
      domContentLoadedMs: 2500,
      loadEventEndMs: 6000,
      lcpMs: 4000,
      cls: 0.25,
    },
  },
  {
    name: 'desktop-firefox',
    browserType: firefox,
    contextOptions: {
      viewport: { width: 1280, height: 720 },
      userAgent: devices['Desktop Firefox'].userAgent,
      deviceScaleFactor: 1,
      isMobile: false,
      hasTouch: false,
    },
    budgets: {
      headingVisibleMs: 5500,
      domContentLoadedMs: 3000,
      loadEventEndMs: 6500,
    },
  },
  {
    name: 'desktop-webkit',
    browserType: webkit,
    contextOptions: {
      ...devices['Desktop Safari'],
      viewport: { width: 1280, height: 720 },
    },
    budgets: {
      headingVisibleMs: 5500,
      domContentLoadedMs: 3000,
      loadEventEndMs: 6500,
    },
  },
  {
    name: 'mobile-chromium',
    browserType: chromium,
    contextOptions: {
      ...devices['Pixel 7'],
    },
    budgets: {
      headingVisibleMs: 9000,
      domContentLoadedMs: 5500,
      loadEventEndMs: 11000,
      lcpMs: 8000,
      cls: 0.25,
    },
  },
  {
    name: 'mobile-webkit',
    browserType: webkit,
    contextOptions: {
      ...devices['iPhone 13'],
    },
    budgets: {
      headingVisibleMs: 9500,
      domContentLoadedMs: 6000,
      loadEventEndMs: 11500,
    },
  },
]

function formatMetric(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return 'n/a'
  }

  return `${Math.round(value)}ms`
}

async function measureRoute(profile, route) {
  const browser = await profile.browserType.launch({ headless: true })
  const context = await browser.newContext(profile.contextOptions)
  const page = await context.newPage()

  await page.addInitScript(() => {
    // Core Web Vitals observers. Chromium reports LCP + CLS; Firefox/WebKit
    // may report neither, in which case those budgets are skipped (same
    // pattern as the navigation-timing fallbacks below).
    window.__PRISM_VITALS__ = { lcpMs: null, cls: 0, clsSeen: false }
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          window.__PRISM_VITALS__.lcpMs = entry.startTime
        }
      }).observe({ type: 'largest-contentful-paint', buffered: true })
    } catch {}
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) {
            window.__PRISM_VITALS__.cls += entry.value
          }
        }
      }).observe({ type: 'layout-shift', buffered: true })
      // Registered successfully: CLS is measured even when it stays 0.
      window.__PRISM_VITALS__.clsSeen = true
    } catch {}
  })

  const navigationStartedAt = Date.now()

  await page.goto(`${baseUrl}${route.path}`, { waitUntil: 'domcontentloaded' })
  await page.getByRole('heading', { level: 1, name: route.heading }).waitFor({
    state: 'visible',
    timeout: 20_000,
  })

  const headingVisibleMs = Date.now() - navigationStartedAt

  try {
    await page.waitForLoadState('load', { timeout: 10_000 })
  } catch {
    // Keep the smoke test focused on visible readiness plus navigation timing.
  }

  const navigationTiming = await page.evaluate(() => {
    // Chunked responses frequently omit Content-Length. Count the encoded
    // bytes of completed first-party chunks at the same point as load timing.
    const scripts = performance
      .getEntriesByType('resource')
      .filter(({ name }) => {
        const url = new URL(name)
        return (
          url.origin === location.origin &&
          url.pathname.startsWith('/_next/') &&
          url.pathname.endsWith('.js')
        )
      })
    const bytes = scripts.reduce(
      (sum, script) => sum + script.encodedBodySize,
      0,
    )
    const chunks = {
      jsRequestCount: scripts.length,
      jsTransferKb: bytes > 0 ? Number((bytes / 1024).toFixed(1)) : null,
    }
    const [entry] = performance.getEntriesByType('navigation')
    const vitals = window.__PRISM_VITALS__ ?? {
      lcpMs: null,
      cls: 0,
      clsSeen: false,
    }
    if (!entry || !('domContentLoadedEventEnd' in entry)) {
      return {
        domContentLoadedMs: null,
        loadEventEndMs: null,
        ...chunks,
        ...vitals,
      }
    }

    return {
      domContentLoadedMs: entry.domContentLoadedEventEnd,
      loadEventEndMs: entry.loadEventEnd,
      ...chunks,
      ...vitals,
    }
  })

  await context.close()
  await browser.close()

  return {
    profile: profile.name,
    route: route.path,
    headingVisibleMs,
    domContentLoadedMs: navigationTiming?.domContentLoadedMs ?? null,
    loadEventEndMs: navigationTiming?.loadEventEndMs ?? null,
    lcpMs: navigationTiming?.lcpMs ?? null,
    cls: navigationTiming?.clsSeen ? navigationTiming.cls : null,
    jsRequestCount: navigationTiming.jsRequestCount,
    jsTransferKb: navigationTiming.jsTransferKb,
  }
}

function evaluateBudgets(profile, result) {
  const failures = []
  const { budgets } = profile

  if (result.headingVisibleMs > budgets.headingVisibleMs) {
    failures.push(
      `heading visible ${formatMetric(result.headingVisibleMs)} > ${formatMetric(budgets.headingVisibleMs)}`,
    )
  }

  if (
    typeof result.domContentLoadedMs === 'number' &&
    result.domContentLoadedMs > budgets.domContentLoadedMs
  ) {
    failures.push(
      `DOMContentLoaded ${formatMetric(result.domContentLoadedMs)} > ${formatMetric(budgets.domContentLoadedMs)}`,
    )
  }

  if (
    typeof result.loadEventEndMs === 'number' &&
    result.loadEventEndMs > budgets.loadEventEndMs
  ) {
    failures.push(
      `load ${formatMetric(result.loadEventEndMs)} > ${formatMetric(budgets.loadEventEndMs)}`,
    )
  }

  if (
    typeof budgets.lcpMs === 'number' &&
    typeof result.lcpMs === 'number' &&
    result.lcpMs > budgets.lcpMs
  ) {
    failures.push(
      `LCP ${formatMetric(result.lcpMs)} > ${formatMetric(budgets.lcpMs)}`,
    )
  }

  if (
    typeof budgets.cls === 'number' &&
    typeof result.cls === 'number' &&
    result.cls > budgets.cls
  ) {
    failures.push(`CLS ${result.cls.toFixed(3)} > ${budgets.cls}`)
  }

  return failures
}

async function main() {
  const results = []
  const failures = []

  for (const profile of targetProfiles) {
    for (const route of routes) {
      const result = await measureRoute(profile, route)
      results.push(result)

      const budgetFailures = evaluateBudgets(profile, result)
      if (budgetFailures.length > 0) {
        failures.push({
          profile: profile.name,
          route: route.path,
          failures: budgetFailures,
        })
      }
    }
  }

  console.table(
    results.map((result) => ({
      profile: result.profile,
      route: result.route,
      heading: formatMetric(result.headingVisibleMs),
      lcp: formatMetric(result.lcpMs),
      cls: typeof result.cls === 'number' ? result.cls.toFixed(3) : 'n/a',
      domContentLoaded: formatMetric(result.domContentLoadedMs),
      load: formatMetric(result.loadEventEndMs),
      jsRequests: result.jsRequestCount,
      jsTransferKb:
        typeof result.jsTransferKb === 'number'
          ? `${result.jsTransferKb}KB`
          : 'n/a',
    })),
  )

  if (failures.length > 0) {
    console.error('\nPerformance smoke budgets failed:\n')
    for (const failure of failures) {
      console.error(`${failure.profile} ${failure.route}`)
      for (const item of failure.failures) {
        console.error(`  - ${item}`)
      }
    }
    process.exitCode = 1
    return
  }

  console.log('\nPerformance smoke budgets passed.')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
