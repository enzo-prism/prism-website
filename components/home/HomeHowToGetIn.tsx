import styles from './home.module.css'
import { HOMEPAGE_HOW_IT_WORKS } from '@/components/home/homepage-content'
import { PrismIcon } from '@/components/light/icons'
import { Reveal } from '@/components/prism/reveal'
import { Section, SectionHeader, SplitTitle } from '@/components/prism/section'
import { WaitlistButton } from '@/components/prism/waitlist-button'

const STEP_ICONS = ['apply', 'review', 'build'] as const

export default function HomeHowToGetIn() {
  return (
    <Section id="how-it-works" aria-labelledby="home-how-title">
      <div className="flex flex-col gap-6 md:gap-8 lg:flex-row lg:items-end lg:justify-between">
        <SectionHeader
          id="home-how-title"
          title={<SplitTitle text={HOMEPAGE_HOW_IT_WORKS.title} />}
          titleClassName="max-w-none"
        />
        <WaitlistButton location="homepage how it works" size="xl" className="w-full md:w-fit" />
      </div>

      <ol className={styles.steps}>
        {HOMEPAGE_HOW_IT_WORKS.steps.map((step, index) => (
          <Reveal as="li" key={step.title} delay={index * 110}>
            <div data-home-step="" data-icon-host="" className={styles.step}>
              <PrismIcon name={STEP_ICONS[index]} className={styles.stepIcon} strokeWidth={1.1} />
              <h3 className="text-heading">{step.title}</h3>
              <p className="mt-1 max-w-[30ch] text-pretty text-base sm:mt-2 sm:text-[17px] leading-relaxed text-muted-foreground">
                {step.body}
              </p>
            </div>
          </Reveal>
        ))}
      </ol>
    </Section>
  )
}
