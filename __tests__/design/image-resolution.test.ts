/** @jest-environment node */
import { existsSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'

import {
  LIGHT_VIEWS,
  lightFrameSrc,
  lightFrameWidth,
  lightStillFallbackSrc,
  lightStillSrc,
  type LightView,
} from '@/components/light/light-frames'

const PUBLIC = path.join(process.cwd(), 'public')
const sharp = createRequire(require.resolve('next/package.json'))('sharp')
const widthOf = async (src: string): Promise<number> =>
  (await sharp(path.join(PUBLIC, src)).metadata()).width

const sets = (['day', 'night'] as const).flatMap((time) =>
  (Object.keys(LIGHT_VIEWS) as LightView[]).map((view) => [time, view] as const),
)

describe('image resolution', () => {
  it.each(sets)('publishes every %s %s light frame at its stated width', async (time, view) => {
    const { count, still, frameWidths, stillWidths } = LIGHT_VIEWS[view]
    for (const width of frameWidths) {
      for (let index = 0; index < count; index += 1) {
        expect(existsSync(path.join(PUBLIC, lightFrameSrc(time, view, width, index)))).toBe(true)
      }
      expect(await widthOf(lightFrameSrc(time, view, width, still))).toBe(width)
    }
    for (const width of stillWidths) {
      expect(await widthOf(lightStillSrc(time, view, width))).toBe(width)
    }
    expect(existsSync(path.join(PUBLIC, lightStillFallbackSrc(time, view)))).toBe(true)
  })

  it('serves retina screens frames that are not enlarged', () => {
    expect(lightFrameWidth('wide', 1440)).toBe(1920)
    expect(lightFrameWidth('wide', 1440 * 2)).toBe(2880)
    expect(lightFrameWidth('tall', 390 * 3)).toBe(1284)
  })

  it('keeps every desktop case study capture at retina width', async () => {
    const dir = path.join(PUBLIC, 'case-studies')
    const small: string[] = []
    for (const file of readdirSync(dir).filter((name) => name.endsWith('-home-desktop.jpg'))) {
      if ((await widthOf(`case-studies/${file}`)) < 2880) small.push(file)
    }
    expect(small).toEqual([])
  })
})
