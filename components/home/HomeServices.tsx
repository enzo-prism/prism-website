import type { CSSProperties } from 'react'

import styles from './service-stage.module.css'
import { HOMEPAGE_SERVICES } from '@/components/home/homepage-content'
import { ServiceList } from '@/components/home/service-list'
import { SERVICE_STAGES } from '@/components/home/service-stage'
import { PrismIcon } from '@/components/light/icons'
import { Section, SectionHeader } from '@/components/prism/section'
import TrackedLink from '@/components/tracked-link'
import {
  PRISM_SERVICES,
  PRISM_SERVICE_BANDS,
  PRISM_SERVICE_GROUNDS,
} from '@/lib/services'

const LOCATION = 'homepage services'

/**
 * The four services as four big names. On desktop they share one stage and
 * the picture follows the pointer or the keyboard; on phones each one is a
 * card in its own room, in one swipe row.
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

      <ServiceList
        className={styles.list}
        itemClassName={styles.item}
        rows={PRISM_SERVICES.map((service) => {
          const Stage = SERVICE_STAGES[service.id]
          return {
            id: service.id,
            node: (
              <div
                data-home-service-card=""
                data-icon-host=""
                data-service-band={service.id}
                style={
                  {
                    '--band': PRISM_SERVICE_BANDS[service.id],
                    '--ground': PRISM_SERVICE_GROUNDS[service.id],
                  } as CSSProperties
                }
                className={styles.row}
              >
                <div className={styles.rowCopy}>
                  <PrismIcon
                    name={service.id}
                    lit="var(--band)"
                    className={styles.rowIcon}
                  />
                  <div className="min-w-0">
                    <h3 className={styles.name}>
                      <TrackedLink
                        href={service.href}
                        label={service.name}
                        location={LOCATION}
                        className={styles.rowLink}
                      >
                        {service.name}
                      </TrackedLink>
                    </h3>
                    <p className={styles.blurb}>{service.description}</p>
                  </div>
                </div>
                <div aria-hidden="true" className={styles.stage}>
                  <Stage />
                </div>
              </div>
            ),
          }
        })}
      />
    </Section>
  )
}
