import type { CSSProperties } from 'react'
import type { LucideIcon } from 'lucide-react'

import styles from './service-room.module.css'
import { Section, SectionHeader } from '@/components/prism/section'
import { PRISM_SERVICE_BANDS, type PrismServiceId } from '@/lib/services'

export type ServiceStep = {
  title: string
  body: string
  icon?: LucideIcon
  /** Short timing or phase label, e.g. "First". */
  detail?: string
}

type ServiceStepsProps = {
  idPrefix: string
  eyebrow?: string
  title: string
  description?: string
  steps: readonly ServiceStep[]
  /** The ray that runs down the steps. Defaults to the full spectrum. */
  band?: PrismServiceId
  className?: string
  children?: React.ReactNode
}

/**
 * "How it works": the headline holds still on wide screens while a ray runs
 * down the steps and lights each one as it scrolls into place.
 */
export function ServiceSteps({
  idPrefix,
  eyebrow,
  title,
  description,
  steps,
  band,
  className,
  children,
}: ServiceStepsProps) {
  const headingId = `${idPrefix}-steps-title`

  return (
    <Section aria-labelledby={headingId} className={className}>
      <div className="grid gap-9 md:gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20">
        <div className="lg:sticky lg:top-[calc(var(--prism-header-height,64px)+4rem)] lg:self-start">
          <SectionHeader
            id={headingId}
            eyebrow={eyebrow}
            title={title}
            description={description}
            titleClassName="max-w-[12ch]"
          />
          {children ? <div className="mt-6">{children}</div> : null}
        </div>

        <ol
          className={styles.steps}
          style={
            {
              '--band': band
                ? PRISM_SERVICE_BANDS[band]
                : 'var(--spectrum-blue)',
            } as CSSProperties
          }
        >
          {steps.map((step) => (
            <li key={step.title} className={styles.step}>
              <span aria-hidden="true" className={styles.dot} />
              <h3 className="text-[1.5rem] font-semibold leading-[1.1] tracking-[-0.035em] text-foreground sm:text-[2.25rem]">
                {step.title}
              </h3>
              <p className="mt-2 max-w-[44ch] sm:mt-3 text-pretty text-[17px] leading-relaxed text-muted-foreground">
                {step.body}
              </p>
              {step.detail ? (
                <p className="mt-2 text-[15px] text-subtle sm:mt-3">{step.detail}</p>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </Section>
  )
}

export default ServiceSteps
