const { webkit, firefox, devices } = require('@playwright/test')
;(async () => {
  const jobs = [['wk-phone', webkit, { ...devices['iPhone 15 Pro'] }], ['wk-desk', webkit, { viewport: { width: 1280, height: 800 } }], ['ff-desk', firefox, { viewport: { width: 1280, height: 800 } }]]
  for (const [name, engine, options] of jobs) {
    try {
      const browser = await engine.launch()
      const page = await (await browser.newContext({ ...options, deviceScaleFactor: 1 })).newPage()
      page.on('pageerror', (e) => console.log(name, 'ERR', e.message))
      page.on('console', (m) => /webgl|shader/i.test(m.text()) && console.log(name, m.text().slice(0, 200)))
      await page.goto('http://localhost:3399/', { waitUntil: 'load' })
      await page.waitForTimeout(1500)
      const spots = [['#attention', 0.05], ['#attention', 0.32], ['#attention', 0.6], ['#attention', 0.92], ['#work', 0.45], ['#services', 0.1], ['section[aria-labelledby=home-finale-title]', 0.35], ['section[aria-labelledby=home-finale-title]', 1]]
      let i = 0
      for (const [s, p] of spots) {
        await page.evaluate(([s, p]) => { const r = document.querySelector(s).getBoundingClientRect(); scrollTo({ top: scrollY + r.top + Math.max(0, r.height - innerHeight) * p, behavior: 'instant' }) }, [s, p])
        await page.waitForTimeout(3500)
        await page.screenshot({ path: `tmp-shots/${name}-0${i++}.jpg`, type: 'jpeg', quality: 60 })
      }
      console.log(name, await page.evaluate(() => { const a = document.querySelector('#attention'); return a.dataset.film + ' ' + a.dataset.scene + ' x' + (document.documentElement.scrollWidth - innerWidth) }))
      await browser.close()
    } catch (e) { console.log(name, 'FAIL', e.message.slice(0, 300)) }
  }
})()
