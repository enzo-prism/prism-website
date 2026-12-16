import type { Metadata } from 'next'
import MinimalCaseStudyPage from '@/components/case-study-minimal'
import SiteWalkthrough from '@/components/case-studies/SiteWalkthrough'
import { buildRouteMetadata } from '@/lib/seo/metadata'

const slug = 'canary-cove'

export const metadata: Metadata = buildRouteMetadata({
  titleStem: 'Canary Cove case study',
  description:
    'See how Canary Cove helps guests explore a private Belize estate, compare seasonal villa rates and request dates for their group.',
  path: '/case-studies/' + slug,
  ogImage: '/case-studies/' + slug + '-home-desktop.jpg',
})

export default function CanaryCoveCaseStudyPage() {
  return (
    <MinimalCaseStudyPage
      slug={slug}
      afterStory={
        <SiteWalkthrough
          slug={slug}
          client="Canary Cove"
          title="from the first photo to a date request."
          chapters={[
            {
              at: 0,
              title: 'Tour the estate',
              description:
                'See the pool, private docks and space for one group.',
            },
            {
              at: 5,
              title: 'Compare rates',
              description:
                'Check how the season and number of suites affect the nightly price.',
            },
            {
              at: 10,
              title: 'Request dates',
              description:
                'Choose a space and start a personal quote without entering payment details.',
            },
          ]}
        />
      }
    />
  )
}
