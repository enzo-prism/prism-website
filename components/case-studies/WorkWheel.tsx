'use client'

import {
  memo,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import Image from 'next/image'
import { trackEvent } from '@/utils/analytics'
import TrackedLink from '@/components/tracked-link'
import { BandTransition } from '@/components/prism/band-transition'
import styles from './work-wheel.module.css'

type Site = { slug: string; client: string; src: string; mobile: string }

const wrap = (index: number, count: number) => ((index % count) + count) % count
const number = (index: number) => String(index + 1).padStart(2, '0')

// Distance in projects, independent of the width of a screenshot. Adjacent
// projects turn edge-on while the selected site comes level with the reader.
function pose(offset: number) {
  const distance = Math.abs(offset)
  const side = Math.sign(offset)
  const turn = Math.min(distance, 1)
  const tail = Math.max(0, distance - 1)
  return {
    '--x': side * (turn * 69 + tail * 18),
    '--turn': -side * (turn * 54 + tail * 6),
    '--depth': turn * 25 + tail * 12,
    '--fall': turn * 4 + tail * 3,
    '--veil': turn * 0.21 + tail * 0.14,
    zIndex: 100 - Math.round(distance * 10),
    opacity: Math.min(1, Math.max(0, 3.48 - distance)),
  } as CSSProperties
}

// Leave the capture and its transition alone while the wrapper turns.
const Screen = memo(function Screen({ item }: { item: Site }) {
  return (
    <BandTransition name={'project-' + item.slug}>
      <div className={styles.screen}>
        <picture>
          <source media="(max-width: 639px)" srcSet={item.mobile} />
          <Image
            src={item.src}
            alt=""
            fill
            sizes="(min-width: 1360px) 696px, 56vw"
            draggable={false}
          />
        </picture>
      </div>
    </BandTransition>
  )
})

export default function WorkWheel({ sites }: { sites: Site[] }) {
  const [position, setPosition] = useState(0)
  const frame = useRef(0)
  const forward = useRef<HTMLButtonElement>(null)
  const current = useRef(0)
  const goal = useRef(0)
  const drag = useRef<{
    x: number
    at: number
    width: number
    moved: boolean
    speed: number
    last: number
  } | null>(null)
  const count = sites.length
  const focus = Math.round(position)
  const index = wrap(focus, count)
  const active = sites[index]
  const distance = Math.min(3, Math.floor((count - 1) / 2))
  const paint = (v: number) => {
    current.current = v
    setPosition(v)
  }
  const go = (
    to: number,
    method: 'keyboard' | 'preview' | 'swipe' | 'drag' | 'button',
  ) => {
    const next = wrap(to, count)
    if (next !== wrap(goal.current, count)) {
      trackEvent('work_project_select', {
        cta_location: 'case studies gallery',
        cta_text: sites[next].client,
        select_method: method,
      })
    }
    cancelAnimationFrame(frame.current)
    goal.current = to
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      paint(to)
      return
    }
    const from = current.current
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - start) / 560))
      paint(to + (from - to) * (1 - t) ** 4)
      if (t < 1) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }
  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  function begin(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0) return
    drag.current = {
      x: e.clientX,
      at: current.current,
      width: Math.min(e.currentTarget.clientWidth * 0.55, 490),
      moved: false,
      speed: 0,
      last: e.timeStamp,
    }
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d || !e.isPrimary) return
    if (!e.buttons && e.pointerType === 'mouse') {
      finish(e)
      return
    }
    const delta = d.x - e.clientX
    if (!d.moved && Math.abs(delta) < 7) return
    e.currentTarget.setPointerCapture(e.pointerId)
    d.moved = true
    cancelAnimationFrame(frame.current)
    const next = d.at + delta / d.width
    d.speed = (next - current.current) / Math.max(8, e.timeStamp - d.last)
    d.last = e.timeStamp
    paint(
      matchMedia('(prefers-reduced-motion: reduce)').matches
        ? Math.round(next)
        : next,
    )
  }
  function finish(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary) return
    const d = drag.current
    drag.current = null
    if (!d?.moved) return
    const momentum =
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      e.timeStamp - d.last > 95 ||
      e.type === 'pointercancel'
        ? 0
        : Math.max(-1, Math.min(1, d.speed * 130))
    go(
      Math.round(current.current + momentum),
      e.pointerType === 'touch' ? 'swipe' : 'drag',
    )
  }
  const step = (by: number) => go(goal.current + by, 'button')
  return (
    <div
      className={styles.wheel}
      role="region"
      aria-roledescription="carousel"
      aria-label="Explore client websites"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          if ((e.target as HTMLElement).classList.contains(styles.hit)) {
            forward.current?.focus({ preventScroll: true })
          }
          go(goal.current + (e.key === 'ArrowLeft' ? -1 : 1), 'keyboard')
        }
      }}
    >
      <div
        className={styles.scene}
        onPointerDown={begin}
        onPointerMove={move}
        onPointerUp={finish}
        onPointerCancel={finish}
        onDragStart={(e) => e.preventDefault()}
      >
        {Array.from({ length: distance * 2 + 1 }, (_, i) => {
          const offset = i - distance
          const item = sites[wrap(focus + offset, count)]
          return (
            <div
              key={item.slug}
              className={styles.plate}
              style={pose(focus + offset - position)}
            >
              <Screen item={item} />
              {offset === 0 ? (
                <TrackedLink
                  href={'/case-studies/' + item.slug}
                  aria-label={'View ' + item.client + ' case study'}
                  label={item.client}
                  location="Work carousel"
                  className={styles.hit}
                >
                  <span className="sr-only">{item.client}</span>
                </TrackedLink>
              ) : (
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={'Show ' + item.client}
                  onClick={() => go(focus + offset, 'preview')}
                  className={styles.hit}
                />
              )}
            </div>
          )
        })}
      </div>
      <div className={styles.nav}>
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Previous project"
        >
          <ArrowLeft />
        </button>
        <div className={styles.summary} aria-live="polite" aria-atomic="true">
          <TrackedLink
            location="Work carousel title"
            label={active.client}
            href={'/case-studies/' + active.slug}
          >
            {active.client} <ArrowUpRight aria-hidden="true" />
          </TrackedLink>
          <div className={styles.scale} aria-hidden="true">
            {number(index)}
            <span>
              {sites.map((site, i) => (
                <i key={site.slug} data-current={i === index} />
              ))}
            </span>
            {number(count - 1)}
          </div>
        </div>
        <button type="button" onClick={() => step(1)} aria-label="Next project">
          <ArrowRight />
        </button>
      </div>
    </div>
  )
}
