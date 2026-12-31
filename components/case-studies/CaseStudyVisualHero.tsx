import { BandTransition } from '@/components/prism/band-transition'
import { Fragment, type ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'

import { PhoneFrame } from '@/components/case-studies/PhoneFrame'
import HeroLoopingVideo from '@/components/HeroLoopingVideo'
import { BrowserFrame } from '@/components/prism/browser-frame'
import { WaitlistButton } from '@/components/prism/waitlist-button'
import TrackedLink from '@/components/tracked-link'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export type CaseStudyHeroBadge = {
  label: string
  icon?: ReactNode
}

type CaseStudyVisualHeroProps = {
  /** The client's name. With a headline it becomes the H1's eyebrow line. */
  title: string
  /** What changed for the client, lowercase (lib/case-study-headlines.ts). */
  headline?: string
  description: ReactNode
  eyebrow?: string
  badges?: CaseStudyHeroBadge[]
  websiteUrl?: string
  /** Host shown in the browser chrome and the outline CTA. */
  websiteHost?: string
  /** Analytics location prefix, e.g. "dr-christopher-wong case study hero". */
  trackedLocation: string
  homeDesktopSrc?: string
  homeDesktopAlt?: string
  homeMobileSrc?: string
  homeMobileAlt?: string
  /**
   * A muted, looping screen recording of the live site that plays inside the
   * browser frame (poster: `homeDesktopSrc`). Captured at the same 1440x900
   * viewport as the still, so the crossfade lands on the same frame.
   */
  homeDesktopFilm?: string
  /** Smaller encode of the same film for phones. */
  homeDesktopFilmPhone?: string
}

/**
 * Keeps honorifics and initials on the line of the word they introduce
 * ("Dr. Christopher", "B. Wong"), so a wrapping name never strands "Dr." on
 * its own line. The spans only bind from 336px up, where the pair always
 * fits the column; the accessible name and copied text keep plain spaces.
 */
function BoundName({ name }: { name: string }) {
  const words = name.split(/\s+/)
  const groups: string[] = []
  for (let index = 0; index < words.length; index += 1) {
    const word = words[index]
    const binds = /^(Dr|Mr|Mrs|Ms|St)\.$|^[A-Z]\.$/.test(word)
    if (binds && index < words.length - 1) {
      groups.push(`${word} ${words[index + 1]}`)
      index += 1
    } else {
      groups.push(word)
    }
  }
  return (
    <>
      {groups.map((group, index) => (
        <Fragment key={`${group}-${index}`}>
          {index > 0 ? ' ' : null}
          {group.includes(' ') ? (
            <span className="min-[21rem]:whitespace-nowrap">{group}</span>
          ) : (
            group
          )}
        </Fragment>
      ))}
    </>
  )
}

/**
 * Launch-page hero for a case study: industry and location badges, the
 * client name as a full-width display headline (long names wrap in balanced
 * lines instead of a narrow column), a row with the description, the
 * waitlist CTA and a link to the live site, then the real homepage in window
 * chrome with the phone capture docked over its corner.
 */
export default function CaseStudyVisualHero({
  title,
  headline,
  description,
  eyebrow,
  badges = [],
  websiteUrl,
  websiteHost,
  trackedLocation,
  homeDesktopSrc,
  homeDesktopAlt,
  homeMobileSrc,
  homeMobileAlt,
  homeDesktopFilm,
  homeDesktopFilmPhone,
}: CaseStudyVisualHeroProps) {
  const project = homeDesktopSrc?.match(
    /\/([a-z0-9-]+)-home-desktop\.jpg$/,
  )?.[1]
  const longTitle = title.length > 23

  return (
    <section
      aria-labelledby="case-study-title"
      className="relative isolate overflow-x-clip pb-12 pt-10 sm:pb-16 sm:pt-16"
    >
      <div className="prism-container">
        {headline ? (
          // The outcome leads; the client name sits above it inside the same
          // H1, so the heading still names the client for search and readers.
          <h1
            id="case-study-title"
            aria-label={`${title}: ${headline}`}
            className="prism-rise"
          >
            <span className="block text-lg font-semibold leading-6 tracking-[-0.02em] text-foreground sm:text-xl">
              <BoundName name={title} />
            </span>{' '}
            <span className="mt-4 block max-w-[17ch] text-balance pb-2 text-display">
              {headline}
            </span>
          </h1>
        ) : (
          <h1
            id="case-study-title"
            className={cn(
              'prism-rise text-display max-w-[22ch] text-balance pb-2',
              longTitle && 'lg:text-[clamp(3rem,1.6rem+4.2vw,5.25rem)]',
            )}
          >
            <BoundName name={title} />
          </h1>
        )}

        <div className="prism-rise mt-7 flex flex-col gap-7 [--rise-delay:160ms] lg:mt-9 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <p className="text-lead min-w-0 max-w-[52ch] text-pretty text-muted-foreground lg:flex-1">
            {description}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:shrink-0 lg:flex-nowrap">
            <WaitlistButton location={trackedLocation} size="lg" />
            {websiteUrl ? (
              <Button
                asChild
                variant="outline"
                size="lg"
                className="group/site"
              >
                <TrackedLink
                  href={websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  label={`Open ${title} live site`}
                  location={trackedLocation}
                >
                  <span className="truncate">
                    Visit {websiteHost ?? 'the live site'}
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="transition-transform duration-200 group-hover/site:-translate-y-0.5 group-hover/site:translate-x-0.5"
                  />
                </TrackedLink>
              </Button>
            ) : null}
          </div>
        </div>

        {badges.length > 0 || eyebrow ? (
          <ul
            className="prism-rise mt-8 flex flex-wrap gap-x-7 gap-y-2.5 text-[15px] text-muted-foreground [--rise-delay:200ms]"
            aria-label="Project details"
          >
            {eyebrow ? <li>{eyebrow}</li> : null}
            {badges.map((badge) => (
              <li
                key={badge.label}
                className="inline-flex items-center gap-2 [&>svg]:size-[18px] [&>svg]:text-foreground"
              >
                {badge.icon}
                {badge.label}
              </li>
            ))}
          </ul>
        ) : null}

        {homeDesktopSrc ? (
          <BandTransition name={'project-' + (project ?? 'detail')}>
            <div className="relative mt-10 sm:mt-14">
              <BrowserFrame
                src={homeDesktopSrc}
                alt={homeDesktopAlt ?? `${title} homepage built by Prism`}
                url={websiteHost}
                priority
                sizes="(min-width: 1280px) 1152px, calc(100vw - 2.5rem)"
                // isolate: the film's layered poster/video stay under the phone.
                className="isolate rounded-2xl shadow-[0_60px_120px_-50px_var(--shade)]"
                media={
                  homeDesktopFilm ? (
                    <HeroLoopingVideo
                      videoSrc={homeDesktopFilm}
                      phoneVideoSrc={homeDesktopFilmPhone}
                      posterSrc={homeDesktopSrc}
                      alt={homeDesktopAlt ?? `${title} homepage built by Prism`}
                      posterSizes="(min-width: 1280px) 1152px, calc(100vw - 2.5rem)"
                      className="rounded-none border-0 bg-transparent shadow-none"
                      aspectClassName="aspect-[16/10] sm:aspect-[16/10]"
                      skeletonClassName="bg-white/[0.04]"
                    />
                  ) : undefined
                }
              />
              {homeMobileSrc ? (
                <div className="absolute -bottom-6 right-3 w-[27%] max-w-[248px] sm:-bottom-10 sm:right-8 sm:w-[21%] lg:-right-5 lg:w-[19%]">
                  <PhoneFrame
                    src={homeMobileSrc}
                    alt={homeMobileAlt ?? `Mobile view of the ${title} site`}
                    priority
                    sizes="(min-width: 1280px) 248px, 27vw"
                  />
                </div>
              ) : null}
            </div>
          </BandTransition>
        ) : null}
      </div>
    </section>
  )
}
