import { GLASS, glassFrameSrc } from '@/components/light/glass-frames'
import type { LightTime } from '@/components/light/light-frames'
import type { PrismServiceId } from '@/lib/services'

// A decoded view is about 3 MB. Keep a few views in each direction and
// retain the much smaller AVIFs for reversals while the card is on screen.
const KEEP = 7
const AHEAD = 3

export function glassCache(
  id: PrismServiceId,
  time: LightTime,
  wake: () => void,
) {
  const controller = new AbortController()
  const { signal } = controller
  const files = new Map<number, Blob>()
  const frames = new Map<number, ImageBitmap>()
  const failed = new Set<number>()
  const pending = new Set<number>()
  let cursor: number = GLASS.still

  async function load(index: number) {
    pending.add(index)
    try {
      let file = files.get(index)
      if (!file) {
        const response = await fetch(glassFrameSrc(id, time, index), { signal })
        if (!response.ok) throw new Error('Glass frame unavailable')
        file = await response.blob()
        if (signal.aborted) return
        files.set(index, file)
      }
      const frame = await createImageBitmap(file)
      if (signal.aborted) return frame.close()
      frames.set(index, frame)
      if (frames.size > KEEP) {
        // Keep the freshly decoded view even across a gap of failed frames.
        let farthest = frames.keys().next().value!
        for (const key of frames.keys()) {
          if (
            key !== index &&
            Math.abs(key - cursor) > Math.abs(farthest - cursor)
          )
            farthest = key
        }
        frames.get(farthest)?.close()
        frames.delete(farthest)
      }
    } catch {
      // Skip a bad view for this visit instead of retrying on every paint.
      failed.add(index)
    } finally {
      pending.delete(index)
      if (!signal.aborted) wake()
    }
  }

  return {
    // Request only the next few steps towards the latest goal. Late responses
    // from a previous direction can never steer the turn backwards.
    next(from: number, to: number) {
      cursor = from
      const step = Math.sign(to - from)
      let next = from
      let count = 0
      for (let i = from; i !== to && count < AHEAD; ) {
        i += step
        if (failed.has(i)) continue
        if (next === from) next = i
        if (i === GLASS.still) continue
        count++
        if (!frames.has(i) && !pending.has(i) && pending.size < AHEAD) {
          void load(i)
        }
      }
      return { index: next, frame: frames.get(next) }
    },
    release() {
      controller.abort()
      frames.forEach((frame) => frame.close())
    },
  }
}
