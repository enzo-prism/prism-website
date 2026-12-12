'use client'

import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { paintSpectrum, wavelengths } from './spectrum'
import styles from './HomeRefraction.module.css'

export default function SpectrumPlayer() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [paused, setPaused] = useState(false)
  const [ready, setReady] = useState(false)
  const toggle = useRef<() => void>(() => {})
  useEffect(() => {
    const surface = canvas.current
    const hero = surface?.closest('section')
    if (
      !surface ||
      !hero ||
      typeof window.matchMedia !== 'function' ||
      !window.IntersectionObserver
    )
      return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const ctx = surface.getContext('2d', { alpha: false })
    if (!ctx) return

    let visible = false,
      held = false,
      frame = 0,
      previous = 0,
      elapsed = 0
    let pan = 0,
      tilt = 0,
      focus = 0,
      amount = 0
    let x = 0,
      y = 0,
      band: number | undefined
    const active = () => visible && !document.hidden && !motion.matches && !held

    const tick = (now: number) => {
      frame = 0
      if (!active()) return
      // Time is local to the visible scene. Never catch up after a pause.
      const delta = previous ? now - previous : 0
      if (!previous || delta >= 31) {
        previous = now
        const step = Math.min(delta, 80)
        elapsed += step
        const ease = 1 - Math.exp(-step / 140)
        pan += (x - pan) * ease
        tilt += (y - tilt) * ease
        if (band !== undefined) focus += (band - focus) * ease
        amount += ((band === undefined ? 0 : 1) - amount) * ease
        paintSpectrum(ctx, elapsed / 1000, pan, tilt, focus, amount)
      }
      frame = requestAnimationFrame(tick)
    }
    function sync() {
      if (frame) cancelAnimationFrame(frame)
      frame = previous = 0
      if (active()) frame = requestAnimationFrame(tick)
    }
    const resize = () => {
      // Cap the backing store on high-density screens. CSS owns the layout.
      const width = Math.min(
        1440,
        Math.round(surface.clientWidth * Math.min(2, window.devicePixelRatio)),
      )
      if (width && surface.width !== width) {
        surface.width = width
        surface.height = Math.round(width * 0.625)
        paintSpectrum(ctx, elapsed / 1000, pan, tilt, focus, amount)
      }
    }
    const setup = () => {
      if (!motion.matches) {
        resize()
        paintSpectrum(ctx, elapsed / 1000, pan, tilt, focus, amount)
      }
      setReady(!motion.matches)
      sync()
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
    observer.observe(surface)
    const steer = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || !active()) return
      const rect = surface.getBoundingClientRect()
      x = Math.max(
        -1,
        Math.min(1, (2 * (event.clientX - rect.left)) / rect.width - 1),
      )
      y = Math.max(
        -1,
        Math.min(1, (2 * (event.clientY - rect.top)) / rect.height - 1),
      )
    }
    function reset() {
      x = y = 0
    }
    const tune = () => {
      const item =
        hero.querySelector<HTMLElement>('[data-wavelength]:focus-visible') ??
        hero.querySelector<HTMLElement>('[data-wavelength]:hover')
      const id = item?.dataset.wavelength as
        | keyof typeof wavelengths
        | undefined
      const target = id ? wavelengths[id] : undefined
      if (target !== undefined && amount < 0.01) focus = target
      band = target
    }
    const nav = hero.querySelector('nav')
    const events = ['pointerover', 'pointerout', 'focusin', 'focusout']
    const onResize = () => {
      if (!motion.matches) resize()
    }
    events.forEach((name) => nav?.addEventListener(name, tune))
    hero.addEventListener('pointermove', steer, { passive: true })
    hero.addEventListener('pointerleave', reset)
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('resize', onResize)
    motion.addEventListener('change', setup)
    setup()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      events.forEach((name) => nav?.removeEventListener(name, tune))
      hero.removeEventListener('pointermove', steer)
      hero.removeEventListener('pointerleave', reset)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', sync)
      motion.removeEventListener('change', setup)
    }
  }, [])
  const Icon = paused ? Play : Pause
  return (
    <>
      <canvas
        ref={canvas}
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
