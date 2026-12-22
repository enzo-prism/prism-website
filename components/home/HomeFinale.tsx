import styles from './home.module.css'
import { HOMEPAGE_FINAL_CTA } from '@/components/home/homepage-content'
import { LightStill } from '@/components/light/light-still'
import { WaitlistButton } from '@/components/prism/waitlist-button'
import WaitlistIntakeMonth from '@/components/waitlist/WaitlistIntakeMonth'
import { CAPACITY_MESSAGE } from '@/lib/waitlist'

/**
 * The close. The hero's room again, and as it scrolls the lights go out: the
 * same frame at night, with the invitation in it. Browsers without scroll
 * timelines, and reduced motion, open on the night frame.
 */
export default function HomeFinale() {
  return (
    <section
      aria-labelledby="home-finale-title"
      data-night=""
      data-night-from="0.42"
      className={`dark ${styles.finale}`}
    >
      <div className={styles.finaleStage}>
        <div className={styles.light} aria-hidden="true">
          <LightStill time="night" />
          <div className={styles.finaleDay}>
            <LightStill time="day" />
          </div>
        </div>
        <p className={`text-hero ${styles.finaleLine}`} aria-hidden="true">
          <span className="block">impossible is</span>
          <span className="block">temporary.</span>
        </p>
        <div className={`prism-container ${styles.finaleCopy}`}>
          <h2 id="home-finale-title" className="text-display max-w-[11ch]">
            {HOMEPAGE_FINAL_CTA.title}
          </h2>
          <p className="text-lead mt-5 max-w-[34ch] text-pretty text-foreground/80">
            {CAPACITY_MESSAGE.headline} {CAPACITY_MESSAGE.intakeLead}{' '}
            <WaitlistIntakeMonth />. {CAPACITY_MESSAGE.intakeTail}
          </p>
          <WaitlistButton
            location="homepage final cta"
            size="xl"
            className="mt-7 w-full sm:mt-8 md:w-fit"
          />
        </div>
      </div>
    </section>
  )
}
