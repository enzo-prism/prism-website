'use client'

import { useEffect, useRef } from 'react'

import { glassCache } from '@/components/light/glass-cache'
import { GLASS } from '@/components/light/glass-frames'
import type { LightTime } from '@/components/light/light-frames'
import { afterPageLoad } from '@/lib/after-page-load'
import { LIGHT_EVENT } from '@/lib/light'
import type { PrismServiceId } from '@/lib/services'

type Connection = EventTarget & { saveData?: boolean }
const clamp = (value: number) => Math.max(0, Math.min(1, value))
const middle = GLASS.still

/**
 * The camera eases continuously. The glass and the light on the floor move
 * together through real, whole exposures. At centre the HTML still is frame 8.
 */
export function GlassTurn({
  id,
  light,
  position,
}: {
  id: PrismServiceId
  light: 'page' | 'room'
  position: string
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const scene = canvas?.parentElement
    const host = canvas?.closest<HTMLElement>('[data-glass-host]')
    if (
      !canvas ||
      !scene ||
      !host ||
      typeof createImageBitmap !== 'function' ||
      typeof IntersectionObserver !== 'function'
    )
      return
    const context = canvas.getContext('2d')
    if (!context) return

    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const mouse = matchMedia('(hover: hover) and (pointer: fine)')
    const connection = (navigator as Navigator & { connection?: Connection })
      .connection
    const time = (): LightTime =>
      light === 'room' || document.documentElement.classList.contains('dark')
        ? 'night'
        : 'day'

    let cache: ReturnType<typeof glassCache> | undefined
    let visible = false
    let raf = 0
    let previous = 0
    let shown: number = middle
    let target: number = middle
    let progress = 0
    let pointer: { x: number; y: number } | null = null
    let focused = false
    let scrollReady = false
    let measure = false
    let cancelStart: (() => void) | undefined
    let zoom = 0
    let panX = 0
    let panY = 0
    let x = 0
    let y = 0

    const enabled = () =>
      visible && !document.hidden && !reduced.matches && !connection?.saveData
    function wake() {
      if (!raf && enabled()) raf = requestAnimationFrame(tick)
    }

    const reset = () => {
      cancelStart?.()
      cancelStart = undefined
      scrollReady = false
      pointer = null
      focused = false
      measure = false
      if (raf) cancelAnimationFrame(raf)
      raf = previous = progress = zoom = panX = panY = 0
      shown = target = middle
      cache?.release()
      cache = undefined
      delete canvas.dataset.on
      scene.style.removeProperty('transform')
    }

    // Coalesce high-rate pointer and scroll events into one layout read.
    const aim = () => {
      measure = false
      if (pointer) {
        const rect = host.getBoundingClientRect()
        const across = clamp((pointer.x - rect.left) / rect.width)
        // A centre hover shows the bevel. More travel towards the right
        // brings the face into view, where the perspective changes faster.
        target = Math.round(across * (0.25 + 0.75 * across) * (GLASS.count - 1))
        x = (across - 0.5) * 2
        y = (clamp((pointer.y - rect.top) / rect.height) - 0.5) * 2
      } else if (focused) {
        target = middle - 3
        x = y = 0
      } else if (!mouse.matches && scrollReady) {
        const rect = host.getBoundingClientRect()
        const across = (rect.left + rect.width / 2) / window.innerWidth
        const down = (rect.top + rect.height / 2) / window.innerHeight
        const part = clamp(0.5 + (0.5 - down) * 0.65 + (0.5 - across) * 0.5)
        target = Math.round(part * (GLASS.count - 1))
      } else {
        target = middle
      }
    }

    const advance = (elapsed: number, active: boolean) => {
      if (target === shown) return false
      cache ??= glassCache(id, time(), wake)
      const { index, frame } = cache.next(shown, target)
      if (index === shown) return false

      // One exposure per paint at most, even on a cold cache. Slow down at
      // the destination. If a frame is pending, its decode wakes us back up.
      const speed = Math.min(1, Math.abs(target - shown) / 5)
      progress = Math.min(
        1.5,
        progress + elapsed / ((active ? 42 : 55) - 26 * speed),
      )
      if (index !== middle && !frame) return false
      if (progress < 1) return true
      progress -= 1
      if (frame) {
        context.drawImage(frame, 0, 0, canvas.width, canvas.height)
        canvas.dataset.on = 'true'
      } else {
        delete canvas.dataset.on
      }
      shown = index
      return shown !== target
    }

    // Moving the whole scene a few percent preserves the contact point and
    // gives immediate feedback even before the first AVIF is decoded.
    const camera = (elapsed: number, active: boolean) => {
      if (!active && !zoom && !panX && !panY) return false
      const amount = 1 - Math.exp(-elapsed / (active ? 78 : 110))
      const ease = (value: number, goal: number) =>
        Math.abs(goal - value) < 0.002 ? goal : value + (goal - value) * amount
      const depth = active ? 1 : 0
      zoom = ease(zoom, depth)
      panX = ease(panX, x * depth)
      panY = ease(panY, y * depth)
      scene.style.transform = zoom
        ? `translate3d(${panX * 1.45}%, ${panY * 1.15 - zoom * 0.7}%, 0) scale(${1 + zoom * 0.055})`
        : ''
      return zoom !== depth || panX !== x * depth || panY !== y * depth
    }

    function tick(now: number) {
      raf = 0
      if (!enabled()) return
      const elapsed = previous ? Math.min(48, now - previous) : 16
      previous = now
      if (measure) aim()
      const active = !!pointer || focused
      const moving = camera(elapsed, active)
      if (advance(elapsed, active) || moving) wake()
      else {
        previous = 0
        progress = 0
        if (!active && shown === middle && target === middle) {
          cache?.release()
          cache = undefined
        }
      }
    }

    const update = () => {
      measure = true
      wake()
    }
    const onMove = (event: PointerEvent) => {
      if (
        event.pointerType === 'touch' ||
        !mouse.matches ||
        reduced.matches ||
        connection?.saveData
      )
        return
      pointer = { x: event.clientX, y: event.clientY }
      update()
    }
    const onLeave = () => {
      pointer = null
      update()
    }
    const onFocus = (event: FocusEvent) => {
      focused =
        event.type === 'focusin' &&
        event.target instanceof Element &&
        event.target.matches(':focus-visible')
      update()
    }
    const onScroll = () => {
      if (mouse.matches || !enabled()) return
      if (scrollReady) update()
      else
        cancelStart ??= afterPageLoad(() => {
          scrollReady = true
          update()
        })
    }
    // Ignore the sliver of the next card peeking into a phone rail.
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio >= 0.15
        if (!visible) reset()
        else if (measure) wake()
      },
      { threshold: 0.15 },
    )
    observer.observe(scene)
    const onLight = () => {
      if (!cache) return
      cache.release()
      cache = undefined
      shown = middle
      delete canvas.dataset.on
      update()
    }

    const listeners = new AbortController()
    const options = { signal: listeners.signal }
    host.addEventListener('pointermove', onMove, options)
    host.addEventListener('pointerleave', onLeave, options)
    host.addEventListener('pointercancel', onLeave, options)
    host.addEventListener('focusin', onFocus, options)
    host.addEventListener('focusout', onFocus, options)
    document.addEventListener('scroll', onScroll, {
      ...options,
      passive: true,
      capture: true,
    })
    document.addEventListener('visibilitychange', reset, options)
    reduced.addEventListener('change', reset, options)
    mouse.addEventListener('change', reset, options)
    connection?.addEventListener?.('change', reset, options)
    if (light === 'page') window.addEventListener(LIGHT_EVENT, onLight, options)
    return () => {
      listeners.abort()
      observer.disconnect()
      reset()
    }
  }, [id, light])

  return (
    <canvas
      ref={canvasRef}
      width={GLASS.width}
      height={GLASS.height}
      style={{ objectPosition: position }}
      className="glass-turn absolute inset-0 size-full object-cover"
    />
  )
}
