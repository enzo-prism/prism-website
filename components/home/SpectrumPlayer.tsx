'use client'

import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import type { LightState } from './spectrum-engine'
import type { attachLight } from './spectrum-runtime'
import styles from './HomeRefraction.module.css'

export default function SpectrumPlayer() {
  const layer = useRef<HTMLSpanElement>(null)
  const [paused, setPaused] = useState(false)
  const [ready, setReady] = useState(false)
  const toggle = useRef<() => void>(() => {})
  useEffect(() => {
    const host = layer.current
    const hero = host?.closest('section')
    if (!host || !hero || !window.matchMedia || !window.IntersectionObserver)
      return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const state: LightState = { x: 0, y: 0, active: false, width: 0 }
    let runtime: ReturnType<typeof attachLight> | undefined
    let visible = false
    let held = false
    let disposed = false
    let pending = false
    const measure = () =>
      Math.min(
        1440,
        Math.round(host.clientWidth * Math.min(2, window.devicePixelRatio)),
      )
    // Give the server-rendered still a paint before starting the canvas.
    const poster = hero.querySelector<HTMLImageElement>('[data-spectrum-poster]')
    let canAnimate = false
    let paintFrame = 0
    const sync = () => {
      if (!canAnimate || disposed) return
      state.active = visible && !document.hidden && !held && !motion.matches
      if (motion.matches) {
        runtime?.stop()
        runtime = undefined
        setReady(false)
        return
      }
      if (runtime) runtime.update()
      else if (state.active && !pending) {
        pending = true
        void import('./spectrum-runtime')
          .then(({ attachLight }) => {
            if (!disposed && state.active)
              runtime = attachLight(host, state, setReady)
          })
          .catch(() => {
            /* The complete poster stays visible if the chunk fails. */
          })
          .finally(() => {
            pending = false
          })
      }
    }
    const startAfterPaint = () => {
      paintFrame = requestAnimationFrame(() => {
        paintFrame = requestAnimationFrame(() => {
          canAnimate = true
          sync()
        })
      })
    }
    if (!poster || poster.complete) startAfterPaint()
    else {
      poster.addEventListener('load', startAfterPaint, { once: true })
      poster.addEventListener('error', startAfterPaint, { once: true })
    }
    toggle.current = () => {
      held = !held
      setPaused(held)
      sync()
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    state.width = measure()
    observer.observe(host)
    const resize = () => {
      const width = measure()
      if (width && width !== state.width) {
        state.width = width
        runtime?.update()
      }
    }
    // Coalesce high-frequency pointer events to one geometry read per frame.
    let pointerFrame = 0
    let clientX = 0
    let clientY = 0
    const steer = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || !state.active) return
      clientX = event.clientX
      clientY = event.clientY
      if (pointerFrame) return
      pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0
        const rect = host.getBoundingClientRect()
        state.x = Math.max(
          -1,
          Math.min(1, (2 * (clientX - rect.left)) / rect.width - 1),
        )
        state.y = Math.max(
          -1,
          Math.min(1, (2 * (clientY - rect.top)) / rect.height - 1),
        )
        runtime?.update()
      })
    }
    const reset = () => {
      cancelAnimationFrame(pointerFrame)
      pointerFrame = state.x = state.y = 0
      runtime?.update()
    }
    const tune = () => {
      const item =
        hero.querySelector<HTMLElement>('[data-wavelength]:focus-visible') ??
        hero.querySelector<HTMLElement>('[data-wavelength]:hover')
      state.service = item?.dataset.wavelength as LightState['service']
      runtime?.update()
    }
    const nav = hero.querySelector('nav')
    const events = ['pointerover', 'pointerout', 'focusin', 'focusout']
    events.forEach((name) => nav?.addEventListener(name, tune))
    hero.addEventListener('pointermove', steer, { passive: true })
    hero.addEventListener('pointerleave', reset)
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('resize', resize)
    motion.addEventListener('change', sync)
    return () => {
      disposed = true
      poster?.removeEventListener('load', startAfterPaint)
      poster?.removeEventListener('error', startAfterPaint)
      cancelAnimationFrame(paintFrame)
      cancelAnimationFrame(pointerFrame)
      observer.disconnect()
      runtime?.stop()
      events.forEach((name) => nav?.removeEventListener(name, tune))
      hero.removeEventListener('pointermove', steer)
      hero.removeEventListener('pointerleave', reset)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', sync)
      motion.removeEventListener('change', sync)
    }
  }, [])
  const Icon = paused ? Play : Pause
  return (
    <>
      <span
        ref={layer}
        className={styles.light}
        data-ready={ready}
        aria-hidden="true"
      />
      {ready && (
        <button
          type="button"
          className={`${styles.toggle} grid size-11 cursor-pointer place-items-center rounded-full text-foreground/65 hover:text-white focus-visible:outline-2 focus-visible:outline-ring motion-reduce:hidden`}
          onClick={() => toggle.current()}
          aria-label={
            paused ? 'Resume prism animation' : 'Pause prism animation'
          }
        >
          <Icon size={14} fill="currentColor" aria-hidden="true" />
        </button>
      )}
    </>
  )
}
