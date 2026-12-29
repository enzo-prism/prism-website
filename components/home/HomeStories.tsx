import { Fragment, type CSSProperties, type ReactNode } from 'react'
import Image from 'next/image'

import styles from './home.module.css'
import { HOMEPAGE_CASE_STUDIES } from '@/components/home/homepage-content'
import type { HomepageStory } from '@/components/home/homepage-content'
import { getCaptureSize } from '@/components/home/stories/capture-sizes'
import { PrismIcon } from '@/components/light/icons'
import { SiteFilm } from '@/components/light/site-film'
import { SectionHeader } from '@/components/prism/section'
import TrackedLink from '@/components/tracked-link'
import { cn } from '@/lib/utils'

const SELLS_TO_LABEL: Record<HomepageStory['sellsTo'], string> = {
  consumers: 'Sells to consumers',
  businesses: 'Sells to businesses',
}

/** Each tile stands on a ground taken from the client's own site. */
const LOOKS: Record<
  string,
  { ground: string; glow: string; film?: string; phoneFilm?: string }
> = {
  'exquisite-dentistry': { ground: '#2a2318', glow: '#b8935a' },
  'olympic-bootworks': {
    ground: '#0f2747',
    glow: '#3f7fd0',
    film: '/case-studies/olympic-bootworks-desktop.mp4',
    phoneFilm: '/case-studies/olympic-bootworks-mobile.mp4',
  },
  'practice-transitions-institute': {
    ground: '#07323d',
    glow: '#2f8f9c',
    film: '/case-studies/practice-transitions-institute-desktop.mp4',
    phoneFilm: '/case-studies/practice-transitions-institute-mobile.mp4',
  },
  'mach-1': {
    ground: '#1c1338',
    glow: '#7a5cf0',
    film: '/case-studies/mach-1/site-film-desktop.mp4',
    phoneFilm: '/case-studies/mach-1/site-film-mobile.mp4',
  },
}

/** "chair-side" never breaks at its hyphen in a headline. */
function keepCompounds(text: string) {
  return text.split(/(\S+-\S+)/).map((part) =>
    part.includes('-') ? (
      <span key={part} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  )
}

function Frame({ host, children }: { host: string; children: ReactNode }) {
  return (
    <div className={styles.frame}>
      <div className={styles.frameBar} aria-hidden="true">
        <span>{host}</span>
      </div>
      {children}
    </div>
  )
}

function StoryMedia({ story }: { story: HomepageStory }) {
  const film = LOOKS[story.slug]?.film
  const sizes = '(min-width: 1280px) 860px, (min-width: 768px) 66vw, 92vw'
  return (
    <div className={styles.media}>
      <Frame host={story.host}>
        {film ? (
          <SiteFilm
            src={film}
            poster={`/case-studies/${story.slug}-home-desktop.jpg`}
            alt={`${story.company} website built by Prism`}
            label={`${story.company} site film`}
            width={1280}
            height={800}
            sizes={sizes}
          />
        ) : (
          // No film: the full-page capture scrolls as the next story comes up.
          <div className={styles.scroller}>
            <Image
              src={story.desktopImage}
              alt={`${story.company} website built by Prism`}
              width={getCaptureSize(story.desktopImage, 'desktop').width}
              height={getCaptureSize(story.desktopImage, 'desktop').height}
              sizes={sizes}
              className={styles.capture}
            />
          </div>
        )}
      </Frame>
      <div className={styles.phone} aria-hidden="true">
          <Image
            src={`/case-studies/${story.slug}-home-mobile.jpg`}
            alt=""
            width={600}
            height={1300}
            sizes="220px"
          />
        </div>
    </div>
  )
}

/** Below md: the client's phone site, at reading size. */
function StoryPocket({ story }: { story: HomepageStory }) {
  const film = LOOKS[story.slug]?.phoneFilm
  const poster = `/case-studies/${story.slug}-home-mobile.jpg`
  const alt = `${story.company} website on a phone`
  return (
    <div className={styles.pocket}>
      {film ? (
        <SiteFilm
          src={film}
          poster={poster}
          alt={alt}
          label={`${story.company} phone site film`}
          width={780}
          height={1688}
          sizes="272px"
          // Fills the pocket: a film taller than it would never count as on
          // screen, and touch plays it only when it is.
          className="h-full"
        />
      ) : (
        <Image src={poster} alt={alt} width={780} height={1688} sizes="272px" />
      )}
    </div>
  )
}

function StoryTile({ story }: { story: HomepageStory }) {
  const look = LOOKS[story.slug]
  return (
    <article
      data-film-host=""
      data-icon-host=""
      style={{ '--ground': look?.ground, '--glow': look?.glow } as CSSProperties}
      className={cn('dark caustic group/story', styles.tile)}
    >
      <div className={styles.tileClip}>
        <div className={styles.tileCopy}>
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 sm:gap-x-6 gap-y-1">
              <h3 className="text-[17px] font-semibold tracking-[-0.02em]">
                {story.company}
              </h3>
              <p className="text-[14px] text-muted-foreground sm:text-[15px]">
                {SELLS_TO_LABEL[story.sellsTo]}
              </p>
            </div>
            <p className={styles.impossible} data-long={story.impossible.length > 64}>{keepCompounds(story.impossible)}</p>
          </div>
          <div className={styles.tileFoot}>
            <p className={cn(styles.now, 'max-w-[46ch] text-pretty text-[15px] leading-relaxed text-foreground/80')}>
              {story.now}
            </p>
            <TrackedLink
              href={`/case-studies/${story.slug}`}
              label={`read the ${story.company} case study`}
              location="homepage stories"
              className="mt-2 inline-flex md:mt-5 min-h-11 items-center gap-2 text-base font-medium after:absolute after:inset-0 after:z-10 after:rounded-[inherit] after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-ring"
            >
              Read the case study
              <span className="sr-only">: {story.company}</span>
              <PrismIcon
                name="arrow"
                className="size-5 transition-transform duration-(--dur-ui) ease-(--ease-out) group-hover/story:translate-x-1"
              />
            </TrackedLink>
          </div>
        </div>
        <StoryMedia story={story} />
        <StoryPocket story={story} />
      </div>
    </article>
  )
}

/**
 * #work: the featured client stories as a deck of full-colour tiles. The line on each tile is
 * the thing that felt out of reach; the picture is what is live now.
 */
export default function HomeStories() {
  const { title, description, allWork } = HOMEPAGE_CASE_STUDIES
  const stories: readonly HomepageStory[] = HOMEPAGE_CASE_STUDIES.stories

  return (
    <section
      id="work"
      aria-labelledby="home-stories-title"
      className="relative scroll-mt-[var(--prism-header-height,64px)] pb-16 pt-14 sm:pb-24 sm:pt-20"
    >
      <div className="prism-container">
        <div className="flex flex-col gap-3 md:flex-row md:gap-6 md:items-end md:justify-between">
          <SectionHeader
            id="home-stories-title"
            title={title}
            description={description}
          />
          <TrackedLink
            href={allWork.href}
            label="see all case studies"
            location="homepage stories"
            className="ray-link group/all mb-1 inline-flex min-h-11 w-fit shrink-0 items-center gap-2 text-base font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            {allWork.label}
            <PrismIcon
              name="arrow"
              className="size-5 transition-transform duration-(--dur-ui) group-hover/all:translate-x-1"
            />
          </TrackedLink>
        </div>

        {/* A deck: each story pins, and the next one slides over it. The
            marks are unpinned, so their view timelines tell each tile when it
            arrives and when it is being covered. */}
        <div className={styles.tiles}>
          {stories.map((story, index) => (
            <Fragment key={story.slug}>
              <span aria-hidden="true" className={styles.mark} data-mark={index} />
              <div
                className={styles.slot}
                data-slot={index}
                data-last={index === stories.length - 1 ? '' : undefined}
              >
                <StoryTile story={story} />
              </div>
            </Fragment>
          ))}
          <span aria-hidden="true" className={styles.mark} data-mark={stories.length} />
        </div>
      </div>
    </section>
  )
}
