import type { CSSProperties } from 'react'
import { ArrowDown, ArrowRight } from 'lucide-react'

import { HomeAppCard } from '@/components/home/HomeAppCallout'
import HomeRefraction from '@/components/home/HomeRefraction'
import styles from './HomeRefraction.module.css'
import { HOMEPAGE_HERO } from '@/components/home/homepage-content'
import { BandTransition } from '@/components/prism/band-transition'
import { WaitlistButton } from '@/components/prism/waitlist-button'
import { WaitlistStatus } from '@/components/prism/waitlist-status'
import TrackedAnchor from '@/components/tracked-anchor'
import TrackedLink from '@/components/tracked-link'
import {
  PRISM_SERVICE_BANDS,
  PRISM_SERVICES,
  serviceBandTransitionName,
} from '@/lib/services'

export default function HomeHero() {
  return (
    <section
      id="homepage-hero"
      aria-labelledby="home-hero-title"
      className={`${styles.hero} relative isolate overflow-hidden pt-[var(--prism-header-height,64px)]`}
    >
      <div className="prism-container">
        <div className="relative lg:flex lg:min-h-[min(43vw,37rem)] lg:items-center">
          <div className="relative z-10 flex flex-col items-center pt-4 text-center sm:pt-10 lg:items-start lg:py-10 lg:text-left">
            <WaitlistStatus className="min-h-11 max-[360px]:gap-1.5 max-[360px]:px-2 max-[360px]:text-[11px]" />

            <h1 id="home-hero-title" className="text-hero mt-5 lg:mt-7">
              <span className="text-gradient block whitespace-nowrap">
                {HOMEPAGE_HERO.titleLead}
              </span>{' '}
              <span
                className={`${styles.accent} prism-glint mx-auto block w-fit whitespace-nowrap lg:mx-0`}
              >
                {HOMEPAGE_HERO.titleAccent}
              </span>
            </h1>

            <p className="text-lead mt-3 max-w-[36ch] lg:max-w-[37ch] text-balance text-muted-foreground lg:mt-5">
              {HOMEPAGE_HERO.subheading}
            </p>

            <div className="mt-5 flex w-full flex-col items-center gap-1 sm:w-auto sm:flex-row sm:gap-4 lg:mt-8">
              <WaitlistButton
                label={HOMEPAGE_HERO.primaryCta.label}
                location="homepage hero"
                size="xl"
                className="w-full sm:w-auto shadow-[0_0_32px_oklch(0.75_0.08_260/16%)]"
              />
              <TrackedAnchor
                href={HOMEPAGE_HERO.secondaryCta.href}
                label="see the work"
                location="homepage hero"
                className="group/work inline-flex min-h-12 items-center gap-2 rounded-full px-3 text-[15px] font-medium text-foreground/85 transition-colors duration-(--dur-ui) hover:text-foreground focus-visible:outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                {HOMEPAGE_HERO.secondaryCta.label}
                <ArrowDown
                  aria-hidden="true"
                  className="size-4 transition-transform duration-(--dur-ui) ease-(--ease-out) group-hover/work:translate-y-0.5"
                />
              </TrackedAnchor>
            </div>
            <HomeAppCard />
          </div>
          <HomeRefraction />
        </div>

        <nav aria-label="Services" className="relative pb-2 lg:pb-4">
          <ul className="grid grid-cols-2 gap-x-4 sm:grid-cols-4 sm:gap-x-6 lg:gap-x-10">
            {PRISM_SERVICES.map((service) => (
              <li key={service.id}>
                <TrackedLink
                  href={service.href}
                  label={service.name}
                  data-wavelength={service.id}
                  location="homepage hero services"
                  style={
                    {
                      '--band': PRISM_SERVICE_BANDS[service.id],
                    } as CSSProperties
                  }
                  className="group/service relative flex min-h-12 items-center gap-2 border-t border-white/15 text-sm font-medium transition-colors hover:bg-white/[0.025] focus-visible:outline-2 focus-visible:outline-ring sm:min-h-16 lg:text-base"
                >
                  <BandTransition name={serviceBandTransitionName(service.id)}>
                    <span
                      aria-hidden="true"
                      className="absolute -top-px left-0 h-0.5 w-full origin-left scale-x-[0.14] bg-[var(--band)] motion-safe:transition-transform motion-safe:duration-(--dur-enter) motion-safe:ease-(--ease-out) group-hover/service:scale-x-100 group-focus-visible/service:scale-x-100"
                    />
                  </BandTransition>
                  {service.name}
                  {service.id === 'aeo' && (
                    <span className="text-sm font-normal text-muted-foreground max-[375px]:sr-only">
                      AI search
                    </span>
                  )}
                  <ArrowRight
                    aria-hidden="true"
                    className="ml-auto mr-1 size-4 shrink-0 text-muted-foreground transition-transform duration-(--dur-ui) group-hover/service:translate-x-1 group-hover/service:text-foreground"
                  />
                </TrackedLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  )
}
