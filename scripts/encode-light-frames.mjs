// Encode the homepage prism scene (public/light/) from lossless renders.
//
// Usage:
//   node scripts/encode-light-frames.mjs <masters-dir>
//
// <masters-dir> holds day-wide/, night-wide/, day-tall/ and night-tall/ with
// NN.png frames, plus still-<time>-<view>.png. Every published size is made
// directly from those files: encoding an already compressed frame again is
// what made the scene look blocky before 2026-12-22. Sizes and counts must
// match components/light/light-frames.ts.

import { mkdir, readdir } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// sharp ships with Next, so the site does not list it itself.
const require = createRequire(import.meta.url)
const sharp = createRequire(require.resolve('next/package.json'))('sharp')

const OUT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../public/light',
)
const VIEWS = {
  wide: { count: 48, frames: [1920, 2880], stills: [1920, 2880, 3840] },
  tall: { count: 40, frames: [1284], stills: [1284, 2000] },
}
// 10-bit and full colour resolution: the light is one long smooth gradient,
// which 8-bit 4:2:0 breaks into bands and colour blocks.
const FRAME = { quality: 72, effort: 4, chromaSubsampling: '4:4:4', bitdepth: 10 }
const STILL = { ...FRAME, quality: 80, effort: 6 }

const masters = process.argv[2]
if (!masters) throw new Error('Pass the folder of lossless renders')

const jobs = []
for (const time of ['day', 'night']) {
  for (const [view, { count, frames, stills }] of Object.entries(VIEWS)) {
    const name = `${time}-${view}`
    const files = (await readdir(path.join(masters, name)))
      .filter((file) => /^\d+\.png$/.test(file))
      .sort()
    if (files.length !== count) {
      throw new Error(`${name}: expected ${count} frames, found ${files.length}`)
    }
    for (const width of frames) {
      await mkdir(path.join(OUT, `${name}-${width}`), { recursive: true })
      files.forEach((file, index) =>
        jobs.push([
          path.join(masters, name, file),
          width,
          path.join(OUT, `${name}-${width}`, `${String(index).padStart(2, '0')}.avif`),
          FRAME,
        ]),
      )
    }
    const still = path.join(masters, `still-${name}.png`)
    for (const width of stills) {
      jobs.push([still, width, path.join(OUT, `${name}-${width}.avif`), STILL])
    }
    jobs.push([still, stills[0], path.join(OUT, `${name}-${stills[0]}.webp`), null])
  }
}

async function worker() {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const [from, width, to, avif] = job
    const { width: native } = await sharp(from).metadata()
    if (native < width) throw new Error(`${from} is ${native}px, needs ${width}px`)
    // Blender writes an opaque alpha channel; left in, AVIF decodes it too.
    const image = sharp(from).removeAlpha().resize({ width, kernel: 'lanczos3' })
    await (avif ? image.avif(avif) : image.webp({ quality: 90 })).toFile(to)
  }
}
await Promise.all(Array.from({ length: 4 }, worker))
