import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import WaitlistIntakeMonth from '@/components/waitlist/WaitlistIntakeMonth'
import { WAITLIST_CTA } from '@/lib/waitlist'
import { cn } from '@/lib/utils'

type WaitlistStatusProps = {
  className?: string
  /** Render as a link to /waitlist (hero use) or as static status text. */
  asLink?: boolean
}

/**
 * The live capacity line: green dot, "Fully booked", and the next intake
 * month from the visitor's own clock (never hard-coded; see lib/waitlist.ts).
 */
export function WaitlistStatus({
  className,
  asLink = true,
}: WaitlistStatusProps) {
  const body = (
    <>
      <span className="prism-live-dot" aria-hidden="true" />
      <span className="text-foreground">Fully booked</span>
      <span className="text-muted-foreground">
        Waitlist open for <WaitlistIntakeMonth />
      </span>
      {asLink ? (
        <ArrowRight
          aria-hidden="true"
          className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--dur-ui) ease-(--ease-out) group-hover/status:translate-x-0.5 group-hover/status:text-foreground"
        />
      ) : null}
    </>
  )

  const classes = cn(
    'group/status inline-flex max-w-full items-center gap-2.5 whitespace-nowrap text-[15px] font-medium tracking-[-0.01em] max-[359px]:gap-1.5 max-[359px]:text-[13px] max-[299px]:flex-wrap max-[299px]:whitespace-normal',
    asLink && 'tap-area rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring',
    className,
  )

  if (!asLink) {
    return (
      <p role="status" className={classes}>
        {body}
      </p>
    )
  }

  return (
    <Link href={WAITLIST_CTA.href} className={classes}>
      {body}
    </Link>
  )
}

export default WaitlistStatus
