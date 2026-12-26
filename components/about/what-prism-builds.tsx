import { ArrowRight } from 'lucide-react'

import { PrismIcon } from '@/components/light/icons'
import { Reveal } from '@/components/prism/reveal'
import { Section, SectionHeader } from '@/components/prism/section'
import TrackedLink from '@/components/tracked-link'
import { PRISM_SERVICE_BANDS, PRISM_SERVICES } from '@/lib/services'

// Lowercase house headings, but acronyms (AEO) keep their capitals.
const toHeadingName = (name: string) =>
  /^[A-Z]{2,}$/.test(name) ? name : name.toLowerCase()

export function WhatPrismBuilds() {
  return (
    <Section aria-labelledby="what-prism-builds-title">
      <div className="grid gap-8 sm:gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
        <SectionHeader
          id="what-prism-builds-title"
          title="the tools will change. the job won’t."
          description="The people we work with already built something their customers love. Our job is to help more of the right people discover it, then make it easy to choose. Today we do that four ways."
        />

        <ul className="border-t border-white/[0.08]">
          {PRISM_SERVICES.map((service, index) => {
            return (
              <Reveal as="li" key={service.id} delay={index * 80} className="border-b border-white/[0.08]">
                <TrackedLink
                  href={service.href}
                  label={service.homeCta}
                  location="about what prism builds"
                  className="group/service flex items-center gap-5 rounded-xl py-6 outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:gap-6 sm:py-7"
                >
                  <PrismIcon
                    name={service.id}
                    lit={PRISM_SERVICE_BANDS[service.id]}
                    className="size-9 shrink-0 text-foreground"
                  />
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="text-heading text-foreground">{toHeadingName(service.name)}</span>
                    <span className="text-pretty text-[15px] leading-6 text-muted-foreground">
                      {service.homeTitle}
                    </span>
                  </span>
                  <ArrowRight
                    aria-hidden="true"
                    className="size-5 shrink-0 text-muted-foreground transition-[color,transform] duration-200 group-hover/service:translate-x-0.5 group-hover/service:text-foreground"
                  />
                </TrackedLink>
              </Reveal>
            )
          })}
        </ul>
      </div>
    </Section>
  )
}

export default WhatPrismBuilds
