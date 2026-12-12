import { paintSpectrum, wavelengths } from './spectrum'

export type LightState = {
  width: number
  active: boolean
  x: number
  y: number
  service?: keyof typeof wavelengths
}

// Both the worker and the compatibility path run this exact clock and painter.
// The page only sends input changes. No frame messages cross the boundary.
export function startLight(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  initial: LightState,
  ready: () => void,
) {
  let target = initial
  let frame = 0
  let previous = 0
  let elapsed = 0
  let pan = 0
  let tilt = 0
  let focus = 0
  let amount = 0
  let painted = false
  function draw() {
    if (ctx.canvas.width !== target.width) {
      ctx.canvas.width = target.width
      ctx.canvas.height = Math.round(target.width * 0.625)
    }
    paintSpectrum(ctx, elapsed / 1000, pan, tilt, focus, amount)
    if (!painted) {
      painted = true
      ready()
    }
  }
  function tick(now: number) {
    const delta = previous ? now - previous : 0
    if (!previous || delta >= 31) {
      previous = now
      const step = Math.min(delta, 80)
      elapsed += step
      const ease = 1 - Math.exp(-step / 140)
      pan += (target.x - pan) * ease
      tilt += (target.y - tilt) * ease
      if (target.service) {
        const band = wavelengths[target.service]
        focus =
          amount < 0.01 || Math.abs(band - focus) < 0.00001
            ? band
            : focus + (band - focus) * ease
      }
      amount += ((target.service ? 1 : 0) - amount) * ease
      if (Math.abs(amount - Math.round(amount)) < 0.00001)
        amount = Math.round(amount)
      draw()
    }
    frame = requestAnimationFrame(tick)
  }

  function update(next: LightState) {
    target = next
    if (!next.active) {
      if (frame) cancelAnimationFrame(frame)
      previous = frame = 0
      if (painted && ctx.canvas.width !== next.width) draw()
    } else if (!frame) {
      frame = requestAnimationFrame(tick)
    }
  }
  update(initial)
  return update
}
