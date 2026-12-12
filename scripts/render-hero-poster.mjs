// Run with node scripts/render-hero-poster.mjs after changing the optics.
import { chromium } from '@playwright/test'
import { readFile, writeFile } from 'node:fs/promises'
import ts from 'typescript'

const source = await readFile('components/home/spectrum.ts', 'utf8')
const { outputText } = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2020,
  },
})
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  const url = await page.evaluate(async (code) => {
    const { paintSpectrum } = await import(
      URL.createObjectURL(new Blob([code], { type: 'text/javascript' }))
    )
    const canvas = document.createElement('canvas')
    canvas.width = 1600
    canvas.height = 1000
    paintSpectrum(canvas.getContext('2d'))
    return canvas.toDataURL('image/webp', 0.92)
  }, outputText)
  await writeFile(
    'public/illustrations/prism-spectrum.webp',
    Buffer.from(url.split(',')[1], 'base64'),
  )
} finally {
  await browser.close()
}
