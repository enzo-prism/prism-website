import {
  Camera,
  LayoutTemplate,
  Megaphone,
  MessageSquareQuote,
  type LucideIcon,
} from 'lucide-react'

import { GlassArt } from '@/components/light/glass-art'
import { PrismIcon } from '@/components/light/icons'
import { PhoneRail } from '@/components/prism/phone-rail'
import { Reveal } from '@/components/prism/reveal'
import { WaitlistButton } from '@/components/prism/waitlist-button'
import TrackedLink from '@/components/tracked-link'
import type { PricingOfferId } from '@/lib/pricing-model'
import { PRISM_SERVICE_GROUNDS } from '@/lib/services'

export type PricingPlan = {
  offerId: PricingOfferId
  name: string
  badge: string
  /** Who the plan is for, one sentence. */
  audience: string
  priceLabel: string
  priceSubLabel?: string
  includes: readonly string[]
  cta: { label: string; href: string }
  explore?: { label: string; href: string }
  featured?: boolean
}

export const PRICING_PLAN_ICONS: Record<PricingOfferId, LucideIcon> = {
  website: LayoutTemplate,
  content: Camera,
  ads: Megaphone,
  aeo: MessageSquareQuote,
}

/**
 * The four offers, side by side and without prices. Each opens with its own
 * room so the page reads as the same four rays as the rest of the site.
 */
export function PricingPlans({ plans }: { plans: readonly PricingPlan[] }) {
  return (
    <PhoneRail as="ul" className="md:grid md:grid-cols-2 md:gap-5 xl:grid-cols-4">
      {plans.map((plan, index) => (
        <li key={plan.offerId} className="min-w-0">
          <Reveal delay={index * 70} className="h-full">
            <article
              data-slot="card"
              data-icon-host=""
              data-glass-host=""
              className="flex h-full flex-col rounded-3xl bg-card shadow-[var(--edge-light),var(--shadow-rest)]"
            >
              <div
                className="dark relative isolate flex flex-col overflow-hidden rounded-t-3xl p-6 text-foreground"
                style={{ background: PRISM_SERVICE_GROUNDS[plan.offerId] }}
              >
                <div className="relative -mx-6 -mt-6 aspect-[5/4] md:max-xl:aspect-[16/10]">
                  <GlassArt
                    id={plan.offerId}
                    light="room"
                    turns
                    sizes="(min-width: 1280px) 320px, (min-width: 768px) 50vw, 92vw"
                    className="[mask-image:linear-gradient(#000_70%,transparent)]"
                  />
                </div>
                <h3 className="mt-auto pt-3 text-[1.75rem] font-semibold leading-none tracking-[-0.045em] [font-stretch:var(--display-width)]">
                  {plan.name}
                </h3>
                <p className="mt-3 text-pretty text-[15px] leading-snug text-foreground/80">
                  {plan.audience}
                </p>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-lg font-semibold leading-tight tracking-[-0.02em] text-foreground">
                  {plan.priceLabel}
                </p>
                {plan.priceSubLabel ? (
                  <p className="mt-1.5 text-[15px] leading-snug text-muted-foreground">
                    {plan.priceSubLabel}
                  </p>
                ) : null}

                <ul className="mt-6 space-y-2.5">
                  {plan.includes.map((item) => (
                    <li key={item} className="flex gap-2.5 text-[15px] leading-snug text-muted-foreground">
                      <PrismIcon name="check" className="size-5 shrink-0 text-foreground" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-7">
                  <WaitlistButton
                    location={`pricing offers · ${plan.name}`}
                    href={plan.cta.href}
                    label={plan.cta.label}
                    variant={plan.featured ? 'default' : 'outline'}
                    className="w-full px-3 max-[374px]:px-1 max-[374px]:text-[14px] max-[400px]:[&>svg]:hidden xl:max-2xl:px-2 xl:max-2xl:text-[14px]"
                  />
                  {plan.explore ? (
                    <TrackedLink
                      href={plan.explore.href}
                      label={plan.explore.label.toLowerCase()}
                      location={`pricing offers secondary · ${plan.name}`}
                      className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-control)] text-[15px] font-medium text-foreground transition-colors hover:bg-white/[0.06]"
                    >
                      {plan.explore.label}
                      <PrismIcon name="arrow" className="size-[18px]" />
                    </TrackedLink>
                  ) : null}
                </div>
              </div>
            </article>
          </Reveal>
        </li>
      ))}
    </PhoneRail>
  )
}

export default PricingPlans
