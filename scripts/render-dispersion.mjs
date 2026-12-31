// Node 22.18+ · pnpm exec node scripts/render-dispersion.mjs
// Render the exact resting shader at print resolution, then downsample.
// No browser UI, external images, or network requests.
import { createRequire } from 'node:module'
import { chromium } from '@playwright/test'
import { vertex, fragment } from '../components/light/dispersion.ts'

const require = createRequire(import.meta.url)
const sharp = createRequire(require.resolve('next/package.json'))('sharp')
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage()
  for (const tall of [false, true]) {
    for (const night of [false, true]) {
      const width = tall ? 2400 : 4096
      const height = tall ? 4000 : 2560
      const png = await page.evaluate(
        ({ width, height, vertex, fragment, tall, night }) => {
          const el = document.createElement('canvas')
          el.width = width
          el.height = height
          const gl = el.getContext('webgl2', { antialias: false, depth: false })
          const program = gl.createProgram()
          for (const [source, type] of [
            [vertex, gl.VERTEX_SHADER],
            [fragment, gl.FRAGMENT_SHADER],
          ]) {
            const shader = gl.createShader(type)
            gl.shaderSource(shader, source)
            gl.compileShader(shader)
            if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
              throw Error(gl.getShaderInfoLog(shader))
            gl.attachShader(program, shader)
          }
          gl.linkProgram(program)
          if (!gl.getProgramParameter(program, gl.LINK_STATUS))
            throw Error(gl.getProgramInfoLog(program))
          gl.useProgram(program)
          gl.uniform2f(gl.getUniformLocation(program, 'size'), width, height)
          gl.uniform1f(gl.getUniformLocation(program, 'tall'), Number(tall))
          gl.uniform1f(gl.getUniformLocation(program, 'night'), Number(night))
          gl.drawArrays(gl.TRIANGLES, 0, 3)
          return el.toDataURL()
        },
        { width, height, vertex, fragment, tall, night },
      )
      const pixels = sharp(
        Buffer.from(png.split(',')[1], 'base64'),
      ).removeAlpha()
      const base =
        'public/light/crystal-' +
        (night ? 'night' : 'day') +
        (tall ? '-tall' : '-wide')
      const widths = tall ? [1284, 2000] : [1920, 2880, 3840]
      for (const w of widths) {
        await pixels
          .clone()
          .resize(w)
          .avif({ quality: 83, effort: 4, chromaSubsampling: '4:4:4' })
          .toFile(base + '-' + w + '.avif')
      }
      await pixels
        .clone()
        .resize(widths[0])
        .webp({ quality: 94 })
        .toFile(base + '.webp')
    }
  }
} finally {
  await browser.close()
}
