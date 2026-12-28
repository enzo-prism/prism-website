import type { CSSProperties, ReactNode } from 'react'

import styles from './service-room.module.css'
import { BandTransition } from '@/components/prism/band-transition'
import { GlassArt } from '@/components/light/glass-art'
import { PrismIcon } from '@/components/light/icons'
import { WaitlistButton } from '@/components/prism/waitlist-button'
import { WaitlistStatus } from '@/components/prism/waitlist-status'
import TrackedLink from '@/components/tracked-link'
import { Button } from '@/components/ui/button'
import {
  PRISM_SERVICE_BANDS,
  PRISM_SERVICE_GROUNDS,
  serviceBandTransitionName,
  type PrismServiceId,
} from '@/lib/services'
import { cn } from '@/lib/utils'

type ServiceHeroProps = {
  /** Lowercase display headline (the page's only h1). */
  title: ReactNode
  /** One or two sentences; lead with the product name. */
  description: ReactNode
  /** Service-focused waitlist href, e.g. /waitlist?focus=website. */
  ctaHref: string
  /** Analytics location shared by both hero CTAs, e.g. "website design hero". */
  location: string
  secondary: { label: string; href: string; trackingLabel: string }
  /** The product shot under the copy. */
  visual: ReactNode
  /** Optional proof row under the visual. */
  footer?: ReactNode
  /** The service whose ray lights the room. */
  band: PrismServiceId
  /** Override the h1 measure, e.g. "max-w-[17ch]". */
  titleClassName?: string
  className?: string
}

function rise(delay: number): CSSProperties {
  return { '--rise-delay': `${delay}ms` } as CSSProperties
}

/**
 * Shared hero for /website-design, /content, /ads, and /aeo. The page opens
 * in a room tinted by the service's band of the spectrum, with that one ray
 * crossing it, its glass object in the ray and the product in the light it
 * throws.
 */
export function ServiceHero({
  title,
  description,
  ctaHref,
  location,
  secondary,
  visual,
  footer,
  band,
  titleClassName,
  className,
}: ServiceHeroProps) {
  return (
    <section
      aria-labelledby="service-hero-title"
      data-night=""
      data-glass-host=""
      className={cn('dark text-foreground', styles.room, className)}
      style={
        {
          '--band': PRISM_SERVICE_BANDS[band],
          '--ground': PRISM_SERVICE_GROUNDS[band],
        } as CSSProperties
      }
    >
      <BandTransition name={serviceBandTransitionName(band)}>
        <span aria-hidden="true" data-service-band={band} className={styles.ray} />
      </BandTransition>
      <span aria-hidden="true" className={styles.pool} />

      <div className="prism-container pb-14 sm:pb-20">
        <div className="flex min-w-0 flex-col items-start lg:max-w-[42rem]">
          <div className="prism-rise" style={rise(0)}>
            <WaitlistStatus />
          </div>
          <h1
            id="service-hero-title"
            className={cn(
              'text-display mt-6 max-w-[14ch] text-balance pb-2',
              titleClassName,
            )}
          >
            {title}
          </h1>
          <div
            className="prism-rise mt-5 flex w-full min-w-0 flex-col items-start lg:mt-6"
            style={rise(120)}
          >
            <p className="text-lead max-w-[44ch] text-pretty text-foreground/85">
              {description}
            </p>
            <div className="mt-7 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
              <WaitlistButton location={location} href={ctaHref} size="xl" />
              <Button asChild size="xl" variant="ghost">
                <TrackedLink
                  href={secondary.href}
                  label={secondary.trackingLabel}
                  location={location}
                >
                  {secondary.label}
                  <PrismIcon name="arrowDown" />
                </TrackedLink>
              </Button>
            </div>
          </div>
        </div>

        {/* The service itself, in glass, throwing its light at the product. */}
        <div className={styles.glass}>
          <GlassArt
            id={band}
            light="room"
            turns
            first
            position="50% 50%"
            sizes="(min-width: 1024px) 50rem, (min-width: 640px) 40rem, 98vw"
          />
        </div>

        <div className={cn('prism-rise relative', styles.visual)} style={rise(300)}>
          {visual}
        </div>

        {footer ? <div className="mt-10 sm:mt-14">{footer}</div> : null}
      </div>
    </section>
  )
}

export default ServiceHero
