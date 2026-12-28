'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

/**
 * The header takes the light of whatever is behind it: over a [data-night]
 * section it goes dark, everywhere else it follows the page.
 */
function useHeaderNight() {
  const pathname = usePathname()
  useEffect(() => {
    const root = document.documentElement
    let frame = 0
    const update = () => {
      frame = 0
      const night = Array.from(document.querySelectorAll('[data-night]')).some(
        (section) => {
          const rect = section.getBoundingClientRect()
          // Only a pinned section, taller than the screen, turns dark part way.
          const start =
            rect.height > window.innerHeight * 1.5
              ? Number.parseFloat(
                  (section as HTMLElement).dataset.nightFrom ?? '0',
                )
              : 0
          return rect.top + rect.height * start <= 32 && rect.bottom > 32
        },
      )
      root.toggleAttribute('data-header-night', night)
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => {
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [pathname])
}

/**
 * One delegated listener for the whole site: tells the `.caustic` (or
 * `[data-lit]`) under the pointer where the light is (`--cx`, 0 to 1), so the spectrum it throws
 * leans with the mouse. Touch and keyboard get the centred version.
 */
export function LightField() {
  useHeaderNight()

  useEffect(() => {
    if (!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) {
      return
    }
    let frame = 0
    let last: PointerEvent | null = null

    const apply = () => {
      frame = 0
      const target = last?.target
      if (!last || !(target instanceof Element)) return
      const host = target.closest<HTMLElement>('.caustic, [data-lit]')
      if (!host) return
      const rect = host.getBoundingClientRect()
      if (!rect.width) return
      const x = Math.min(
        1,
        Math.max(0, (last.clientX - rect.left) / rect.width),
      )
      host.style.setProperty('--cx', x.toFixed(3))
    }
    const onMove = (event: PointerEvent) => {
      last = event
      if (!frame) frame = requestAnimationFrame(apply)
    }

    document.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      document.removeEventListener('pointermove', onMove)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return null
}
