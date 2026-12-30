import styles from './home.module.css'
import { HOMEPAGE_FINAL_CTA } from '@/components/home/homepage-content'
import { LightStill } from '@/components/light/light-still'
import { WaitlistButton } from '@/components/prism/waitlist-button'
import WaitlistIntakeMonth from '@/components/waitlist/WaitlistIntakeMonth'
import { CAPACITY_MESSAGE } from '@/lib/waitlist'

/**
 * The close. The hero's room again, and the motto proves itself: "impossible
 * is temporary." loses its first two letters, "possible" is what stays, fills
 * with light as the room goes dark, and makes way for the invitation. Browsers
 * without scroll timelines, and reduced motion, open on the night frame.
 */
export default function HomeFinale() {
  return (
    <section
      aria-labelledby="home-finale-title"
      data-night=""
      data-night-from="0.38"
      className={`dark ${styles.finale}`}
    >
      <div className={styles.finaleStage}>
        <div className={styles.light} aria-hidden="true">
          <LightStill time="night" sync />
          <div className={styles.finaleDay}>
            <LightStill time="day" sync />
          </div>
        </div>
        <p className={`text-hero ${styles.finaleLine}`} aria-hidden="true">
          <span className="block whitespace-nowrap">
            <span className={styles.finaleIm}>im</span>
            <span className={styles.finalePossible}>possible</span>
            <span className={styles.finaleRest}> is</span>
          </span>
          <span className={`block ${styles.finaleRest}`}>temporary.</span>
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
