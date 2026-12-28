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

/** People one dot stands for, and how many dots stack in a column. */
const PEOPLE_PER_DOT = 10
const DOT_ROWS = 12

/**
 * A count of people, drawn as the people: a round-capped dash of no length is
 * a dot, so the whole crowd is one short path.
 */
function Crowd({ people }: { people: number }) {
  const dots = Math.round(people / PEOPLE_PER_DOT)
  const columns = Math.ceil(dots / DOT_ROWS)
  const rows = Array.from({ length: DOT_ROWS }, (_, row) => {
    const across = Math.floor((dots - row - 1) / DOT_ROWS)
    return `M.5 ${row + 0.5}h${across + 0.01}`
  })
  return (
    <svg viewBox={`0 0 ${columns} ${DOT_ROWS}`} className={styles.crowd}>
      <linearGradient id="crowd-light" gradientUnits="userSpaceOnUse" x2={columns}>
        {['red', 'orange', 'yellow', 'green', 'blue', 'violet'].map((band, index) => (
          <stop
            key={band}
            offset={index / 5}
            style={{ stopColor: `var(--spectrum-${band})` }}
          />
        ))}
      </linearGradient>
      <path
        d={rows.join('')}
        stroke="url(#crowd-light)"
        strokeWidth="0.6"
        strokeLinecap="round"
        strokeDasharray="0 1"
      />
    </svg>
  )
}

/**
 * Verified results, one line each. A year-over-year change is drawn to scale:
 * last year in ink, the growth in light. New users are drawn one dot for every
 * ten people. Every value resolves from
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
                  ) : (
                    <Crowd people={Number(stat.value.replace(/\D/g, ''))} />
                  )}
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
