'use client'

import {
  type CSSProperties,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { ArrowRight, Pause, Play, RotateCcw, X } from 'lucide-react'
import Image from 'next/image'

import { PrismMark } from '@/components/prism/prism-logo'
import { trackEvent } from '@/utils/analytics'
import TrackedLink from '@/components/tracked-link'
import styles from './showreel.module.css'

type Project = {
  glow: string
  slug: string
  company: string
  location: string
  desktopImage: string
  mobileImage: string
}
const SECONDS = 6
const clock = (s: number) => '0:' + String(Math.floor(s)).padStart(2, '0')

export default function Showreel({
  projects,
}: {
  projects: readonly Project[]
}) {
  const trigger = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={styles.launch}
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal()
          setOpen(true)
          trackEvent('showreel_open', { cta_location: 'homepage hero' })
        }}
      >
        <span className={styles.strip} aria-hidden="true">
          {projects.slice(0, 3).map((project) => (
            <Image
              key={project.slug}
              alt=""
              src={'/case-studies/' + project.slug + '-home-desktop.jpg'}
              width={72}
              height={45}
              sizes="72px"
            />
          ))}
          <Play size={14} fill="currentColor" />
        </span>
        <span className={styles.label}>Play showreel</span>{' '}
        <span aria-hidden="true" className={styles.duration}>
          {clock(SECONDS * projects.length)}
        </span>
      </button>
      <dialog
        ref={dialog}
        aria-label="Prism client showreel"
        className={'dark ' + styles.theater}
        onClose={() => {
          setOpen(false)
          trigger.current?.focus({ preventScroll: true })
        }}
      >
        {open && (
          <Player projects={projects} close={() => dialog.current?.close()} />
        )}
      </dialog>
    </>
  )
}

function Player({
  projects,
  close,
}: {
  projects: readonly Project[]
  close: () => void
}) {
  const total = projects.length * SECONDS
  const exit = useRef<HTMLButtonElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const scrub = useRef<HTMLInputElement>(null)
  const time = useRef(0)
  const started = useRef(false)
  const [playing, setPlaying] = useState(
    () => !matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [second, setSecond] = useState(0)
  const current = Math.min(projects.length - 1, Math.floor(second / SECONDS))
  const project = projects[current]
  const seek = useCallback(
    (value: number) => {
      const next = Math.min(total, Math.max(0, value))
      time.current = next
      setSecond(Math.floor(next))
      if (scrub.current) scrub.current.value = String(next)
      const index = Math.min(projects.length - 1, Math.floor(next / SECONDS))
      const shot = stage.current?.children[index] as HTMLElement | undefined
      // Sample the camera at the playhead, including while paused. Only the
      // current shot needs to move. No timers per layer or per chapter.
      if (shot) {
        const t = (next - index * SECONDS) / SECONDS
        const ramp = (a: number, b: number) => {
          const v = Math.min(1, Math.max(0, (t - a) / (b - a)))
          return v * v * (3 - 2 * v)
        }
        // One continuous shutter spans the cut. Seeking samples the
        // same pose as normal playback, including across chapter boundaries.
        const shutter =
          index > 0 && t < 0.13
            ? 1 - ramp(0.02, 0.13)
            : index < projects.length - 1
              ? ramp(0.88, 0.99)
              : 0
        stage.current?.style.setProperty('--shutter', String(shutter))
        shot.style.setProperty('--pull', String(ramp(0.025, 0.31)))
        shot.style.setProperty('--read', String(ramp(0.23, 0.94)))
        shot.style.setProperty('--stand', String(ramp(0.38, 0.64)))
        shot.style.setProperty(
          '--cut',
          String(index === projects.length - 1 ? 0 : ramp(0.88, 1)),
        )
      }
      if (next >= total) setPlaying(false)
    },
    [projects.length, total],
  )

  useEffect(() => {
    exit.current?.focus({ preventScroll: true })
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const pause = () => {
      if (document.hidden || motion.matches) setPlaying(false)
    }
    document.addEventListener('visibilitychange', pause)
    motion.addEventListener('change', pause)
    return () => {
      document.removeEventListener('visibilitychange', pause)
      motion.removeEventListener('change', pause)
    }
  }, [])

  useEffect(() => {
    if (!playing) return
    let frame = 0,
      previous = performance.now()
    const tick = (now: number) => {
      if (!started.current) {
        started.current = true
        trackEvent('showreel_play')
      }
      seek(time.current + Math.max(0, now - previous) / 1000)
      previous = now
      if (time.current < total) frame = requestAnimationFrame(tick)
      else trackEvent('showreel_complete')
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, total, seek])

  const ended = second === total
  const Action = ended ? RotateCcw : playing ? Pause : Play
  return (
    <div className={styles.player} data-playing={playing}>
      <div className={styles.top}>
        <span className="inline-flex items-center gap-2 font-medium">
          <PrismMark /> Prism showreel
        </span>
        <button
          ref={exit}
          type="button"
          aria-label="Close showreel"
          onClick={close}
        >
          <X size={22} />
        </button>
      </div>
      <div ref={stage} className={styles.stage} aria-hidden="true">
        {projects.map(({ slug, desktopImage, mobileImage, glow }, index) => (
          <div
            key={slug}
            className={styles.shot}
            style={{ '--glow': glow } as CSSProperties}
            data-active={index === current}
            data-reverse={index % 2 === 1}
            data-shot={index}
          >
            {/* Captured at full page length. The camera travels within the
              windows so both sites remain square to their own planes. */}
            <div className={styles.monitor}>
              <Image
                src={desktopImage}
                unoptimized
                loading="eager"
                alt=""
                width={1280}
                height={800}
              />
            </div>
            <div className={styles.handset}>
              <Image
                src={mobileImage}
                unoptimized
                loading="eager"
                alt=""
                width={600}
                height={1300}
              />
            </div>
          </div>
        ))}
        <div className={styles.shutter} aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => (
            <i key={i} style={{ '--delay': i / 25 } as CSSProperties} />
          ))}
        </div>
      </div>
      <div className={styles.console}>
        <div className={styles.caption}>
          <div key={project.slug} className={styles.credit}>
            <p className="text-sm text-muted-foreground">{project.location}</p>
            <p className={styles.name}>{project.company}</p>
          </div>
          <TrackedLink
            href={'/case-studies/' + project.slug}
            label={'Showreel: ' + project.company}
            location="homepage showreel"
            onClick={close}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-medium"
          >
            Case study <ArrowRight size={18} />
          </TrackedLink>
        </div>
        <div className={styles.controls}>
          <button
            aria-label={
              ended
                ? 'Replay showreel'
                : playing
                  ? 'Pause showreel'
                  : 'Play showreel'
            }
            onClick={() => {
              if (ended) {
                started.current = false
                seek(0)
              }
              setPlaying(!playing)
            }}
          >
            <Action size={18} fill={ended ? 'none' : 'currentColor'} />
          </button>
          <input
            ref={scrub}
            aria-label="Showreel time in seconds"
            type="range"
            min="0"
            max={total}
            step="0.01"
            onKeyDown={(event) => {
              const { key } = event
              if (key === 'ArrowLeft' || key === 'ArrowRight') {
                event.preventDefault()
                if (!started.current) {
                  started.current = true
                  trackEvent('showreel_play')
                }
                seek(time.current + (key === 'ArrowLeft' ? -1 : 1))
              }
            }}
            defaultValue="0"
            onInput={(e) => seek(e.currentTarget.valueAsNumber)}
          />
          <span>
            {clock(second)} / {clock(total)}
          </span>
        </div>
        <div className={styles.chapters}>
          {projects.map(({ slug, company }, index) => (
            <button
              key={slug}
              aria-current={index === current ? 'step' : undefined}
              aria-label={'Jump to ' + company}
              onClick={() => {
                seek(index * SECONDS)
                trackEvent('showreel_chapter', {
                  cta_location: 'homepage showreel',
                  cta_text: company,
                })
              }}
            >
              0{index + 1} <span>{company}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
