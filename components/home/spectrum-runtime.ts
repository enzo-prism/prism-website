import type { LightState } from './spectrum-engine'

// A transferred canvas cannot be reclaimed. Own it here so that a worker
// failure or a React remount can use a fresh canvas without a blank frame.
export function attachLight(
  host: HTMLElement,
  state: LightState,
  ready: (active: boolean) => void,
) {
  let worker: Worker | undefined
  let fallback: ((input: LightState) => void) | undefined
  let disposed = false
  function createCanvas() {
    const canvas = document.createElement('canvas')
    canvas.width = state.width
    canvas.height = Math.round(state.width * 0.625)
    host.replaceChildren(canvas)
    return canvas
  }

  async function onMain() {
    worker?.terminate()
    worker = undefined
    ready(false)
    const engine = await import('./spectrum-engine').catch(() => null)
    if (!engine) return
    if (disposed) return
    const ctx = createCanvas().getContext('2d', { alpha: false })
    if (ctx) fallback = engine.startLight(ctx, state, () => ready(true))
  }

  if (
    typeof Worker !== 'undefined' &&
    typeof HTMLCanvasElement.prototype.transferControlToOffscreen === 'function'
  ) {
    try {
      worker = new Worker(new URL('./spectrum.worker.ts', import.meta.url))
      const offscreen = createCanvas().transferControlToOffscreen()
      worker.onmessage = ({ data }) => {
        if (disposed || !worker) return
        if (data === 'ready') ready(true)
        else void onMain()
      }
      worker.onerror = () => {
        if (!disposed && worker) void onMain()
      }
      worker.postMessage({ canvas: offscreen, state }, [offscreen])
    } catch {
      void onMain()
    }
  } else void onMain()
  return {
    update() {
      worker?.postMessage({ state })
      fallback?.(state)
    },
    stop() {
      disposed = true
      worker?.terminate()
      fallback?.({ ...state, active: false })
      host.replaceChildren()
    },
  }
}
