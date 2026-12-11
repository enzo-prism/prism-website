import { ArrowRight } from 'lucide-react'

import { HOMEPAGE_CASE_STUDIES } from '@/components/home/homepage-content'
import type { HomepageStory } from '@/components/home/homepage-content'
import { StoriesDeck } from '@/components/home/stories/StoriesDeck'
import {
  StoryPanel,
  storyAnchorId,
  storyBand,
} from '@/components/home/stories/StoryPanel'

import { InlineWaitlistCta } from '@/components/prism/inline-waitlist-cta'
import { SectionHeader } from '@/components/prism/section'
import TrackedLink from '@/components/tracked-link'

/**
 * #work: three client stories, each told as the impossible, what we built,
 * and what is live now. On lg+ the panels stack like a deck as you scroll
 * (each one recedes as the next slides over it); below lg they stack as
 * full-width cards, one per screen. Each panel carries one band of the prism
 * behind its live site. Every other live site is one tap away on
 * /case-studies.
 */
export default function HomeStories() {
  const { eyebrow, title, description } = HOMEPAGE_CASE_STUDIES
  const stories: readonly HomepageStory[] = HOMEPAGE_CASE_STUDIES.stories
  const pad = (value: number) => String(value).padStart(2, '0')

  return (
    <section
      id="work"
      aria-labelledby="home-stories-title"
      className="relative mt-12 sm:mt-20 scroll-mt-[calc(var(--prism-header-height,64px)+1rem)] pb-16 sm:pb-24"
    >
      <div className="prism-container">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
          <SectionHeader
            id="home-stories-title"
            eyebrow={eyebrow}
            title={title}
            description={description}
            className="lg:max-w-[44rem]"
          />

          <nav
            aria-label="Featured projects"
            className="grid grid-cols-3 gap-2 lg:min-w-72 lg:grid-cols-1 lg:gap-0"
          >
            {stories.map((story, index) => (
              <a
                key={story.slug}
                href={`#${storyAnchorId(story.slug)}`}
                className="group/jump flex min-h-11 items-center gap-2 border-t border-white/15 py-2 text-[13px] font-medium leading-tight text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring sm:text-sm lg:gap-4"
              >
                <span
                  aria-hidden="true"
                  className="hidden font-mono text-xs sm:block"
                >
                  {pad(index + 1)}
                </span>
                <span
                  aria-hidden="true"
                  className="h-4 w-0.5 shrink-0 rounded-full"
                  style={{ background: storyBand(index, stories.length) }}
                />
                {story.company}
                <ArrowRight
                  aria-hidden="true"
                  className="ml-auto hidden size-4 rotate-90 transition-transform group-hover/jump:translate-y-1 sm:block"
                />
              </a>
            ))}
          </nav>
        </div>

        <StoriesDeck aria-label="Client stories" className="mt-6 sm:mt-10">
          {stories.map((story, index) => (
            <StoryPanel
              key={story.slug}
              story={story}
              index={index}
              total={stories.length}
            />
          ))}
        </StoriesDeck>

        <div className="mt-10 flex justify-center sm:mt-12">
          <TrackedLink
            href={HOMEPAGE_CASE_STUDIES.allWork.href}
            label="see all case studies"
            location="homepage stories"
            className="group/all inline-flex min-h-12 items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.03] px-5 text-[15px] font-medium text-foreground transition-[background-color,border-color] duration-(--dur-ui) ease-(--ease-out) hover:border-white/25 hover:bg-white/[0.06] focus-visible:outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {HOMEPAGE_CASE_STUDIES.allWork.label}
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform duration-(--dur-ui) ease-(--ease-out) group-hover/all:translate-x-0.5"
            />
          </TrackedLink>
        </div>

        <InlineWaitlistCta
          location="homepage stories"
          title={HOMEPAGE_CASE_STUDIES.nextLine}
          className="mt-16 sm:mt-20"
        />
      </div>
    </section>
  )
}
