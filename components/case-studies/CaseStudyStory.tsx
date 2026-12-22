import { Section, SectionHeader } from '@/components/prism/section'
import type { CaseStudyStory as CaseStudyStoryData } from '@/lib/case-study-data'

type CaseStudyStoryProps = {
  clientName: string
  story: CaseStudyStoryData
}

/**
 * Challenge, approach, result: the published narrative set as one read, with
 * the result carrying the weight.
 */
export default function CaseStudyStory({ story }: CaseStudyStoryProps) {
  const steps = [
    { key: 'challenge', label: 'the challenge.', body: story.situation },
    { key: 'approach', label: 'the approach.', body: story.approach },
    { key: 'result', label: 'the result.', body: story.result },
  ] as const

  return (
    <Section aria-labelledby="case-study-story-title">
      <SectionHeader id="case-study-story-title" title="how it came together." />
      <ol className="mt-12 grid gap-10 sm:mt-14 lg:gap-0">
        {steps.map((step) => {
          const result = step.key === 'result'
          return (
            <li
              key={step.key}
              className="grid gap-3 border-border lg:grid-cols-[minmax(0,0.42fr)_minmax(0,1fr)] lg:gap-10 lg:border-t lg:py-10"
            >
              <h3 className="text-heading text-foreground">{step.label}</h3>
              <p
                className={
                  result
                    ? 'max-w-[36ch] text-pretty text-[1.5rem] font-medium leading-[1.3] tracking-[-0.025em] text-foreground sm:text-[2rem]'
                    : 'max-w-[62ch] text-pretty text-lg leading-relaxed text-muted-foreground'
                }
              >
                {step.body}
              </p>
            </li>
          )
        })}
      </ol>
    </Section>
  )
}
