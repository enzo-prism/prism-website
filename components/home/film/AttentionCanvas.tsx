'use client'

import { useEffect, useRef } from 'react'

import { afterPageLoad } from '@/lib/after-page-load'

/**
 * Brings the film (WebGL2) in once the page has settled, or at once if the
 * visitor gets there first, so the first screen never waits for it.
 */
export function AttentionCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const section = canvas?.closest<HTMLElement>('[data-film]')
    if (!canvas || !section) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    if (!('WebGL2RenderingContext' in window)) {
      section.dataset.film = 'still'
      return
    }

    let stop: (() => void) | undefined
    let started = false
    let disposed = false
    const start = () => {
      if (started) return
      started = true
      cancelIdle()
      observer.disconnect()
      import('@/components/home/film/attention-film')
        .then(({ runAttentionFilm }) => {
          if (!disposed) stop = runAttentionFilm(canvas, section)
        })
        .catch(() => {
          section.dataset.film = 'still'
        })
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) start()
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    observer.observe(section)
    const cancelIdle = afterPageLoad(start)

    return () => {
      disposed = true
      cancelIdle()
      observer.disconnect()
      stop?.()
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" />
}
