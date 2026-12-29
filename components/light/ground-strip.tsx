'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

/** Read when nothing solid is behind the foot of the screen. */
const PAGE = 'var(--background)'

/**
 * iPhone Safari paints the strip behind its bottom bar in one flat color once
 * anything is fixed to the foot of the page, and it looks again only when a
 * bar appears. This is that bar: a new element for each color, so the strip
 * goes dark with the closing scene and the footer instead of staying pale
 * under them. app/globals.css draws it on iOS phones only.
 */
export function GroundStrip({ barShown }: { barShown: boolean }) {
  const pathname = usePathname()
  const [night, setNight] = useState<string | null>(null)

  useEffect(() => {
    if (
      typeof CSS === 'undefined' ||
      !CSS.supports?.('-webkit-touch-callout', 'none')
    ) {
      return
    }
    let frame = 0
    const update = () => {
      frame = 0
      const foot = window.innerHeight - 1
      const section = Array.from(
        document.querySelectorAll<HTMLElement>('[data-night]'),
      ).find((element) => {
        const rect = element.getBoundingClientRect()
        if (rect.top > foot || rect.bottom < foot) return false
        // A page that opens on a night room keeps Safari's clear glass until
        // the action bar arrives.
        if (!barShown && rect.top + window.scrollY < 100) return false
        // A pinned scene turns dark part way (see light-field.tsx).
        const from = Number.parseFloat(element.dataset.nightFrom ?? '0')
        return (
          rect.height <= window.innerHeight * 1.5 ||
          rect.top + rect.height * from <= 32
        )
      })
      setNight(section ? getComputedStyle(section).backgroundColor : null)
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    queue()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => {
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [pathname, barShown])

  const color = night ?? (barShown ? PAGE : null)
  if (!color) return null

  return (
    <span
      key={color}
      aria-hidden="true"
      className="ground-strip"
      style={{ backgroundColor: color }}
    />
  )
}
