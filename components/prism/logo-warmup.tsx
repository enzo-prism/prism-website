'use client'

import { useEffect, useRef } from 'react'

// Observe in the moving strip's own clipping box so logos load several
// seconds ahead of the edge, including the duplicate used to close the loop.
export function LogoWarmup() {
  const marker = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const rail = marker.current?.parentElement?.querySelector('.prism-marquee')
    if (!rail) return
    const marks = rail.querySelectorAll('.prism-logo-mask')
    if (!window.IntersectionObserver) {
      marks.forEach((mark) => mark.setAttribute('data-warm', ''))
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.setAttribute('data-warm', '')
          observer.unobserve(entry.target)
        }
      },
      { root: rail, rootMargin: '0px 420px' },
    )
    marks.forEach((mark) => observer.observe(mark))
    return () => observer.disconnect()
  }, [])
  return <span ref={marker} hidden />
}
