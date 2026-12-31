import styles from './home.module.css'
import { LOOKS } from './stories/looks'
import Showreel from './Showreel'
import {
  HOMEPAGE_HERO,
  HOMEPAGE_CASE_STUDIES,
} from '@/components/home/homepage-content'
import { PrismIcon } from '@/components/light/icons'
import { HERO_PORTRAIT } from '@/components/light/light-frames'
import { LightScene } from '@/components/light/light-scene'
import { LightStill } from '@/components/light/light-still'
import { WaitlistButton } from '@/components/prism/waitlist-button'
import { WaitlistStatus } from '@/components/prism/waitlist-status'
import TrackedLink from '@/components/tracked-link'

/**
 * The promise, in a room with one prism and one sunbeam. The picture is a
 * finished still in the server HTML; LightScene lets the visitor move the light and fold the seven plates.
 */
export default function HomeHero() {
  const [first, ...lead] = HOMEPAGE_HERO.titleLead.split(' ')
  const [into, ...accent] = HOMEPAGE_HERO.titleAccent.split(' ')
  return (
    <section
      id="homepage-hero"
      aria-labelledby="home-hero-title"
      className={styles.hero}
    >
      <div className={styles.light} aria-hidden="true">
        <LightStill
          portrait={HERO_PORTRAIT}
          time="day"
          priority
          className="dark:hidden"
        />
        <LightStill
          portrait={HERO_PORTRAIT}
          time="night"
          className="hidden dark:block"
        />
        <LightScene />
      </div>

      <div className={`prism-container ${styles.heroInner}`}>
        <div className={styles.heroCopy}>
          <WaitlistStatus className="min-h-11" />
          <h1
            id="home-hero-title"
            className={`text-hero mt-2 sm:mt-6 ${styles.heroTitle}`}
          >
            <span className={styles.headlineRow}>
              <span>{first}</span> <span>{lead.join(' ')}</span>
            </span>{' '}
            <span className={styles.headlineRow}>
              {into} <em>{accent.join(' ')}</em>
            </span>
          </h1>
          <p className="text-lead mt-4 max-w-[32ch] text-balance text-muted-foreground sm:mt-6">
            {HOMEPAGE_HERO.subheading}
          </p>
          <div className={styles.actions}>
            <WaitlistButton
              label={HOMEPAGE_HERO.primaryCta.label}
              location="homepage hero"
              size="xl"
              className="max-md:w-full"
            />
            <Showreel
              projects={HOMEPAGE_CASE_STUDIES.stories.map(
                ({ slug, company, location, desktopImage, mobileImage }) => ({
                  slug,
                  company,
                  location,
                  desktopImage,
                  mobileImage,
                  glow: LOOKS[slug].glow,
                }),
              )}
            />
            <TrackedLink
              href={HOMEPAGE_HERO.secondaryCta.href}
              label="see the work"
              location="homepage hero"
              className="group/work inline-flex min-h-13 items-center gap-2 rounded-[var(--radius-control)] px-2 text-base max-md:text-sm max-md:justify-center font-medium text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              {HOMEPAGE_HERO.secondaryCta.label}
              <PrismIcon
                name="arrowDown"
                className="size-5 transition-transform duration-(--dur-ui) ease-(--ease-out) group-hover/work:translate-y-0.5"
              />
            </TrackedLink>
          </div>
        </div>
        <div hidden data-light-control="" className={styles.dial}>
          <button type="button" data-fold-glass="" className={styles.fold}>
            <span aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
            <span data-fold-label="">Fold glass</span>
          </button>
          <label>
            Move the light
            <input
              type="range"
              min="0"
              max="100"
              defaultValue="50"
              className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            />
          </label>
        </div>
      </div>
    </section>
  )
}
