import styles from './home.module.css'
import { HOMEPAGE_TESTIMONIALS } from '@/components/home/homepage-content'
import {
  featuredClientNote,
  railClientNotes,
  type LoveClientNote,
} from '@/components/home/love/love-wall'
import { PrismIcon } from '@/components/light/icons'
import { PhoneRail } from '@/components/prism/phone-rail'
import { Reveal } from '@/components/prism/reveal'
import { Section, SectionHeader } from '@/components/prism/section'
import TrackedLink from '@/components/tracked-link'

function Attribution({ note }: { note: LoveClientNote }) {
  return (
    <figcaption className="mt-6 text-[15px] leading-snug">
      <span className="block font-semibold">{note.name}</span>
      <span className="block text-muted-foreground">{note.role}</span>
    </figcaption>
  )
}

/**
 * #love: one client note at full size, then three more from three different
 * clients. Verbatim and still: a quote you have to chase is a quote nobody
 * reads.
 */
export default function HomeLove() {
  return (
    <Section id="love" aria-labelledby="home-love-title">
      <div className={styles.love}>
        <div className="flex flex-col items-start justify-between gap-3 md:gap-8">
          <SectionHeader
            id="home-love-title"
            title={HOMEPAGE_TESTIMONIALS.title}
            description={HOMEPAGE_TESTIMONIALS.description}
          />
          <TrackedLink
            href="/wall-of-love"
            label="see the wall of love"
            location="homepage wall of love"
            className="ray-link group/love inline-flex min-h-11 w-fit items-center gap-2 text-base font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            See the Wall of Love
            <PrismIcon
              name="arrow"
              className="size-5 transition-transform duration-(--dur-ui) group-hover/love:translate-x-1"
            />
          </TrackedLink>
        </div>

        {featuredClientNote ? (
          <Reveal>
            <figure>
              <blockquote className={styles.bigQuote}>
                <p>&ldquo;{featuredClientNote.text}&rdquo;</p>
              </blockquote>
              <Attribution note={featuredClientNote} />
            </figure>
          </Reveal>
        ) : null}
      </div>

      <PhoneRail
        as="ul"
        aria-label="Client notes"
        wrapperClassName={styles.notes}
        className={styles.notesGrid}
      >
        {railClientNotes.map((note, index) => (
          <Reveal as="li" key={note.key} delay={index * 70}>
            <figure className={styles.note}>
              <blockquote className="text-pretty text-[1.2rem] font-medium leading-[1.42] tracking-[-0.018em]">
                <p>&ldquo;{note.text}&rdquo;</p>
              </blockquote>
              <Attribution note={note} />
            </figure>
          </Reveal>
        ))}
      </PhoneRail>
    </Section>
  )
}
