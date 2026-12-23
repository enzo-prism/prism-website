'use client'

import { useRef, useState } from 'react'
import { getImageProps } from 'next/image'
import { Monitor, Play, Smartphone } from 'lucide-react'
import { Section, SectionHeader } from '@/components/prism/section'
import { useMobile } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'

type Props = {
  client: string
  slug: string
  title: string
  chapters: { at: number; title: string; description: string }[]
}

export default function SiteWalkthrough({
  client,
  slug,
  title,
  chapters,
}: Props) {
  const mobile = useMobile('(max-width: 767px)')
  const [selected, setView] = useState<'desktop' | 'mobile'>()
  const view = selected ?? (mobile ? 'mobile' : 'desktop')
  const [active, setActive] = useState(0)
  const player = useRef<HTMLVideoElement>(null)
  const base = '/case-studies/' + slug

  // The capture is a large original: serve the poster through the image
  // optimizer like every other picture. It also gives the phone player its
  // width, so do not leave it out until the player is near.
  const poster = getImageProps({
    src: base + '-home-' + view + '.jpg',
    alt: '',
    width: view === 'desktop' ? 1280 : 600,
    height: view === 'desktop' ? 800 : 1300,
  }).props.src

  function jump(at: number) {
    const video = player.current
    if (!video) return
    video.scrollIntoView({ block: 'nearest' })
    video.currentTime = at
    void video.play().catch(() => video.focus())
  }

  return (
    <Section
      id="walkthrough"
      aria-labelledby="walkthrough-title"
      className="scroll-mt-16"
    >
      <SectionHeader
        id="walkthrough-title"
        eyebrow="Site walkthrough"
        title={title}
      />
      <div className="mt-8 grid gap-8 lg:grid-cols-3 lg:items-start">
        <div className="min-w-0 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Recording view"
              className="flex rounded-full border border-border p-1"
            >
              {(['desktop', 'mobile'] as const).map((device) => {
                const Icon = device === 'desktop' ? Monitor : Smartphone
                return (
                  <button
                    type="button"
                    key={device}
                    aria-pressed={view === device}
                    onClick={() => {
                      if (view === device) return
                      setView(device)
                      setActive(0)
                    }}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-medium text-muted-foreground hover:text-foreground aria-pressed:bg-foreground aria-pressed:text-background"
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {device === 'desktop' ? 'Desktop' : 'Mobile'}
                  </button>
                )
              })}
            </div>
            <span className="hidden text-[13px] text-subtle sm:block">
              Dec 2026
            </span>
          </div>
          <div className="flex items-center justify-center overflow-hidden rounded-2xl border border-border bg-card lg:aspect-[16/10]">
            <video
              key={view}
              ref={player}
              aria-label={client + ' ' + view + ' website walkthrough'}
              controls
              playsInline
              preload="none"
              muted
              poster={poster}
              src={base + '-' + view + '.mp4'}
              onPlay={() => setView(view)}
              onTimeUpdate={(event) => {
                const time = event.currentTarget.currentTime
                setActive(chapters.filter(({ at }) => time >= at).length - 1)
              }}
              className={cn(
                'scroll-mt-20',
                view === 'desktop'
                  ? 'aspect-[16/10] w-full'
                  : 'aspect-[540/1168] max-h-[65svh] max-w-full lg:h-full',
              )}
            >
              <track
                kind="captions"
                src={base + '.vtt'}
                srcLang="en"
                label="English"
              />
            </video>
          </div>
        </div>
        <ol className="divide-y divide-border border-y border-border lg:mt-16">
          {chapters.map((chapter, index) => (
            <li key={chapter.at}>
              <button
                type="button"
                aria-current={active === index ? 'step' : undefined}
                aria-label={
                  'Play ' + chapter.title + '. ' + chapter.description
                }
                onClick={() => jump(chapter.at)}
                className="group flex w-full items-start gap-4 py-5 text-left"
              >
                <span
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-full border border-border group-hover:border-foreground',
                    active === index && 'bg-foreground text-background',
                  )}
                >
                  <Play className="size-4" aria-hidden="true" />
                </span>
                <span>
                  <span className="flex items-baseline gap-3 font-medium">
                    {chapter.title}
                    <span className="text-[13px] text-subtle">
                      0:{String(chapter.at).padStart(2, '0')}
                    </span>
                  </span>
                  <span className="mt-1.5 block text-sm leading-6 text-muted-foreground">
                    {chapter.description}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  )
}
