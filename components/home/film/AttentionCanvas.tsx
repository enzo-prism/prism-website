'use client'

import { useEffect, useRef } from 'react'

/**
 * Prepare the film as the visitor approaches the end of the work.
 */
export function AttentionCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const section = canvas?.closest<HTMLElement>('[data-film]')
    if (!canvas || !section) return
    const still = window.matchMedia(
      '(prefers-reduced-motion: reduce), (max-height: 619px), (max-width: 319px)',
    )
    const saveData = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection?.saveData
    if (saveData || !('WebGL2RenderingContext' in window)) {
      section.dataset.film = 'still'
      return
    }

    let stop: (() => void) | undefined
    let loading = false
    let disposed = false
    const start = () => {
      if (still.matches) {
        stop?.()
        stop = undefined
        return
      }
      if (loading || stop || section.dataset.film === 'still') return
      loading = true
      import('@/components/home/film/attention-film')
        .then(({ runAttentionFilm }) => {
          loading = false
          if (!disposed && !still.matches)
            stop = runAttentionFilm(canvas, section)
        })
        .catch(() => {
          if (!disposed) section.dataset.film = 'still'
        })
    }
    // Don't allocate WebGL on visits that end at the work. Prewarm one
    // viewport ahead, and re-evaluate preferences only after approaching it.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        still.addEventListener('change', start)
        start()
      },
      { rootMargin: `${window.innerHeight}px 0px` },
    )
    observer.observe(section)

    return () => {
      disposed = true
      still.removeEventListener('change', start)
      observer.disconnect()
      stop?.()
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" />
}
