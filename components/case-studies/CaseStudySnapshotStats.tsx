import { BadgeCheck } from 'lucide-react'

import HomeCountUp from '@/components/home/HomeCountUp'
import type { CaseStudyResultMetric } from '@/lib/case-study-data'
import { cn } from '@/lib/utils'

export type SnapshotFact = {
  label: string
  value: string
  detail?: string
  /** Render the value at number scale (counts like "6"). */
  numeric?: boolean
}

type CaseStudySnapshotStatsProps = {
  /** Verified, source-attributed metric. Never pass an estimate. */
  metric?: CaseStudyResultMetric
  facts: SnapshotFact[]
  className?: string
  ariaLabel?: string
}

/**
 * The stats band under a case study hero. A verified metric (value, label,
 * source, window) leads when one exists; otherwise the band shows delivered
 * work facts that already live in the data. It never shows estimates.
 */
export default function CaseStudySnapshotStats({
  metric,
  facts,
  className,
  ariaLabel = 'Project snapshot',
}: CaseStudySnapshotStatsProps) {
  const cells = facts.slice(0, metric ? 3 : 4)
  if (!metric && cells.length === 0) return null

  // Facts sit two-up on small screens; an odd last fact spans the row so the
  // hairline grid never shows an empty cell.
  const oddTail = cells.length % 2 === 1

  return (
    <section aria-label={ariaLabel} className={cn('relative pb-4 pt-6 sm:pt-10', className)}>
      <div className="prism-container">
        <dl
          className={cn(
            'grid grid-cols-2 gap-x-8 gap-y-10',
            metric
              ? 'lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))]'
              : cells.length >= 4
                ? 'lg:grid-cols-4'
                : cells.length === 3
                  ? 'lg:grid-cols-3'
                  : '',
          )}
        >
          {metric ? (
            <div className="relative col-span-2 lg:col-span-1">
              <dt className="text-base font-medium text-muted-foreground">Verified result</dt>
              <dd className="mt-4">
                <HomeCountUp
                  value={metric.value}
                  className="text-6xl font-semibold leading-none tracking-[-0.055em] text-foreground [font-stretch:var(--display-width)] sm:text-8xl"
                />
              </dd>
              <dd className="mt-4 max-w-[34ch] text-base leading-snug text-muted-foreground">
                {metric.label}
              </dd>
              <dd className="mt-1.5 max-w-[44ch] text-[15px] leading-relaxed text-muted-foreground">
                {metric.detail}
              </dd>
              {metric.sourceName || metric.dateRange ? (
                <dd className="mt-4 flex items-start gap-2 text-[13px] leading-5 text-subtle">
                  <BadgeCheck aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                  <span>
                    {[metric.sourceName, metric.dateRange].filter(Boolean).join(', ')}
                  </span>
                </dd>
              ) : null}
            </div>
          ) : null}

          {cells.map((fact, index) => (
            <div
              key={fact.label}
              className={cn(
                'flex flex-col',
                oddTail && index === cells.length - 1 && 'col-span-2 lg:col-span-1',
              )}
            >
              <dt className="text-base font-medium text-muted-foreground">{fact.label}</dt>
              <dd
                className={cn(
                  'mt-2.5 text-foreground',
                  fact.numeric
                    ? 'text-4xl font-semibold tracking-[-0.045em] sm:text-5xl'
                    : 'text-lg font-semibold leading-snug tracking-[-0.02em]',
                )}
              >
                {fact.value}
              </dd>
              {fact.detail ? (
                <dd className="mt-2 text-[13px] leading-5 text-muted-foreground">
                  {fact.detail}
                </dd>
              ) : null}
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
