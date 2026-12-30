import type { CSSProperties } from 'react'

import styles from './home-services.module.css'
import { HOMEPAGE_SERVICES } from '@/components/home/homepage-content'
import { GlassArt } from '@/components/light/glass-art'
import { PrismIcon } from '@/components/light/icons'
import { PhoneRail } from '@/components/prism/phone-rail'
import { Section, SectionHeader } from '@/components/prism/section'
import TrackedLink from '@/components/tracked-link'
import { PRISM_SERVICES, PRISM_SERVICE_BANDS } from '@/lib/services'

const LOCATION = 'homepage services'

/**
 * The four services as four glass objects, each throwing its own light. They
 * turn with the pointer, or with the scroll on a phone, where the cards are
 * one swipe row.
 */
export default function HomeServices() {
  return (
    <Section id="services" aria-labelledby="home-services-title">
      <div className="flex flex-col gap-3 sm:gap-5 md:flex-row md:items-end md:justify-between">
        <SectionHeader
          id="home-services-title"
          title={HOMEPAGE_SERVICES.title}
          description={HOMEPAGE_SERVICES.description}
          titleClassName="max-w-none"
        />
        <TrackedLink
          href="/services"
          label={HOMEPAGE_SERVICES.allServices}
          location={LOCATION}
          className="ray-link group/all mb-1 inline-flex min-h-11 w-fit items-center gap-2 text-base font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          {HOMEPAGE_SERVICES.allServices}
          <PrismIcon
            name="arrow"
            className="size-5 transition-transform duration-(--dur-ui) group-hover/all:translate-x-1"
          />
        </TrackedLink>
      </div>

      <PhoneRail as="ol" className={styles.list}>
        {PRISM_SERVICES.map((service) => (
          <li key={service.id} className={styles.item}>
            <div
              data-home-service-card=""
              data-glass-host=""
              data-icon-host=""
              data-service-band={service.id}
              style={{ '--band': PRISM_SERVICE_BANDS[service.id] } as CSSProperties}
              className={`caustic ${styles.card}`}
            >
              <div className={styles.stage}>
                <GlassArt
                  id={service.id}
                  turns
                  sizes="(min-width: 1280px) 660px, (min-width: 768px) 56vw, (min-width: 450px) 490px, 112vw"
                  position="73% 49%"
                  className={styles.art}
                />
              </div>
              <div className={styles.copy}>
                <h3 className={styles.name}>
                  <TrackedLink
                    href={service.href}
                    label={service.name}
                    location={LOCATION}
                    className={styles.link}
                  >
                    {service.name}
                  </TrackedLink>
                </h3>
                <p className={styles.blurb}>{service.homeTitle}</p>
              </div>
              <span aria-hidden="true" className={styles.go}>
                <PrismIcon name="arrow" className="size-5" />
              </span>
            </div>
          </li>
        ))}
      </PhoneRail>
    </Section>
  )
}
