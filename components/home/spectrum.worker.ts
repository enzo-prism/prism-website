import { startLight, type LightState } from './spectrum-engine'

let update: ReturnType<typeof startLight> | undefined
self.onmessage = ({
  data,
}: MessageEvent<{ state: LightState; canvas?: OffscreenCanvas }>) => {
  if (data.canvas) {
    const ctx = data.canvas.getContext('2d', { alpha: false })
    if (!ctx || typeof requestAnimationFrame !== 'function') {
      self.postMessage('unsupported')
      return
    }
    update = startLight(ctx, data.state, () => self.postMessage('ready'))
  } else update?.(data.state)
}
