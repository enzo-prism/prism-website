import Image from 'next/image'

import styles from './home.module.css'
import { PrismIcon } from '@/components/light/icons'
import { Reveal } from '@/components/prism/reveal'
import { Section, SectionHeader } from '@/components/prism/section'
import TrackedLink from '@/components/tracked-link'

const UPDATE = [
  { icon: 'check', tag: 'Shipped', text: 'Mobile test-ride flow is live.' },
  { icon: 'growth', tag: 'Tracked', text: 'Form requests show in Prism Grow.' },
  { icon: 'arrow', tag: 'Next', text: 'You approve the next move.' },
] as const

const LINKS = [
  { label: 'How we work', href: '/about', icon: 'person' },
  { label: 'Prism Grow for clients', href: '/app', icon: 'phone' },
] as const

/** How working together feels: one founder, one weekly note, your call. */
export default function HomeDirectLine() {
  return (
    <Section aria-labelledby="home-direct-title">
      <div className={styles.direct}>
        <Reveal className={styles.portrait}>
          <Image
            src="/enzo-sison.webp"
            alt="Enzo Sison, founder of Prism"
            width={900}
            height={900}
            sizes="(min-width: 1024px) 460px, 92vw"
          />
          <p>
            Enzo Sison
            <span>Founder</span>
          </p>
        </Reveal>

        <div className="flex min-w-0 flex-col">
          <SectionHeader
            id="home-direct-title"
            title="a direct line to the people doing the work."
            description="One priority at a time. Weekly proof. Your call on what ships next."
            titleClassName="max-w-[15ch]"
          />

          <Reveal className={styles.update}>
            <p className="flex items-baseline justify-between gap-4 text-[17px] font-semibold">
              Weekly update
              <span className="text-[15px] font-normal text-muted-foreground">
                Example
              </span>
            </p>
            <ul className="mt-5 grid gap-4">
              {UPDATE.map((row, index) => (
                <li
                  key={row.tag}
                  data-icon-host=""
                  className="grid grid-cols-[1.5rem_5rem_1fr] items-start gap-x-3 text-[16px] leading-6"
                  style={{ transitionDelay: `${index * 90}ms` }}
                >
                  <PrismIcon name={row.icon} />
                  <span className="text-muted-foreground">{row.tag}</span>
                  <span>{row.text}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-2">
            {LINKS.map((link) => (
              <TrackedLink
                key={link.href}
                href={link.href}
                label={link.label}
                location="Working with Prism"
                className="ray-link inline-flex min-h-11 items-center gap-2.5 text-base font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                <PrismIcon name={link.icon} className="size-5" />
                {link.label}
              </TrackedLink>
            ))}
          </div>
        </div>
      </div>
    </Section>
  )
}
