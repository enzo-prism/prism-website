import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'

import ScrollToTimelineButton from '@/components/about/ScrollToTimelineButton'
import { WaitlistButton } from '@/components/prism/waitlist-button'

export const ENZO_HEADSHOT_SRC =
  '/enzo-sison.webp'

export function AboutHero() {
  return (
    <section
      aria-labelledby="about-title"
      className="relative isolate overflow-hidden pb-12 pt-8 sm:pb-28 sm:pt-20 lg:pt-24"
    >

      <div className="prism-container grid items-center gap-10 sm:gap-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
        <div className="flex flex-col items-start">
          <h1
            id="about-title"
            className="text-display max-w-[8ch] text-balance pb-2 [--rise-delay:80ms] max-sm:text-[min(13.9vw,3.4rem)]"
          >
            built by Enzo Sison.
          </h1>
          <p className="prism-rise text-lead mt-4 max-w-[32rem] sm:mt-6 text-pretty text-muted-foreground [--rise-delay:160ms]">
            Ex-Apple intern (CarPlay, Find My, AirPlay). Cal Poly engineer.
            Leading Prism while pole vaulting toward LA 2028.
          </p>
          <div className="prism-rise mt-7 flex w-full flex-col gap-3 sm:mt-9 sm:w-auto sm:flex-row sm:items-center [--rise-delay:240ms]">
            <WaitlistButton location="about hero" size="xl" />
            <ScrollToTimelineButton />
          </div>
        </div>

        <div className="prism-rise relative mx-auto w-full max-w-[31rem] lg:mr-0 [--rise-delay:200ms]">
          <figure className="relative">
            <div className="dark relative overflow-hidden rounded-3xl bg-[#08090c] shadow-[0_50px_100px_-50px_var(--shade)]">
              <Image
                src={ENZO_HEADSHOT_SRC}
                alt="Enzo Sison, founder of Prism"
                width={800}
                height={800}
                priority
                fetchPriority="high"
                sizes="(min-width: 1024px) 416px, (min-width: 640px) 416px, 90vw"
                className="aspect-[4/5] h-auto w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[rgb(8_9_12/85%)] via-[rgb(8_9_12/30%)] to-transparent"
              />
              <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
                <span className="flex flex-col">
                  <span className="text-lg font-semibold tracking-[-0.02em] text-foreground">
                    Enzo Sison
                  </span>
                  <span className="text-[13px] text-muted-foreground max-md:text-foreground/85">
                    Founder, Prism · since May 2023
                  </span>
                </span>
              </figcaption>
            </div>
          </figure>
          <a
            href="https://enzosison.com"
            target="_blank"
            rel="noopener noreferrer"
            className="group/site mx-auto mt-4 flex min-h-10 w-fit items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            More from Enzo at enzosison.com
            <ArrowUpRight
              aria-hidden="true"
              className="size-3.5 transition-transform duration-200 group-hover/site:-translate-y-0.5 group-hover/site:translate-x-0.5"
            />
          </a>
        </div>
      </div>
    </section>
  )
}

export default AboutHero
