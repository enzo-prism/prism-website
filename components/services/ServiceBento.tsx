import type { CSSProperties, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

import { PhoneRail } from '@/components/prism/phone-rail'
import { Reveal } from '@/components/prism/reveal'
import { Section, SectionHeader } from '@/components/prism/section'
import { SpotlightCard } from '@/components/prism/spotlight-card'
import {
  PRISM_SERVICE_BANDS,
  PRISM_SERVICE_GROUNDS,
  type PrismServiceId,
} from '@/lib/services'
import { cn } from '@/lib/utils'

export type ServiceBentoItem = {
  title: string
  body: string
  icon: LucideIcon
  /** Grid span classes on the 6-column desktop grid, e.g. "md:col-span-4". */
  className?: string
  /** Decorative illustration under the copy (aria-hidden). */
  visual?: ReactNode
  /** Short bullet points under the body. */
  points?: readonly string[]
}

type ServiceBentoProps = {
  idPrefix: string
  eyebrow?: string
  title: string
  description?: string
  items: readonly ServiceBentoItem[]
  id?: string
  /** Puts the first card in the service's own room. */
  band?: PrismServiceId
}

/** "What you get" as a bento grid of SpotlightCards on a 6-column grid. */
export function ServiceBento({
  idPrefix,
  eyebrow,
  title,
  description,
  items,
  id,
  band,
}: ServiceBentoProps) {
  const headingId = `${idPrefix}-bento-title`

  const renderCard = (item: ServiceBentoItem, index: number) => {
    const Icon = item.icon
    const lead = band && index === 0
    return (
      <Reveal
        key={item.title}
        delay={(index % 3) * 70}
        className={cn('flex min-w-0 md:col-span-2', item.className)}
      >
        <SpotlightCard
          data-icon-host=""
          className={cn('flex w-full flex-col', lead && 'dark')}
          style={lead ? { background: PRISM_SERVICE_GROUNDS[band] } : undefined}
        >
          <div className="relative z-10 flex flex-col gap-3 p-6 sm:p-7">
            <Icon aria-hidden="true" className="size-8 text-foreground max-md:text-[color-mix(in_oklab,var(--band,var(--foreground))_78%,var(--foreground))]" strokeWidth={1.4} />
            <h3 className="text-heading mt-3 text-foreground">
              {item.title}
            </h3>
            <p className="max-w-[46ch] text-pretty text-base leading-relaxed text-muted-foreground">
              {item.body}
            </p>
            {item.points?.length ? (
              <ul className="mt-2 flex flex-col gap-2">
                {item.points.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-[15px] leading-6 text-muted-foreground"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-[9px] size-1 shrink-0 rounded-full bg-foreground/50"
                    />
                    {point}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          {item.visual ? (
            <div aria-hidden="true" className="relative mt-auto">
              {item.visual}
            </div>
          ) : null}
        </SpotlightCard>
      </Reveal>
    )

  }

  return (
    <Section id={id} aria-labelledby={headingId} className="scroll-mt-20">
      <Reveal>
        <SectionHeader
          id={headingId}
          eyebrow={eyebrow}
          title={title}
          description={description}
        />
      </Reveal>
      <div
        className="mt-8 flex flex-col gap-4 sm:mt-16 md:grid md:grid-cols-6"
        style={
          band ? ({ '--band': PRISM_SERVICE_BANDS[band] } as CSSProperties) : undefined
        }
      >
        {items.slice(0, 1).map((item) => renderCard(item, 0))}
        {/* Phones: the first card stands alone and the rest are one swipe row. */}
        <PhoneRail className="md:contents" wrapperClassName="min-w-0 md:contents">
          {items.slice(1).map((item, index) => renderCard(item, index + 1))}
        </PhoneRail>
      </div>
    </Section>
  )
}

export default ServiceBento
