'use client'

import { useEffect, useRef } from 'react'

import {
  HERO_PORTRAIT,
  LIGHT_VIEWS,
  lightFrameSrc,
  lightFrameWidth,
  type LightTime,
  type LightView,
} from '@/components/light/light-frames'
import { afterPageLoad } from '@/lib/after-page-load'
import { LIGHT_EVENT } from '@/lib/light'

/** Decoded frames kept in memory around the current one. */
const WINDOW = 4
/** Decodes running at once, so a fast sweep never queues stale frames. */
const MAX_DECODES = 4

type NavigatorWithConnection = Navigator & {
  connection?: { saveData?: boolean }
}

/** How far the opening sweep swings either side of the still, 0 to 1. */
const SWEEP = 0.24

/**
 * Coarse to fine, so a sweep is usable long before it is complete. `opening`
 * holds the frames the opening sweep crosses; `rest` is only wanted once the
 * visitor moves the sun, which many never do.
 */
function loadOrder(count: number, first: number) {
  const seen = new Set<number>([first])
  for (const step of [12, 6, 3, 1]) {
    for (let index = 0; index < count; index += step) seen.add(index)
  }
  const reach = Math.ceil(SWEEP * (count - 1))
  const crossed = (index: number) => Math.abs(index - first) <= reach
  const order = [...seen]
  return {
    opening: order.filter(crossed),
    rest: order.filter((index) => !crossed(index)),
  }
}

/**
 * Moves the sun. The still behind this canvas is the finished picture; once
 * the page has loaded and is idle the canvas loads the rest of the sequence and lets the
 * visitor steer it: the pointer on desktop, scrolling on a phone. It opens
 * with one short sweep and never loops, so there is nothing to pause.
 * Reduced motion and Save-Data keep the still.
 */
export function LightScene() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let stop: (() => void) | undefined
    const sync = () => {
      stop?.()
      stop = motion.matches ? undefined : startScene(canvas)
    }
    sync()
    motion.addEventListener('change', sync)
    return () => {
      motion.removeEventListener('change', sync)
      stop?.()
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="light-canvas absolute inset-0 size-full"
    />
  )
}

function startScene(canvas: HTMLCanvasElement) {
  const host = canvas.parentElement
  if (!host) return
  if (
    typeof createImageBitmap !== 'function' ||
    (navigator as NavigatorWithConnection).connection?.saveData
  ) {
    return
  }

  const context = canvas.getContext('2d')
  if (!context) return
  const section = host.closest('section') ?? host
  const control = section.querySelector<HTMLElement>('[data-light-control]')
  const slider = control?.querySelector('input')
  const tallQuery = window.matchMedia(HERO_PORTRAIT)
  const compact = window.matchMedia(
    '(min-width: 560px) and (max-width: 1023px) and (max-height: 500px)',
  )
  let disposed = false
  let generation = 0
  let requests: AbortController | undefined
  let view: LightView = tallQuery.matches ? 'tall' : 'wide'
  let time: LightTime = 'day'
  // Published frame size in use, chosen from the pixels on this screen.
  let frameWidth = 0
  let blobs = new Map<number, Blob>()
  let bitmaps = new Map<number, ImageBitmap>()
  let decoding = new Set<number>()
  let visible = true
  let raf = 0
  let previous = 0
  let ready = false
  let sweepStart = 0
  let moved = false
  let later: number[] = []
  let fetchMore: (() => Promise<unknown>) | undefined

  // Position along the sequence, 0 to 1.
  let position = LIGHT_VIEWS[view].still / (LIGHT_VIEWS[view].count - 1)
  let target = position

  const clearFrames = () => {
    bitmaps.forEach((bitmap) => bitmap.close())
    blobs = new Map()
    bitmaps = new Map()
    decoding = new Set()
  }

  const nearestBlob = (index: number) => {
    const { count } = LIGHT_VIEWS[view]
    for (let offset = 0; offset < count; offset += 1) {
      if (blobs.has(index - offset)) return index - offset
      if (blobs.has(index + offset)) return index + offset
    }
    return -1
  }

  const decode = (index: number) => {
    const blob = blobs.get(index)
    if (!blob || bitmaps.has(index) || decoding.has(index)) return
    if (decoding.size >= MAX_DECODES) return
    decoding.add(index)
    const mine = generation
    createImageBitmap(blob)
      .then((bitmap) => {
        if (disposed || mine !== generation) return bitmap.close()
        decoding.delete(index)
        bitmaps.set(index, bitmap)
        wake()
      })
      .catch(() => {
        // Unreadable here: drop it, so the nearest good frame is used.
        if (mine !== generation) return
        decoding.delete(index)
        blobs.delete(index)
      })
  }

  const nearestBitmap = (exact: number) => {
    let best = -1
    bitmaps.forEach((_, index) => {
      if (best < 0 || Math.abs(index - exact) < Math.abs(best - exact)) {
        best = index
      }
    })
    return best
  }

  /** The frame size this screen needs, following the still's cover fit. */
  const neededWidth = () => {
    const ratio = window.devicePixelRatio || 1
    const aspect = view === 'wide' ? 1.6 : 0.6
    return lightFrameWidth(
      view,
      Math.max(host.clientWidth, host.clientHeight * aspect) * ratio,
    )
  }

  const resize = () => {
    // One canvas pixel per screen pixel, so the browser never enlarges the
    // canvas. Only a screen denser than the largest frame gets fewer.
    const cover = Math.max(
      host.clientWidth,
      host.clientHeight * (view === 'wide' ? 1.6 : 0.6),
    )
    const widths = LIGHT_VIEWS[view].frameWidths
    const ratio = Math.min(
      window.devicePixelRatio || 1,
      Math.max(1, widths[widths.length - 1] / Math.max(1, cover)),
    )
    const width = Math.round(host.clientWidth * ratio)
    const height = Math.round(host.clientHeight * ratio)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    // A bigger window or a denser screen may need the larger frames.
    if (frameWidth && neededWidth() > frameWidth) void load()
    wake()
  }

  const paint = (bitmap: ImageBitmap, alpha: number) => {
    // object-fit: cover, matching the still's object-position.
    const scale = Math.max(
      canvas.width / bitmap.width,
      canvas.height / bitmap.height,
    )
    const width = bitmap.width * scale
    const height = bitmap.height * scale
    const anchorX = view === 'wide' ? 0.72 : 0.5
    const anchorY = view === 'tall' ? 1 : compact.matches ? 0 : 0.42
    context.imageSmoothingQuality = 'high'
    context.globalAlpha = alpha
    context.drawImage(
      bitmap,
      (canvas.width - width) * anchorX,
      (canvas.height - height) * anchorY,
      width,
      height,
    )
  }

  const draw = () => {
    const { count } = LIGHT_VIEWS[view]
    const raw = position * (count - 1)
    // Whole frames survive the floating point division above.
    const exact =
      Math.abs(raw - Math.round(raw)) < 0.001 ? Math.round(raw) : raw
    const low = nearestBlob(Math.floor(exact))
    const high = nearestBlob(Math.min(count - 1, Math.floor(exact) + 1))
    if (low < 0) return false
    decode(low)
    decode(high)
    for (let offset = 1; offset <= 2; offset += 1) {
      decode(Math.round(exact) + offset)
      decode(Math.round(exact) - offset)
    }
    bitmaps.forEach((bitmap, index) => {
      if (Math.abs(index - exact) > WINDOW) {
        bitmap.close()
        bitmaps.delete(index)
      }
    })
    const a = bitmaps.get(low)
    const b = bitmaps.get(high)
    if (!a && !b) {
      // Decoding is behind the sun: hold the closest frame that is ready.
      const near = bitmaps.get(nearestBitmap(exact))
      if (near) paint(near, 1)
      return Boolean(near)
    }
    paint((a ?? b) as ImageBitmap, 1)
    if (a && b && high !== low) {
      paint(b, Math.min(1, Math.max(0, (exact - low) / (high - low))))
    }
    return true
  }

  const tick = (now: number) => {
    raf = 0
    if (disposed || !visible) return
    const elapsed = previous ? Math.min(64, now - previous) : 16
    previous = now

    if (sweepStart) {
      // The opening: the sun crosses once and settles on the still.
      const t = Math.min(1, (now - sweepStart) / 2600)
      const eased = 1 - Math.pow(1 - t, 3)
      const rest = LIGHT_VIEWS[view].still / (LIGHT_VIEWS[view].count - 1)
      target = rest + Math.sin(eased * Math.PI * 2) * SWEEP * (1 - eased * 0.35)
      if (t >= 1) {
        sweepStart = 0
        target = rest
      }
    }

    // Exponential follow. Direct input reaches 95% in 240ms at any refresh rate.
    const tau = moved ? 80 : 150
    position += (target - position) * (1 - Math.exp(-elapsed / tau))
    if (slider) {
      const value = String(Math.round(target * (LIGHT_VIEWS[view].count - 1)))
      if (slider.value !== value) slider.value = value
    }
    const painted = draw()
    if (painted && !ready) {
      ready = true
      canvas.dataset.ready = 'true'
      if (control) control.hidden = false
    }
    if (sweepStart || Math.abs(target - position) > 0.0006) wake()
    else {
      // Settle exactly on the frame, not a hair into the next one.
      if (position !== target) {
        position = target
        draw()
      }
      previous = 0
    }
  }

  function wake() {
    if (!raf && visible && !disposed) raf = requestAnimationFrame(tick)
  }

  const load = async () => {
    requests?.abort()
    requests = new AbortController()
    const { signal } = requests
    generation += 1
    const mine = generation
    clearFrames()
    frameWidth = neededWidth()
    const width = frameWidth
    ready = false
    delete canvas.dataset.ready
    const { count, still } = LIGHT_VIEWS[view]
    if (slider) {
      slider.max = String(count - 1)
      slider.value = String(Math.round(target * (count - 1)))
    }
    const { opening, rest } = loadOrder(count, still)
    const queue = moved ? [...opening, ...rest] : opening
    later = moved ? [] : rest
    let opened = false

    const worker = async () => {
      while (!disposed && mine === generation) {
        if (moved && later.length) queue.push(...later.splice(0))
        const index = queue.shift()
        if (index === undefined) return
        try {
          const response = await fetch(
            lightFrameSrc(time, view, width, index),
            { priority: 'low', signal },
          )
          if (!response.ok) continue
          const blob = await response.blob()
          if (disposed || mine !== generation) return
          blobs.set(index, blob)
          if (!opened && blobs.size >= 14) {
            opened = true
            if (!moved && window.scrollY < 40) sweepStart = performance.now()
          }
          wake()
        } catch {
          // A missing frame only makes the sweep coarser.
        }
      }
    }
    fetchMore = () => Promise.all([worker(), worker(), worker(), worker()])
    await fetchMore()
  }

  /** The visitor moved the sun: bring in the frames the sweep never needed. */
  const onMove = () => {
    if (moved) return
    moved = true
    void fetchMore?.()
  }

  const syncTime = () => {
    const next: LightTime = document.documentElement.classList.contains('dark')
      ? 'night'
      : 'day'
    if (next === time && blobs.size) return
    time = next
    sweepStart = 0
    void load()
  }
  const syncView = () => {
    const next: LightView = tallQuery.matches ? 'tall' : 'wide'
    if (next === view) return
    view = next
    // The two sequences differ in length, so start again from a whole frame.
    sweepStart = 0
    target = LIGHT_VIEWS[view].still / (LIGHT_VIEWS[view].count - 1)
    // The tall scene follows the page, which may already be scrolled.
    onScroll()
    position = target
    frameWidth = 0
    resize()
    void load()
  }

  // The sun always comes to rest on one traced frame. Stopping between two
  // would leave their blend on screen, which doubles every edge.
  const restOn = (value: number) => {
    const last = LIGHT_VIEWS[view].count - 1
    return Math.round(Math.min(1, Math.max(0, value)) * last) / last
  }

  const onInput = () => {
    if (!slider) return
    onMove()
    sweepStart = 0
    target = slider.valueAsNumber / (LIGHT_VIEWS[view].count - 1)
    wake()
  }
  const onPointer = (event: PointerEvent) => {
    if (
      document.activeElement === slider ||
      control?.contains(event.target as Node)
    )
      return
    // Some browsers leave the type blank for a mouse.
    if (event.pointerType === 'touch') return
    onMove()
    sweepStart = 0
    target = restOn(event.clientX / window.innerWidth)
    wake()
  }
  const onScroll = () => {
    if (view !== 'tall' || !visible || document.activeElement === slider) return
    // A jump straight to the case studies needn't load the rest of the sun.
    if (window.scrollY >= section.offsetHeight) return
    onMove()
    sweepStart = 0
    const { count, still } = LIGHT_VIEWS[view]
    const progress = Math.min(
      1,
      window.scrollY / Math.max(1, host.clientHeight),
    )
    const rest = still / (count - 1)
    target = restOn(rest + progress * (1 - rest))
    wake()
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) {
      if (window.scrollY > 0) onScroll()
      wake()
    }
  })
  observer.observe(section)
  const sizes = new ResizeObserver(resize)
  sizes.observe(host)
  // Moving the window to a denser screen changes no CSS size.
  let densityQuery: MediaQueryList | undefined
  const watchDensity = () => {
    densityQuery?.removeEventListener('change', onDensity)
    densityQuery = window.matchMedia(
      `(resolution: ${window.devicePixelRatio || 1}dppx)`,
    )
    densityQuery.addEventListener('change', onDensity)
  }
  function onDensity() {
    watchDensity()
    resize()
  }
  watchDensity()

  slider?.addEventListener('input', onInput)
  section.addEventListener('pointermove', onPointer as EventListener, {
    passive: true,
  })
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener(LIGHT_EVENT, syncTime)
  tallQuery.addEventListener('change', syncView)

  resize()
  const cancelStart = afterPageLoad(syncTime)

  return () => {
    disposed = true
    requests?.abort()
    slider?.removeEventListener('input', onInput)
    if (control) control.hidden = true
    delete canvas.dataset.ready
    if (raf) cancelAnimationFrame(raf)
    cancelStart()
    observer.disconnect()
    sizes.disconnect()
    densityQuery?.removeEventListener('change', onDensity)
    section.removeEventListener('pointermove', onPointer as EventListener)
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener(LIGHT_EVENT, syncTime)
    tallQuery.removeEventListener('change', syncView)
    clearFrames()
  }
}
