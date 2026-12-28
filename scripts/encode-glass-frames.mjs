// Encode the glass service objects (public/glass/) from lossless renders.
//
// Usage:
//   node scripts/encode-glass-frames.mjs <renders-dir>
//
// <renders-dir> is what scripts/glass-scene/render.sh writes: <id>-<time>/NN.png
// and still-<id>-<time>.png. Sizes and counts must match
// components/light/glass-frames.ts.

import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// sharp ships with Next, so the site does not list it itself.
const require = createRequire(import.meta.url)
const sharp = createRequire(require.resolve('next/package.json'))('sharp')

const OUT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../public/glass',
)
const FRAME = {
  quality: 68,
  effort: 5,
  chromaSubsampling: '4:4:4',
  bitdepth: 10,
}
const STILL = { ...FRAME, quality: 70, effort: 6 }

const from = process.argv[2]
if (!from) throw new Error('Pass the folder of lossless renders')

const jobs = []
for (const id of ['website', 'content', 'ads', 'aeo']) {
  for (const time of ['day', 'night']) {
    const name = `${id}-${time}`
    const still = path.join(from, `still-${name}.png`)
    if (existsSync(still)) {
      for (const width of [400, 800, 1200, 1600]) {
        jobs.push([
          still,
          width,
          path.join(OUT, `${name}-${width}.avif`),
          STILL,
        ])
      }
    } else console.warn(`missing ${still}`)
    await mkdir(path.join(OUT, name), { recursive: true })
    for (let index = 0; index < 17; index += 1) {
      const file = `${String(index).padStart(2, '0')}`
      const frame = path.join(from, name, `${file}.png`)
      if (existsSync(frame))
        jobs.push([frame, 960, path.join(OUT, name, `${file}.avif`), FRAME])
      else console.warn(`missing ${frame}`)
    }
  }
}

async function worker() {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const [source, width, to, avif] = job
    await sharp(source)
      .removeAlpha()
      .resize({ width, kernel: 'lanczos3' })
      .avif(avif)
      .toFile(to)
  }
}
await Promise.all(Array.from({ length: 3 }, worker))
