import type { CSSProperties } from 'react'
import { ArrowDown, Check } from 'lucide-react'

import { WaitlistButton } from '@/components/prism/waitlist-button'
import { WaitlistStatus } from '@/components/prism/waitlist-status'
import TrackedLink from '@/components/tracked-link'
import { Button } from '@/components/ui/button'
import { PRICING_PRIMARY_CTA, PRICING_SECONDARY_CTA } from '@/lib/pricing-model'

const HERO_PROMISES = [
  'Scope & price up front',
  'One senior team',
  'Monthly intakes',
] as const

const rise = (delay: number) =>
  ({ '--rise-delay': `${delay}ms` }) as CSSProperties

export default function PricingHero() {
  return (
    <section
      aria-labelledby="pricing-hero-heading"
      className="relative isolate overflow-hidden pb-12 pt-8 sm:pb-14 sm:pt-12"
    >

      <div className="prism-container flex flex-col items-start">
        <div className="prism-rise" style={rise(0)}>
          <WaitlistStatus />
        </div>

        <h1
          id="pricing-hero-heading"
          className="text-display mt-6 max-w-[13ch] text-balance pb-2"
        >
          a clearer way to invest in growth.
        </h1>

        <p
          className="text-lead prism-rise mt-4 max-w-[40ch] text-pretty text-muted-foreground"
          style={rise(160)}
        >
          Custom scope and price confirmed before work starts.
        </p>

        <div
          className="prism-rise mt-8 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row"
          style={rise(240)}
        >
          <WaitlistButton
            location="pricing hero"
            href={PRICING_PRIMARY_CTA.href}
            label={PRICING_PRIMARY_CTA.label}
            size="xl"
            className="w-full sm:w-auto"
          />
          <Button
            asChild
            variant="outline"
            size="xl"
            className="group/compare w-full sm:w-auto"
          >
            <TrackedLink
              href={PRICING_SECONDARY_CTA.href}
              label={PRICING_SECONDARY_CTA.label.toLowerCase()}
              location="pricing hero"
            >
              {PRICING_SECONDARY_CTA.label}
              <ArrowDown
                aria-hidden="true"
                className="transition-transform duration-200 group-hover/compare:translate-y-0.5"
              />
            </TrackedLink>
          </Button>
        </div>

        <ul
          className="prism-rise mt-8 flex flex-col gap-x-7 gap-y-2.5 text-base text-muted-foreground sm:flex-row sm:flex-wrap"
          style={rise(320)}
        >
          {HERO_PROMISES.map((promise) => (
            <li key={promise} className="inline-flex items-center gap-2">
              <Check aria-hidden="true" className="size-4 text-foreground/80" />
              {promise}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
