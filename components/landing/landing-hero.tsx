import type { CSSProperties, ReactNode } from 'react'

import { LightSpill } from '@/components/light/light-spill'
import { Eyebrow } from '@/components/prism/section'
import { WaitlistButton } from '@/components/prism/waitlist-button'
import { WaitlistStatus } from '@/components/prism/waitlist-status'
import TrackedLink from '@/components/tracked-link'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export type LandingHeroAction = {
  label: string
  href: string
  /** Analytics label; defaults to the visible label. */
  trackingLabel?: string
}

type LandingHeroProps = {
  /** Short label for the page topic, shown above the lead. */
  eyebrow?: ReactNode
  /** Lowercase display headline. Renders as the page's only h1. */
  title: ReactNode
  description?: ReactNode
  /** Analytics location shared by the hero CTAs, e.g. "seo hero". */
  location: string
  /** Waitlist href (use WAITLIST_FOCUS_HREFS for service pages). */
  ctaHref?: string
  ctaLabel?: string
  /** Hide the primary waitlist CTA (e.g. legal pages, utility pages). */
  hideCta?: boolean
  secondary?: LandingHeroAction
  /** Show the live capacity pill above the eyebrow (default true). */
  showStatus?: boolean
  /** Small row above everything (breadcrumbs). */
  topSlot?: ReactNode
  /** Visual or proof rendered under the CTAs. */
  children?: ReactNode
  className?: string
  titleClassName?: string
  descriptionClassName?: string
  id?: string
}

function rise(delay: number): CSSProperties {
  return { '--rise-delay': `${delay}ms` } as CSSProperties
}

/**
 * Shared hero for the long-tail landers, hubs, and utility routes. Same split
 * as the service pages (headline left, lead and actions right), lit by one
 * band of sun instead of a coloured room.
 */
export function LandingHero({
  eyebrow,
  title,
  description,
  location,
  ctaHref,
  ctaLabel,
  hideCta = false,
  secondary,
  showStatus = true,
  topSlot,
  children,
  className,
  titleClassName,
  descriptionClassName,
  id = 'landing-hero-title',
}: LandingHeroProps) {
  const hasActions = !hideCta || Boolean(secondary)
  const hasAside = Boolean(description) || hasActions || Boolean(eyebrow)

  return (
    <section
      aria-labelledby={id}
      className={cn('relative isolate overflow-x-clip pb-14 pt-10 sm:pb-20 sm:pt-16', className)}
    >
      <LightSpill />

      <div className="prism-container">
        {topSlot ? <div className="mb-8 sm:mb-10">{topSlot}</div> : null}
        <div className="grid gap-x-14 gap-y-7 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] lg:items-end">
          <div className="flex min-w-0 flex-col items-start">
            {showStatus ? (
              <div className="prism-rise mb-6" style={rise(0)}>
                <WaitlistStatus />
              </div>
            ) : null}
            <h1
              id={id}
              className={cn('text-display max-w-[15ch] text-balance pb-2', titleClassName)}
            >
              {title}
            </h1>
          </div>
          {hasAside ? (
            <div
              className="prism-rise flex min-w-0 flex-col items-start lg:pb-3"
              style={rise(120)}
            >
              {eyebrow ? <Eyebrow className="mb-2 text-foreground">{eyebrow}</Eyebrow> : null}
              {description ? (
                <p
                  className={cn(
                    'text-lead max-w-[46ch] text-pretty text-muted-foreground',
                    descriptionClassName,
                  )}
                >
                  {description}
                </p>
              ) : null}
              {hasActions ? (
                <div className="mt-7 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
                  {!hideCta ? (
                    <WaitlistButton location={location} href={ctaHref} label={ctaLabel} size="xl" />
                  ) : null}
                  {secondary ? (
                    <Button asChild size="xl" variant="outline">
                      <TrackedLink
                        href={secondary.href}
                        label={secondary.trackingLabel ?? secondary.label}
                        location={location}
                      >
                        {secondary.label}
                      </TrackedLink>
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        {children ? (
          <div className="prism-rise relative mt-12 sm:mt-16" style={rise(300)}>
            {children}
          </div>
        ) : null}
      </div>
    </section>
  )
}

export default LandingHero
