import { Reveal } from '@/components/prism/reveal'
import { Section } from '@/components/prism/section'

/**
 * Every fact here comes from the timeline in components/scrolling-timeline.tsx
 * or the about copy. Do not add numbers that are not on the timeline.
 */
const FACTS = [
  {
    value: '2',
    label: 'Apple internships',
    detail: 'CarPlay, Find My, AirPlay, and more. 2020 and 2021.',
  },
  {
    value: 'D1',
    label: 'track and field',
    detail: 'Cal Poly engineering, B.S. 2022.',
  },
  {
    value: 'May 2023',
    label: 'went pro, started Prism',
    detail: 'Left full-time tech and went all in.',
  },
  {
    value: 'LA 2028',
    label: 'the next bar',
    detail: 'Pole vaulting for the Philippines.',
  },
] as const

export function AboutManifesto() {
  return (
    <Section aria-labelledby="motto-title" >
      <div>
        <h2 id="motto-title" className="text-display max-w-[11ch] text-balance pb-2">
          impossible is temporary.
        </h2>
        <p className="text-lead mt-6 max-w-[36ch] text-pretty text-muted-foreground">
          Zero bars cleared in 2015. Pro in 2023. Same standard at Prism.
        </p>

        <dl className="mt-14 grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-4">
          {FACTS.map((fact, index) => (
            <Reveal
              key={fact.label}
              delay={index * 80}
              className="flex flex-col gap-2"
            >
              <dt className="order-2 text-base font-medium text-foreground">{fact.label}</dt>
              <dd className="order-1 text-[2.25rem] font-semibold leading-none tracking-[-0.05em] text-foreground [font-stretch:var(--display-width)] sm:text-[3.25rem]">
                {fact.value}
              </dd>
              <dd className="order-3 max-w-[26ch] text-[15px] leading-snug text-muted-foreground">{fact.detail}</dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </Section>
  )
}

export default AboutManifesto
