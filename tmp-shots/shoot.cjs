const pw = require('@playwright/test')
const { spawn } = require('child_process')
;(async () => {
  const server = spawn('pnpm', ['start', '-p', '3340'], { stdio: 'ignore', detached: true })
  for (let i = 0; i < 60; i++) { try { if ((await fetch('http://localhost:3340/')).ok) break } catch {} await new Promise((r) => setTimeout(r, 500)) }
  const sets = [
    ['wp', pw.webkit, { viewport: { width: 402, height: 714 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }],
    ['wd', pw.webkit, { viewport: { width: 1440, height: 900 } }],
    ['fd', pw.firefox, { viewport: { width: 1440, height: 900 } }],
  ]
  for (const [name, engine, options] of sets) {
    const browser = await engine.launch()
    const context = await browser.newContext(options)
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    const snap = (n) => page.screenshot({ path: `tmp-shots/${name}-${n}.jpg`, type: 'jpeg', quality: 78 })
    try {
      for (const path of ['website-design', 'content', 'ads', 'aeo']) {
        await page.goto('http://localhost:3340/' + path); await page.waitForTimeout(1800); await snap('h-' + path)
      }
      if (name === 'wp') { await page.getByRole('button', { name: /open menu/i }).click(); await page.waitForTimeout(900); await snap('menu') }
      await page.goto('http://localhost:3340/'); await page.waitForTimeout(1500)
      if (name !== 'wp') { await page.getByRole('button', { name: /services/i }).first().hover(); await page.waitForTimeout(900); await snap('menu'); await page.mouse.move(5, 500); await page.waitForTimeout(500) }
      const at = (sel, f) => page.evaluate(([s, f]) => { const r = document.querySelector(s).getBoundingClientRect(); scrollTo({ top: scrollY + r.top + Math.max(0, r.height - innerHeight) * f, behavior: 'instant' }) }, [sel, f])
      for (const f of [0.3, 0.6, 0.95]) { await at('#attention', f); await page.waitForTimeout(1600); await snap('film-' + f) }
      await at('#numbers', 0); await page.waitForTimeout(1500); await snap('numbers')
      for (const f of [0.1, 0.48, 0.66, 0.95]) { await at('[aria-labelledby=home-finale-title]', f); await page.waitForTimeout(900); await snap('fin-' + f) }
      await page.evaluate(() => scrollTo({ top: 1e6, behavior: 'instant' })); await page.waitForTimeout(900); await snap('foot')
    } catch (e) { errors.push('SHOOT ' + e.message) }
    console.log(name, errors.slice(0, 5).join(' | ') || 'no errors')
    await browser.close()
  }
  process.kill(-server.pid)
})()
