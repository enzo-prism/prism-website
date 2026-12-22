import type { CSSProperties } from 'react'
import Image from 'next/image'

import styles from './home.module.css'
import HomeCountUp from '@/components/home/HomeCountUp'
import { HOMEPAGE_NUMBERS } from '@/components/home/homepage-content'
import { PrismIcon } from '@/components/light/icons'
import { Reveal } from '@/components/prism/reveal'
import { Section, SectionHeader } from '@/components/prism/section'
import Link from '@/components/intent-link'
import { CASE_STUDIES } from '@/lib/case-study-data'
import { FORMER_CLIENT_SLUGS } from '@/lib/former-clients'
import { cn } from '@/lib/utils'

const formerSlugs = new Set<string>(FORMER_CLIENT_SLUGS)
/** Every published client site has a capture named after its slug. */
const SITE_STILLS = CASE_STUDIES.filter(
  (study) => !formerSlugs.has(study.slug),
).slice(0, 9)

/** "+27%" as 0.27; anything that is not a verified change has no bar. */
function change(value: string) {
  const match = /^\+(\d+(?:\.\d+)?)%$/.exec(value)
  return match ? Number(match[1]) / 100 : null
}

/**
 * Verified results, one line each. A year-over-year change is drawn to scale:
 * last year in ink, the growth in light. Every value resolves from
 * lib/proof-metrics.ts or a verified case-study metric.
 */
export default function HomeNumbers() {
  return (
    <Section id="numbers" aria-labelledby="home-numbers-title">
      <SectionHeader
        id="home-numbers-title"
        title={HOMEPAGE_NUMBERS.title}
        description={HOMEPAGE_NUMBERS.description}
        titleClassName="max-w-none"
      />

      <ul className={cn('mt-7 sm:mt-16', styles.stats)}>
        {HOMEPAGE_NUMBERS.stats.map((stat, index) => {
          const growth = change(stat.value)
          return (
            <Reveal as="li" key={stat.label} className="min-w-0">
              <Link href={stat.href} data-home-stat="" className={styles.stat}>
                <HomeCountUp value={stat.value} className={styles.statValue} />
                <span className={styles.statProof} aria-hidden="true">
                  {growth !== null ? (
                    <span
                      className={styles.bar}
                      style={{ '--growth': growth } as CSSProperties}
                    >
                      <span className={styles.barBase} />
                      <span className={styles.barLight} />
                    </span>
                  ) : index === HOMEPAGE_NUMBERS.stats.length - 1 ? (
                    <span className={styles.stills}>
                      {SITE_STILLS.map((study) => (
                        <Image
                          key={study.slug}
                          src={`/case-studies/${study.slug}-home-desktop.jpg`}
                          alt=""
                          width={160}
                          height={100}
                          sizes="96px"
                        />
                      ))}
                    </span>
                  ) : null}
                </span>
                <span className={styles.statText}>
                  <span className="text-[15px] font-medium leading-snug sm:text-[17px]">
                    {stat.label}
                  </span>{' '}
                  <span className="text-[13px] text-subtle sm:text-[15px]">{stat.source}</span>
                </span>
                <PrismIcon name="arrow" className={styles.statArrow} />
              </Link>
            </Reveal>
          )
        })}
      </ul>

      <details className="group/sources mt-4">
        <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-[15px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
          Sources and method
          <PrismIcon
            name="arrowDown"
            className="size-4 transition-transform duration-(--dur-ui) group-open/sources:rotate-180"
          />
        </summary>
        <p className="mt-1 max-w-[74ch] text-pretty text-[15px] leading-relaxed text-muted-foreground">
          {HOMEPAGE_NUMBERS.note}
        </p>
      </details>
    </Section>
  )
}
