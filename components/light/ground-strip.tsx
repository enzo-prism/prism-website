'use client'

import { useEffect, useState } from 'react'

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
  const [ground, setGround] = useState<string | null>(null)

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
        // Only a pinned scene, taller than the screen, turns dark part way.
        const from = element.dataset.nightFrom
        return (
          !from ||
          rect.height <= window.innerHeight * 1.5 ||
          rect.top + rect.height * Number.parseFloat(from) <= 32
        )
      })
      const opens =
        !!section && section.getBoundingClientRect().top + window.scrollY < 100
      setGround((last) => {
        // A page that opens on a night room keeps Safari's clear glass until
        // the action bar arrives.
        if (!last && !barShown && opens) return null
        // Safari keeps the last color it read, so once the strip has been dark
        // the way back up needs the page's own.
        return section
          ? getComputedStyle(section).backgroundColor
          : last && PAGE
      })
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
  }, [barShown])

  const color = ground ?? (barShown ? PAGE : null)
  if (!color) return null

  // One bar per lights setting too: globals.css shows the one that applies.
  if (color === PAGE) {
    return ['ground-strip-day', 'ground-strip-night'].map((name) => (
      <span
        key={name}
        aria-hidden="true"
        className={`ground-strip ${name}`}
        style={{ backgroundColor: PAGE }}
      />
    ))
  }

  return (
    <span
      key={color}
      aria-hidden="true"
      className="ground-strip"
      style={{ backgroundColor: color }}
    />
  )
}
