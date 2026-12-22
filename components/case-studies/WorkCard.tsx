import Image from 'next/image'

import styles from './work-card.module.css'
import Link from '@/components/intent-link'
import { PrismIcon } from '@/components/light/icons'
import type { CaseStudyResultMetric } from '@/lib/case-study-data'
import { cn } from '@/lib/utils'

export type WorkCardProps = {
  slug: string
  client: string
  industry: string
  location: string
  description?: string
  screenshotSrc?: string
  /** The client's phone site: compact tiles show it below 640px. */
  mobileScreenshotSrc?: string
  host?: string
  /** Verified, source-attributed metric. Only pass published values. */
  metric?: CaseStudyResultMetric
  hasExplainerVideo?: boolean
  /** Wide card (spans two columns at lg) for studies with a verified metric. */
  featured?: boolean
  /**
   * Below 640px, render the half-width gallery tile: tighter stage, smaller
   * chrome and title, industry only. Featured cards keep the full layout.
   */
  compactOnMobile?: boolean
  /** The last tile of an odd row spans both phone columns: load it larger. */
  spansRowOnMobile?: boolean
  headingLevel?: 'h2' | 'h3'
  className?: string
}

/**
 * Gallery card for the Work section: the client's own homepage fills the
 * card, and pointing at it lifts the page and throws a spectrum under it.
 * Then the client, what they do, and the verified metric when one exists.
 */
export function WorkCard({
  slug,
  client,
  industry,
  location,
  description,
  screenshotSrc,
  mobileScreenshotSrc,
  metric,
  hasExplainerVideo = false,
  featured = false,
  compactOnMobile = false,
  spansRowOnMobile = false,
  headingLevel: Heading = 'h3',
  className,
}: WorkCardProps) {
  const compact = compactOnMobile && !featured
  // A tile that spans the row is wide enough for the desktop page.
  const phoneShot = compact && !spansRowOnMobile ? mobileScreenshotSrc : undefined
  const place = [industry, location].filter(Boolean).join(', ')

  return (
    <Link
      href={`/case-studies/${slug}`}
      data-icon-host=""
      className={cn(
        'caustic lift group/work flex h-full flex-col rounded-3xl bg-card text-card-foreground shadow-[var(--edge-light),var(--shadow-rest)] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring',
        className,
      )}
    >
      <div
        className={styles.window}
        data-featured={featured}
        data-phone={phoneShot ? '' : undefined}
      >
        {phoneShot ? (
          <Image
            src={phoneShot}
            alt={`${client} website on a phone, built by Prism`}
            width={780}
            height={1688}
            sizes="46vw"
            className={cn(styles.shot, styles.phoneShot)}
          />
        ) : null}
        {screenshotSrc ? (
          <Image
            src={screenshotSrc}
            alt={`${client} website built by Prism`}
            width={2880}
            height={1800}
            sizes={
              featured
                ? '(min-width: 1024px) 800px, 92vw'
                : compact && !spansRowOnMobile
                  ? '(min-width: 1024px) 400px, 46vw'
                  : '(min-width: 1024px) 400px, 92vw'
            }
            className={styles.shot}
          />
        ) : null}
        {hasExplainerVideo ? (
          <span className={cn('dark', styles.film)}>
            <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3 fill-current">
              <path d="M2.5 1.2v9.6L10.6 6z" />
            </svg>
            <span className={cn(compact && 'max-sm:sr-only')}>Film</span>
          </span>
        ) : null}
      </div>

      <div
        className={cn(
          'flex flex-1 flex-col gap-5 p-5 sm:p-6',
          compact && 'max-sm:gap-3 max-sm:p-3.5',
          featured && 'md:flex-row md:items-end md:justify-between md:gap-10',
        )}
      >
        <div className="min-w-0">
          <Heading
            className={cn(
              'text-xl font-semibold leading-tight tracking-[-0.03em] text-foreground sm:text-[1.375rem]',
              compact && 'max-sm:text-[17px]',
              featured && 'sm:text-[1.75rem]',
            )}
          >
            {client}
          </Heading>
          <p className="mt-1.5 text-[15px] leading-snug text-muted-foreground">
            <span className={cn(compact && 'sm:hidden')}>
              {compact ? industry : null}
            </span>
            <span className={cn(compact && 'max-sm:hidden')}>{place}</span>
          </p>
          {featured && description ? (
            <p className="mt-4 max-w-[46ch] text-pretty text-base leading-relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>

        {metric ? (
          <div className={cn('mt-auto', featured && 'md:mt-0 md:max-w-[17rem] md:shrink-0')}>
            <p
              className={cn(
                'font-semibold leading-none tracking-[-0.05em] text-foreground [font-stretch:var(--display-width)]',
                featured ? 'text-5xl sm:text-6xl' : 'text-3xl sm:text-4xl',
              )}
            >
              {metric.value}
            </p>
            <p className="mt-2 max-w-[30ch] text-[15px] leading-snug text-muted-foreground">
              {metric.label}
            </p>
            {metric.sourceName ? (
              <p
                className={cn(
                  'mt-1.5 text-[13px] leading-snug text-subtle',
                  compact && 'max-sm:hidden',
                )}
              >
                {[metric.sourceName, metric.dateRange].filter(Boolean).join(', ')}
              </p>
            ) : null}
          </div>
        ) : (
          <PrismIcon
            name="arrow"
            className={cn('mt-auto size-6 text-foreground', compact && 'max-sm:hidden')}
          />
        )}
      </div>
    </Link>
  )
}

export default WorkCard
