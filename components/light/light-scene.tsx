'use client'

import { useEffect, useRef } from 'react'
import { HERO_PORTRAIT } from './light-frames'
import { afterPageLoad } from '@/lib/after-page-load'
import { LIGHT_EVENT } from '@/lib/light'

export function LightScene() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    if (
      !canvas ||
      (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData
    )
      return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let cleanup: (() => void) | undefined
    let version = 0
    const reset = () => {
      version++
      cleanup?.()
      cleanup = undefined
    }
    const sync = () => {
      reset()
      if (reduced.matches) return
      const current = version
      cleanup = afterPageLoad(async () => {
        const source = await import('./dispersion').catch(() => null)
        if (current === version && source) cleanup = startScene(canvas, source)
      })
    }
    sync()
    reduced.addEventListener('change', sync)
    canvas.addEventListener('webglcontextrestored', sync)
    return () => {
      reset()
      reduced.removeEventListener('change', sync)
      canvas.removeEventListener('webglcontextrestored', sync)
    }
  }, [])
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="light-canvas absolute inset-0 size-full"
    />
  )
}

const clamp = (x: number) => Math.min(1, Math.max(-1, x))

function startScene(
  canvas: HTMLCanvasElement,
  source: typeof import('./dispersion'),
) {
  const host = canvas.closest('section')
  const label = host?.querySelector<HTMLElement>('[data-light-control]')
  const dial = label?.querySelector('input')
  const fold = label?.querySelector<HTMLButtonElement>('[data-fold-glass]')
  const caption = fold?.querySelector<HTMLElement>('[data-fold-label]')
  if (!host || !dial || !label || !fold || !caption) return
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    depth: false,
    preserveDrawingBuffer: true,
  })
  if (!gl) return
  const program = gl.createProgram()
  if (!program) return
  for (const type of [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER]) {
    const shader = gl.createShader(type)
    if (!shader) {
      gl.deleteProgram(program)
      return
    }
    gl.shaderSource(
      shader,
      type === gl.VERTEX_SHADER ? source.vertex : source.fragment,
    )
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)

  const portrait = window.matchMedia(HERO_PORTRAIT)
  let x = 0,
    y = 0,
    targetX = 0,
    targetY = 0
  let folded = false
  let aperture = 0
  let scrollDepth = 0
  let burst = 0
  let opening = !window.scrollY
  let start = 0,
    last = 0,
    frame = 0
  let active = false,
    linked = false
  let pixelBudget = 1300000
  const parallel = gl.getExtension('KHR_parallel_shader_compile')
  const locations = new Map<string, WebGLUniformLocation | null>()

  function wake() {
    if (active && !frame && !document.hidden)
      frame = requestAnimationFrame(draw)
  }

  const draw = (now: number) => {
    frame = 0
    if (!active || gl.isContextLost()) return
    if (!linked) {
      if (
        parallel &&
        !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)
      )
        return wake()
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
      gl.useProgram(program)
      for (const name of ['size', 'night', 'tall', 'aim', 'split', 'pulse'])
        locations.set(name, gl.getUniformLocation(program, name))
      linked = true
    }
    // Wind the glass closed once, then let the plates fan out. The
    // playhead advances from elapsed time, even on slower devices.
    let split = folded ? -0.6 : Math.sin(scrollDepth * Math.PI) * 0.39
    let pulse = 0
    if (opening) {
      start ||= now
      const t = Math.min(1, (now - start) / 2400)
      const arc = Math.sin(Math.PI * t) ** 2
      targetX = -0.94 * arc * Math.sin(2 * Math.PI * t)
      targetY = 0.84 * arc * Math.cos(2 * Math.PI * t)
      split = arc * (t < 0.48 ? -0.65 : 0.46)
      pulse = t
      if (t === 1) opening = false
    }
    if (burst) {
      pulse = Math.min(1, Math.max(0, (now - burst) / 930))
      if (pulse === 1) burst = 0
    }
    const dt = last ? now - last : 16
    if (last && dt > 39) pixelBudget = Math.max(475000, pixelBudget * 0.84)
    const follow = 1 - Math.exp(-Math.min(64, dt) / 85)
    x += (targetX - x) * follow
    y += (targetY - y) * follow
    aperture += (split - aperture) * (1 - Math.exp(-Math.min(64, dt) / 124))
    const moving =
      opening ||
      burst > 0 ||
      Math.hypot(targetX - x, targetY - y, split - aperture) > 0.001
    if (!moving) {
      aperture = split
      x = targetX
      y = targetY
    }
    last = moving ? now : 0

    // Match the server picture's intrinsic ratio and let object-fit do the
    // exact same crop. Spend more pixels on the final, held exposure.
    const tall = portrait.matches
    const aspect = tall ? 0.6 : 1.6
    const pixels = Math.max(canvas.clientWidth, canvas.clientHeight * aspect)
    const limit = Math.sqrt((moving ? pixelBudget : 4400000) * aspect)
    const width = Math.round(
      Math.min(
        pixels * Math.max(moving ? 1 : 1.8, window.devicePixelRatio),
        limit,
      ),
    )
    const height = Math.round(width / aspect)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
      gl.viewport(0, 0, width, height)
    }
    gl.uniform2f(locations.get('size')!, width, height)
    gl.uniform2f(locations.get('aim')!, x, y)
    gl.uniform1f(locations.get('split')!, aperture)
    gl.uniform1f(locations.get('pulse')!, pulse)
    gl.uniform1f(locations.get('tall')!, Number(tall))
    gl.uniform1f(
      locations.get('night')!,
      Number(document.documentElement.classList.contains('dark')),
    )
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (gl.isContextLost()) return
    if (!canvas.dataset.ready) {
      canvas.dataset.ready = 'true'
      label.hidden = false
    }
    dial.value = String(Math.round((targetX + 1) * 50))
    if (moving) wake()
  }

  const aim = (horizontal: number, vertical: number) => {
    opening = false
    targetX = clamp(horizontal)
    targetY = clamp(vertical)
    wake()
  }
  const toggleGlass = () => {
    folded = !folded
    fold.dataset.folded = String(folded)
    caption.textContent = folded ? 'Unfold glass' : 'Fold glass'
    burst = performance.now()
    aim(folded ? -0.48 : 0, folded ? -0.54 : 0)
  }
  const onInput = () => aim(dial.valueAsNumber / 50 - 1, 0)
  // Keyboard focus can scroll the button into view after the click.
  // Let the explicit control keep its aim through that browser scroll.
  const steering = () =>
    document.activeElement === dial || fold.matches(':focus-visible')
  const onPointer = (event: PointerEvent) => {
    if (
      label.contains(event.target as Node) ||
      steering() ||
      (event.target as Element).closest('dialog')
    )
      return
    if (
      event.pointerType === 'touch' &&
      (event.target as Element).closest('a, button')
    )
      return
    const rect = canvas.getBoundingClientRect()
    aim(
      (2 * event.clientX) / window.innerWidth - 1,
      (2 * (event.clientY - rect.top)) / rect.height - 1,
    )
  }
  const scroll = () => {
    if (!active || label.contains(document.activeElement)) return
    const t = Math.min(1, window.scrollY / host.offsetHeight)
    scrollDepth = t
    aim(Math.sin(t * Math.PI) * 0.94, -t)
  }
  const hide = () => {
    label.hidden = true
    caption.textContent = 'Fold glass'
    delete fold.dataset.folded
    delete canvas.dataset.ready
  }
  const lost = (event: Event) => {
    event.preventDefault()
    hide()
  }
  const observer = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting
    last = 0
    if (active) {
      if (window.scrollY) scroll()
      wake()
    }
  })
  observer.observe(host)
  const sizes = new ResizeObserver(wake)
  sizes.observe(canvas)
  canvas.addEventListener('webglcontextlost', lost)
  fold.addEventListener('click', toggleGlass)
  dial.addEventListener('input', onInput)
  host.addEventListener('pointermove', onPointer, { passive: true })
  window.addEventListener('scroll', scroll, { passive: true })
  window.addEventListener(LIGHT_EVENT, wake)
  document.addEventListener('visibilitychange', wake)
  portrait.addEventListener('change', wake)

  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    sizes.disconnect()
    canvas.removeEventListener('webglcontextlost', lost)
    fold.removeEventListener('click', toggleGlass)
    dial.removeEventListener('input', onInput)
    host.removeEventListener('pointermove', onPointer)
    window.removeEventListener('scroll', scroll)
    window.removeEventListener(LIGHT_EVENT, wake)
    document.removeEventListener('visibilitychange', wake)
    portrait.removeEventListener('change', wake)
    gl.useProgram(null)
    gl.deleteProgram(program)
    hide()
  }
}
