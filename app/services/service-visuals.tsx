import type { CSSProperties, ReactNode } from 'react'
import {
  Check,
  Clapperboard,
  FileText,
  Images,
  MessageSquareQuote,
  Phone,
} from 'lucide-react'

import BrowserFrame from '@/components/prism/browser-frame'
import styles from './service-visuals.module.css'
import { PRISM_SERVICE_BANDS, type PrismServiceId } from '@/lib/services'

/* Decorative vignettes for the four service cards on /services. Real client
   screenshots or illustrative UI only; no metrics. */

function scene(id: PrismServiceId, layout: string) {
  return {
    className: `${styles.scene} ${layout}`,
    style: { '--service-light': PRISM_SERVICE_BANDS[id] } as CSSProperties,
  }
}

function WebsiteVisual() {
  return (
    <div {...scene('website', 'relative h-56 overflow-hidden')}>
      <BrowserFrame
        src="/case-studies/olympic-bootworks-home-desktop.jpg"
        alt=""
        url="olympicbootworks.com"
        sizes="(min-width: 1024px) 24rem, 90vw"
        className="absolute left-6 right-[-18%] top-6 transition-transform duration-(--dur-sheet) group-hover/service:-translate-y-1.5"
      />
    </div>
  )
}

const CONTENT_ROWS = [
  { day: 'Mon', title: 'Reel edit', icon: Clapperboard, state: 'Live' },
  { day: 'Wed', title: 'Service story', icon: FileText, state: 'Review' },
  { day: 'Fri', title: 'Team photos', icon: Images, state: 'Queued' },
] as const

function ContentVisual() {
  return (
    <div
      {...scene(
        'content',
        'flex h-56 flex-col justify-center gap-2 px-4 sm:px-5',
      )}
    >
      {CONTENT_ROWS.map((row, index) => {
        const Icon = row.icon
        return (
          <div
            key={row.title}
            className="flex items-center gap-2.5 rounded-xl border border-white/[0.07] bg-popover px-3 py-2.5"
          >
            <span className="w-7 shrink-0 font-mono text-[11px] text-muted-foreground">
              {row.day}
            </span>
            <Icon className="size-3.5 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1 truncate text-[12.5px] text-foreground/90">
              {row.title}
            </span>
            <span
              className={
                index === 0
                  ? 'inline-flex shrink-0 items-center gap-1 text-[11px] text-foreground'
                  : 'shrink-0 text-[11px] text-muted-foreground'
              }
            >
              {index === 0 ? <Check className="size-3" /> : null}
              {row.state}
            </span>
          </div>
        )
      })}
    </div>
  )
}

function AdsVisual() {
  return (
    <div {...scene('ads', 'flex h-56 flex-col justify-center gap-3 px-6')}>
      <div className="rounded-xl border border-white/[0.08] bg-popover p-4">
        <p className="text-[11px] text-muted-foreground">Sponsored</p>
        <p className="mt-1 text-sm font-medium text-foreground">
          Your business · Book this week
        </p>
        <div className="mt-2.5 space-y-1.5">
          <span className="block h-1.5 w-full rounded-full bg-white/10" />
          <span className="block h-1.5 w-3/5 rounded-full bg-white/10" />
        </div>
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[11px] text-foreground">
          <Phone className="size-3" />
          Call
        </span>
      </div>
      <div className="flex gap-4 px-1 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-spectrum-green" />
          Calls tracked
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-white/40" />
          Inquiries tracked
        </span>
      </div>
    </div>
  )
}

const AEO_SOURCES = [
  { label: 'yourbusiness.com', own: true },
  { label: 'Google reviews', own: false },
  { label: 'Yelp', own: false },
] as const

function AeoVisual() {
  return (
    <div
      {...scene('aeo', 'flex h-56 flex-col justify-center gap-2 px-4 sm:px-5')}
    >
      <p className="ml-auto w-fit max-w-[22ch] rounded-2xl rounded-br-md border border-white/[0.08] bg-white/[0.05] px-3 py-1.5 text-[12px] leading-snug text-foreground/90">
        Best family dentist near me?
      </p>
      <div className="rounded-xl border border-white/[0.08] bg-popover p-3.5">
        <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <MessageSquareQuote className="size-3" />
          Answer
        </p>
        <p className="mt-1 text-[12px] leading-5 text-muted-foreground">
          <span className="font-medium text-foreground">Your business</span> is
          a strong fit for nervous kids.
        </p>
        <div className={`${styles.sources} mt-2.5 flex flex-wrap gap-1`}>
          {AEO_SOURCES.map((source, index) => (
            <span
              key={source.label}
              className={
                source.own
                  ? 'rounded-full border border-white/20 bg-white/[0.07] px-2 py-0.5 font-mono text-[11px] text-foreground'
                  : 'rounded-full border border-white/10 px-2 py-0.5 font-mono text-[11px] text-muted-foreground'
              }
            >
              {index + 1} · {source.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

export const SERVICE_VISUALS: Record<PrismServiceId, () => ReactNode> = {
  website: WebsiteVisual,
  content: ContentVisual,
  ads: AdsVisual,
  aeo: AeoVisual,
}
