import type { Metadata } from 'next'
import MinimalCaseStudyPage from '@/components/case-study-minimal'
import SiteWalkthrough from '@/components/case-studies/SiteWalkthrough'
import { buildRouteMetadata } from '@/lib/seo/metadata'

const slug = 'canary-foundation'

export const metadata: Metadata = buildRouteMetadata({
  titleStem: 'Canary Foundation case study',
  description:
    'Explore how Canary Foundation brings early detection research, team reports and ways to give together for readers and donors.',
  path: '/case-studies/' + slug,
  ogImage: '/case-studies/' + slug + '-home-desktop.jpg',
})

export default function CanaryFoundationCaseStudyPage() {
  return (
    <MinimalCaseStudyPage
      slug={slug}
      afterStory={
        <SiteWalkthrough
          slug={slug}
          client="Canary Foundation"
          title="from a research question to a way to help."
          chapters={[
            {
              at: 0,
              title: 'Find a program',
              description: 'Start with one of four cancer research programs.',
            },
            {
              at: 5,
              title: 'Follow the science',
              description:
                'Explore the ovarian cancer team’s projects and research priorities.',
            },
            {
              at: 10,
              title: 'Support the work',
              description:
                'Find financial reports, online giving and employer matching options.',
            },
          ]}
        />
      }
    />
  )
}
