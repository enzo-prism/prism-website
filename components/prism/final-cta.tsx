import type { ReactNode } from 'react'
import Link from 'next/link'

import { PrismIcon } from '@/components/light/icons'
import { LightStill } from '@/components/light/light-still'
import { WaitlistButton } from '@/components/prism/waitlist-button'
import WaitlistIntakeMonth from '@/components/waitlist/WaitlistIntakeMonth'
import { CAPACITY_MESSAGE } from '@/lib/waitlist'
import { cn } from '@/lib/utils'

type FinalCtaProps = {
  /** Analytics location for the CTA, e.g. "home final cta". */
  location: string
  title?: ReactNode
  description?: ReactNode
  href?: string
  secondary?: { label: string; href: string }
  className?: string
  headingId?: string
}

/**
 * The closing band on every core route: live status, a lowercase headline
 * that names the next intake month, the shared capacity copy, and the
 * waitlist CTA, in the hero's room with the lights off. Always a night scene.
 */
export function FinalCta({
  location,
  title,
  description,
  href,
  secondary,
  className,
  headingId = 'final-cta-heading',
}: FinalCtaProps) {
  return (
    <section
      data-night=""
      aria-labelledby={headingId}
      className={cn('dark relative isolate mt-12 overflow-hidden bg-background', className)}
    >
      <div className="night-room absolute inset-0 -z-10" aria-hidden="true">
        <LightStill time="night" />
      </div>
      <div className="prism-container phone-scene-foot flex flex-col items-start justify-start pt-16 md:pb-16 sm:pt-28 md:min-h-[38rem]">
        <h2 id={headingId} className="text-display max-w-[12ch] text-balance pb-1">
          {title ?? (
            <>
              get on the list for <WaitlistIntakeMonth />.
            </>
          )}
        </h2>
        <p className="text-lead mt-5 max-w-[38ch] text-pretty text-foreground/80">
          {description ?? (
            <>
              {CAPACITY_MESSAGE.headline} {CAPACITY_MESSAGE.intakeLead}{' '}
              <WaitlistIntakeMonth />. {CAPACITY_MESSAGE.intakeTail}
            </>
          )}
        </p>
        <div className="mt-7 flex w-full flex-wrap items-center gap-x-3 gap-y-2 sm:mt-8">
          <WaitlistButton location={location} href={href} size="xl" className="max-md:w-full" />
          {secondary ? (
            <Link
              href={secondary.href}
              className="group/secondary inline-flex min-h-13 items-center gap-2 rounded-[var(--radius-control)] bg-black/45 px-4 text-base max-md:w-full max-md:justify-center font-medium text-foreground backdrop-blur-sm focus-visible:outline-2 focus-visible:outline-ring"
            >
              {secondary.label}
              <PrismIcon
                name="arrow"
                className="size-5 transition-transform duration-(--dur-ui) group-hover/secondary:translate-x-1"
              />
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  )
}

export default FinalCta
