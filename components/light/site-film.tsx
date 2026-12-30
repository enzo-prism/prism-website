'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'

import { cn } from '@/lib/utils'

type SiteFilmProps = {
  src: string
  poster: string
  /** Describes the still; the film shows the same page being used. */
  alt: string
  /** Name used by the play control, e.g. "Olympic Bootworks site film". */
  label: string
  width: number
  height: number
  sizes: string
  className?: string
  controlClassName?: string
}

type OnScreenFilm = { root: HTMLElement; start: () => void; hold: () => void }

/** Touch screens: every film on screen, covered ones included. */
const onScreen = new Set<OnScreenFilm>()

/**
 * One film at a time on touch. In the homepage deck a later card slides over
 * an earlier one, which still counts as on screen, so the last film in the
 * document is the one in view. The covered film picks up again when it is not.
 */
function playTheOneInView() {
  const [lead, ...covered] = [...onScreen].sort((a, b) =>
    a.root.compareDocumentPosition(b.root) & Node.DOCUMENT_POSITION_FOLLOWING
      ? 1
      : -1,
  )
  covered.forEach((film) => film.hold())
  lead?.start()
}

/**
 * A real client site being used. The poster is the finished picture and no
 * video is requested until it is wanted: a mouse over the nearest
 * [data-film-host] plays it and leaving pauses it; on touch it plays while it
 * is on screen, one film at a time. One control always pauses or plays it, and that choice wins.
 * Reduced motion and Save-Data never start it by themselves.
 */
export function SiteFilm({
  src,
  poster,
  alt,
  label,
  width,
  height,
  sizes,
  className,
  controlClassName,
}: SiteFilmProps) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const choice = useRef<'auto' | 'play' | 'pause'>('auto')
  const [wanted, setWanted] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    const root = rootRef.current
    if (!root || !window.matchMedia) return
    const saveData = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection?.saveData
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const hover = window.matchMedia('(hover: hover)')
    if (saveData) return

    const start = () => {
      // A film its layout hides at this width stays unrequested.
      if (choice.current !== 'pause' && root.getClientRects().length > 0) {
        setWanted(true)
      }
    }
    const stop = () => {
      if (choice.current !== 'play') setWanted(false)
    }

    const observe = () => {
      if (motion.matches) return
      if (hover.matches) {
        const host = root.closest<HTMLElement>('[data-film-host]') ?? root
        host.addEventListener('pointerenter', start)
        host.addEventListener('pointerleave', stop)
        return () => {
          host.removeEventListener('pointerenter', start)
          host.removeEventListener('pointerleave', stop)
        }
      }

      if (typeof IntersectionObserver === 'undefined') return
      const film: OnScreenFilm = { root, start, hold: () => setWanted(false) }
      const leave = () => {
        if (onScreen.delete(film)) playTheOneInView()
      }
      const observer = new IntersectionObserver(
        ([entry]) => {
          // Crossing the viewport edge fires even below the threshold.
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            onScreen.add(film)
            playTheOneInView()
          } else {
            film.hold()
            leave()
          }
        },
        { threshold: 0.6 },
      )
      observer.observe(root)
      return () => {
        observer.disconnect()
        leave()
      }
    }

    let cleanup = observe()
    const sync = () => {
      cleanup?.()
      stop()
      cleanup = observe()
    }
    motion.addEventListener('change', sync)
    hover.addEventListener('change', sync)
    return () => {
      motion.removeEventListener('change', sync)
      hover.removeEventListener('change', sync)
      cleanup?.()
    }
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (wanted) {
      // A play() interrupted by a quick pause rejects; that is expected.
      void video.play()?.catch(() => undefined)
    } else {
      video.pause()
    }
  }, [wanted])

  return (
    <div
      ref={rootRef}
      className={cn('relative overflow-hidden', className)}
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <Image
        src={poster}
        alt={alt}
        fill
        sizes={sizes}
        className="object-cover object-top"
      />
      <video
        ref={videoRef}
        src={wanted || started ? src : undefined}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => {
          setStarted(true)
          setPlaying(true)
        }}
        onPause={() => setPlaying(false)}
        className={cn(
          'absolute inset-0 size-full object-cover object-top transition-opacity duration-(--dur-sheet)',
          started ? 'opacity-100' : 'opacity-0',
        )}
      />
      <button
        type="button"
        aria-label={`${wanted ? 'Pause' : 'Play'} ${label}`}
        onClick={(event) => {
          event.preventDefault()
          event.stopPropagation()
          choice.current = wanted ? 'pause' : 'play'
          setWanted(!wanted)
        }}
        className={cn(
          'absolute bottom-3 right-3 z-20 grid size-11 cursor-pointer place-items-center rounded-[var(--radius-control)] bg-[rgb(8_9_12/72%)] text-paper transition-colors duration-(--dur-ui) hover:bg-[rgb(8_9_12/92%)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          controlClassName,
        )}
      >
        <svg
          viewBox="0 0 20 20"
          aria-hidden="true"
          className="size-4"
          fill="currentColor"
        >
          {playing ? (
            <path d="M5 3.5h3.25v13H5zM11.75 3.5H15v13h-3.25z" />
          ) : (
            <path d="M6 3.3v13.4L16.5 10z" />
          )}
        </svg>
      </button>
    </div>
  )
}
