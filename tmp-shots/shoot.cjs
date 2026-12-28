const pw = require('@playwright/test')
const { spawn } = require('child_process')
;(async () => {
  const server = spawn('pnpm', ['start', '-p', '3340'], { stdio: 'ignore', detached: true })
  for (let i = 0; i < 60; i++) { try { if ((await fetch('http://localhost:3340/')).ok) break } catch {} await new Promise((r) => setTimeout(r, 500)) }
  for (const n of ['firefox', 'webkit']) {
    const b = await pw[n].launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
    try {
      const st = () => p.getByRole('button', { name: /^services/i }).first().getAttribute('data-state')
      for (const wait of [300, 1500, 4000]) {
        await p.goto('http://localhost:3340/'); await p.waitForTimeout(wait)
        await p.mouse.move(700, 500); await p.mouse.move(700, 300, { steps: 4 })
        const r = await p.getByRole('button', { name: /^services/i }).first().boundingBox()
        await p.mouse.move(r.x + 20, r.y + 15, { steps: 6 }); await p.waitForTimeout(800); const h = await st()
        await p.screenshot({ path: `tmp-shots/x-${n}-${wait}.jpg`, type: 'jpeg', quality: 78 })
        await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(500); const c = await st()
        console.log(n, wait, 'hover', h, 'click', c, await p.evaluate(() => matchMedia('(hover: hover)').matches + ' ' + matchMedia('(pointer: fine)').matches))
      }
      await p.goto('http://localhost:3340/website-design'); await p.waitForTimeout(1500); await p.screenshot({ path: `tmp-shots/x-${n}-wd.jpg`, type: 'jpeg', quality: 78 })
    } catch (e) { console.log(n, 'ERR', e.message.slice(0, 200)) }
    await b.close()
  }
  process.kill(-server.pid)
})()
