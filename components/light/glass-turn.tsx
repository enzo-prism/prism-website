'use client'

import { useEffect, useRef } from 'react'

import { GLASS, glassFrameSrc } from '@/components/light/glass-frames'
import type { LightTime } from '@/components/light/light-frames'
import { afterPageLoad } from '@/lib/after-page-load'
import { LIGHT_EVENT } from '@/lib/light'
import type { PrismServiceId } from '@/lib/services'

/** Decoded frames kept per object. */
const KEEP = 7

type NavigatorWithConnection = Navigator & {
  connection?: { saveData?: boolean }
}

/**
 * Turns the glass over its still. On a mouse it follows the pointer across
 * the card; elsewhere it turns as the card crosses the screen. Every rest is
 * one whole traced frame, and the middle one hands back to the sharp still.
 * Frames load on the first turn, never with the page: when the pointer comes
 * in, or when a visitor scrolls to the card. Reduced motion and Save-Data keep
 * the still.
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
    const context = canvas?.getContext('2d')
    if (!canvas || !context || typeof createImageBitmap !== 'function') return
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      (navigator as NavigatorWithConnection).connection?.saveData
    ) {
      return
    }
    const host =
      canvas.closest<HTMLElement>('[data-glass-host]') ?? canvas.parentElement
    if (!host) return

    const mouse = window.matchMedia(
      '(hover: hover) and (pointer: fine)',
    ).matches
    // A phone shows the object smaller and turns it by scrolling: half the frames.
    const stride = window.innerWidth < 768 ? 2 : 1
    const middle = GLASS.still
    let disposed = false
    let near = false
    let generation = 0
    let loadedTime: LightTime | null = null
    let blobs = new Map<number, Blob>()
    let bitmaps = new Map<number, ImageBitmap>()
    let decoding = new Set<number>()
    let current = middle
    let target = middle
    let raf = 0
    let previous = 0
    let cancelStart: (() => void) | undefined

    const release = () => {
      generation += 1
      bitmaps.forEach((bitmap) => bitmap.close())
      bitmaps = new Map()
      blobs = new Map()
      decoding = new Set()
      delete canvas.dataset.on
    }
    const timeNow = (): LightTime =>
      light === 'room' || document.documentElement.classList.contains('dark')
        ? 'night'
        : 'day'

    const load = async () => {
      const time = timeNow()
      if (time === loadedTime || disposed) return
      loadedTime = time
      release()
      const mine = generation
      const order = Array.from({ length: GLASS.count }, (_, index) => index)
        .filter((index) => index % stride === 0)
        .sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle))
      const worker = async () => {
        while (order.length && !disposed && mine === generation) {
          const index = order.shift() as number
          try {
            const response = await fetch(glassFrameSrc(id, time, index), {
              priority: 'low',
            })
            if (!response.ok) continue
            const blob = await response.blob()
            if (mine !== generation) return
            blobs.set(index, blob)
            wake()
          } catch {
            // A missing frame only makes the turn coarser.
          }
        }
      }
      await Promise.all(Array.from({ length: mouse ? 4 : 2 }, worker))
    }

    const nearest = (map: Map<number, unknown>, at: number) => {
      let best = -1
      map.forEach((_, index) => {
        if (best < 0 || Math.abs(index - at) < Math.abs(best - at)) best = index
      })
      return best
    }

    const decode = (index: number) => {
      const blob = blobs.get(index)
      if (
        !blob ||
        bitmaps.has(index) ||
        decoding.has(index) ||
        decoding.size > 2
      )
        return
      decoding.add(index)
      const mine = generation
      createImageBitmap(blob)
        .then((bitmap) => {
          if (disposed || mine !== generation) return bitmap.close()
          decoding.delete(index)
          bitmaps.set(index, bitmap)
          if (bitmaps.size > KEEP) {
            const far = [...bitmaps.keys()].sort(
              (a, b) => Math.abs(b - current) - Math.abs(a - current),
            )[0]
            bitmaps.get(far)?.close()
            bitmaps.delete(far)
          }
          wake()
        })
        .catch(() => {
          decoding.delete(index)
          blobs.delete(index)
        })
    }

    const draw = () => {
      if (!blobs.size) return
      const wanted = nearest(blobs, Math.round(current))
      decode(wanted)
      const ahead = nearest(
        blobs,
        Math.round(current + Math.sign(target - current) * stride),
      )
      if (ahead !== wanted) decode(ahead)
      const shown = nearest(bitmaps, Math.round(current))
      const bitmap = bitmaps.get(shown)
      if (!bitmap) return
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      // At rest in the middle the still, twice as sharp, takes over.
      canvas.dataset.on = String(
        !(shown === middle && Math.abs(target - middle) < 0.5),
      )
    }

    const tick = (now: number) => {
      raf = 0
      if (disposed || !near) return
      const elapsed = Math.min(64, now - (previous || now))
      previous = now
      current += (target - current) * (1 - Math.exp(-elapsed / 170))
      if (Math.abs(target - current) < 0.04) current = target
      draw()
      if (current !== target) wake()
      else previous = 0
    }
    function wake() {
      if (!raf && near && !disposed) raf = requestAnimationFrame(tick)
    }
    const turnTo = (part: number) => {
      const index = Math.min(1, Math.max(0, part)) * (GLASS.count - 1)
      target = Math.round(index / stride) * stride
      wake()
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      void load()
      const rect = host.getBoundingClientRect()
      turnTo((event.clientX - rect.left) / rect.width)
    }
    const onLeave = () => {
      target = middle
      wake()
    }
    const onScroll = () => {
      if (!near) return
      cancelStart ??= afterPageLoad(() => void load())
      const rect = host.getBoundingClientRect()
      const across = (rect.left + rect.width / 2) / window.innerWidth
      const down = (rect.top + rect.height / 2) / window.innerHeight
      turnTo(0.5 + (0.5 - down) * 0.9 + (0.5 - across) * 0.55)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting
        wake()
      },
      { rootMargin: '20% 0px' },
    )
    observer.observe(host)

    const onLight = () => {
      if (loadedTime) void load()
    }
    window.addEventListener(LIGHT_EVENT, onLight)
    if (mouse) {
      host.addEventListener('pointermove', onMove, { passive: true })
      host.addEventListener('pointerleave', onLeave)
    } else {
      // Capture also hears the swipe of the row the card sits in.
      document.addEventListener('scroll', onScroll, {
        passive: true,
        capture: true,
      })
    }

    return () => {
      disposed = true
      if (raf) cancelAnimationFrame(raf)
      cancelStart?.()
      observer.disconnect()
      window.removeEventListener(LIGHT_EVENT, onLight)
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('scroll', onScroll, { capture: true })
      release()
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
