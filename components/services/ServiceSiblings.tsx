import type { CSSProperties } from 'react'
import Link from '@/components/intent-link'

import { GlassArt } from '@/components/light/glass-art'
import { PrismIcon } from '@/components/light/icons'
import { PhoneRail } from '@/components/prism/phone-rail'
import { Reveal } from '@/components/prism/reveal'
import { Section, SectionHeader } from '@/components/prism/section'
import {
  PRISM_SERVICE_BANDS,
  PRISM_SERVICE_GROUNDS,
  PRISM_SERVICES,
  toServiceCardTitle,
  type PrismServiceId,
} from '@/lib/services'

const SIBLING_DESCRIPTIONS: Record<PrismServiceId, string> = {
  website:
    'A sharp website is the base. Pair it with content, ads, or AEO to bring the right buyers to it.',
  aeo: 'AI engines cite clear sites and consistent stories. Pair AEO with websites, content, or ads.',
  content:
    'Turn attention into booked inquiries. Pair Content with a sharp site, tracked ads, or AEO.',
  ads: 'Clearer landing pages and real proof lower ad costs. Pair Ads with websites, content, or AEO.',
}

/**
 * Cross-links at the end of each service page: the other three rays, each in
 * its own room. The current service is left out.
 */
export function ServiceSiblings({ current }: { current: PrismServiceId }) {
  const siblings = PRISM_SERVICES.filter((service) => service.id !== current)

  return (
    <Section aria-labelledby="service-siblings-title">
      <SectionHeader
        id="service-siblings-title"
        title="also from Prism."
        description={SIBLING_DESCRIPTIONS[current]}
      />
      <PhoneRail
        as="ul"
        wrapperClassName="mt-7 md:mt-12"
        className="gap-5 md:grid md:grid-cols-3"
      >
        {siblings.map((service, index) => (
          <Reveal as="li" key={service.id} delay={index * 80} className="flex">
            <article
              data-icon-host=""
              data-glass-host=""
              className="dark caustic lift relative isolate flex w-full flex-col rounded-3xl text-foreground"
              style={
                {
                  background: PRISM_SERVICE_GROUNDS[service.id],
                } as CSSProperties
              }
            >
              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <PrismIcon
                  name={service.id}
                  lit={PRISM_SERVICE_BANDS[service.id]}
                  className="size-9"
                />
                <h3 className="mt-6 text-[2rem] font-semibold leading-none md:text-[1.75rem] tracking-[-0.04em]">
                  <Link
                    href={service.href}
                    className="after:absolute after:inset-0 after:z-10 after:rounded-3xl after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-ring"
                  >
                    {service.name}
                  </Link>
                </h3>
                <p className="mt-3 text-pretty text-base leading-relaxed text-foreground/80">
                  {toServiceCardTitle(service.homeTitle)}
                </p>
                <span
                  aria-hidden="true"
                  className="mt-auto inline-flex items-center gap-2 pt-6 text-base font-medium"
                >
                  {service.homeCta}
                  <PrismIcon name="arrow" className="size-5" />
                </span>
              </div>
              <div className="relative aspect-[5/4]">
                <GlassArt
                  id={service.id}
                  light="room"
                  turns
                  sizes="(min-width: 768px) 420px, 92vw"
                  className="rounded-b-3xl [mask-image:linear-gradient(transparent,#000_26%)]"
                />
              </div>
            </article>
          </Reveal>
        ))}
      </PhoneRail>
    </Section>
  )
}

export default ServiceSiblings
