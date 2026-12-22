'use client'

import { useEffect, useRef } from 'react'

import {
  LIGHT_VIEWS,
  lightFrameSrc,
  type LightTime,
  type LightView,
} from '@/components/light/light-frames'
import { LIGHT_EVENT } from '@/lib/light'

/** Decoded frames kept in memory around the current one. */
const WINDOW = 5
const TALL_QUERY = '(max-width: 767px)'

type NavigatorWithConnection = Navigator & {
  connection?: { saveData?: boolean }
}

/** Coarse to fine, so the whole sweep is usable long before it is complete. */
function loadOrder(count: number, first: number) {
  const seen = new Set<number>([first])
  for (const step of [12, 6, 3, 1]) {
    for (let index = 0; index < count; index += step) seen.add(index)
  }
  return [...seen]
}

/**
 * Moves the sun. The still behind this canvas is the finished picture; once
 * the page is idle the canvas loads the rest of the sequence and lets the
 * visitor steer it: the pointer on desktop, scrolling on a phone. It opens
 * with one short sweep and never loops, so there is nothing to pause.
 * Reduced motion and Save-Data keep the still.
 */
export function LightScene() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement
    const context = canvas?.getContext('2d')
    if (!canvas || !host || !context) return
    if (
      typeof createImageBitmap !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      (navigator as NavigatorWithConnection).connection?.saveData
    ) {
      return
    }

    const tallQuery = window.matchMedia(TALL_QUERY)
    let disposed = false
    let generation = 0
    let view: LightView = tallQuery.matches ? 'tall' : 'wide'
    let time: LightTime = 'day'
    let blobs = new Map<number, Blob>()
    let bitmaps = new Map<number, ImageBitmap>()
    let decoding = new Set<number>()
    let visible = true
    let raf = 0
    let previous = 0
    let ready = false
    let sweepStart = 0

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
      decoding.add(index)
      const mine = generation
      createImageBitmap(blob)
        .then((bitmap) => {
          decoding.delete(index)
          if (disposed || mine !== generation) return bitmap.close()
          bitmaps.set(index, bitmap)
          wake()
        })
        .catch(() => decoding.delete(index))
    }

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.75)
      const width = Math.round(host.clientWidth * ratio)
      const height = Math.round(host.clientHeight * ratio)
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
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
      const anchorY = view === 'wide' ? 0.42 : 1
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
      const exact = position * (count - 1)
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
      if (!a && !b) return false
      paint((a ?? b) as ImageBitmap, 1)
      if (a && b && high !== low) {
        paint(b, Math.min(1, Math.max(0, (exact - low) / (high - low))))
      }
      return true
    }

    const tick = (now: number) => {
      raf = 0
      if (disposed || !visible) return
      const elapsed = Math.min(64, now - (previous || now))
      previous = now

      if (sweepStart) {
        // The opening: the sun crosses once and settles on the still.
        const t = Math.min(1, (now - sweepStart) / 2600)
        const eased = 1 - Math.pow(1 - t, 3)
        const rest = LIGHT_VIEWS[view].still / (LIGHT_VIEWS[view].count - 1)
        target = rest + Math.sin(eased * Math.PI * 2) * 0.24 * (1 - eased * 0.35)
        if (t >= 1) {
          sweepStart = 0
          target = rest
        }
      }

      // Critically damped follow: smooth, no overshoot.
      position += (target - position) * (1 - Math.exp(-elapsed / 150))
      const painted = draw()
      if (painted && !ready) {
        ready = true
        canvas.dataset.ready = 'true'
      }
      if (sweepStart || Math.abs(target - position) > 0.0006) wake()
      else previous = 0
    }

    function wake() {
      if (!raf && visible && !disposed) raf = requestAnimationFrame(tick)
    }

    const load = async () => {
      generation += 1
      const mine = generation
      clearFrames()
      ready = false
      delete canvas.dataset.ready
      const { count, still } = LIGHT_VIEWS[view]
      const queue = loadOrder(count, still)
      let opened = false

      const worker = async () => {
        while (queue.length && !disposed && mine === generation) {
          const index = queue.shift() as number
          try {
            const response = await fetch(lightFrameSrc(time, view, index))
            if (!response.ok) continue
            const blob = await response.blob()
            if (disposed || mine !== generation) return
            blobs.set(index, blob)
            if (!opened && blobs.size >= 16) {
              opened = true
              if (window.scrollY < 40) sweepStart = performance.now()
            }
            wake()
          } catch {
            // A missing frame only makes the sweep coarser.
          }
        }
      }
      await Promise.all([worker(), worker(), worker(), worker()])
    }

    const syncTime = () => {
      const next: LightTime = document.documentElement.classList.contains('dark')
        ? 'night'
        : 'day'
      if (next === time && blobs.size) return
      time = next
      void load()
    }
    const syncView = () => {
      const next: LightView = tallQuery.matches ? 'tall' : 'wide'
      if (next === view) return
      view = next
      resize()
      void load()
    }

    const onPointer = (event: PointerEvent) => {
      // Some browsers leave the type blank for a mouse.
      if (event.pointerType === 'touch') return
      sweepStart = 0
      target = Math.min(1, Math.max(0, event.clientX / window.innerWidth))
      wake()
    }
    const onScroll = () => {
      if (view !== 'tall') return
      sweepStart = 0
      const { count, still } = LIGHT_VIEWS[view]
      const progress = Math.min(1, window.scrollY / Math.max(1, host.clientHeight))
      const rest = still / (count - 1)
      target = rest + progress * (1 - rest)
      wake()
    }

    const section = host.closest('section') ?? host
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) wake()
    })
    observer.observe(host)
    const sizes = new ResizeObserver(resize)
    sizes.observe(host)

    section.addEventListener('pointermove', onPointer as EventListener, {
      passive: true,
    })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener(LIGHT_EVENT, syncTime)
    tallQuery.addEventListener('change', syncView)

    resize()
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(syncTime, { timeout: 2500 })
      : window.setTimeout(syncTime, 600)

    return () => {
      disposed = true
      if (raf) cancelAnimationFrame(raf)
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle as number)
      else window.clearTimeout(idle as number)
      observer.disconnect()
      sizes.disconnect()
      section.removeEventListener('pointermove', onPointer as EventListener)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener(LIGHT_EVENT, syncTime)
      tallQuery.removeEventListener('change', syncView)
      clearFrames()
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
