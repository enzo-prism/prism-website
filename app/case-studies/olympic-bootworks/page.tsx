import type { Metadata } from 'next'
import MinimalCaseStudyPage from '@/components/case-study-minimal'
import SiteWalkthrough from '@/components/case-studies/SiteWalkthrough'
import { buildRouteMetadata } from '@/lib/seo/metadata'

const slug = 'olympic-bootworks'

export const metadata: Metadata = buildRouteMetadata({
  titleStem: 'Olympic Bootworks retail case study',
  description:
    'See how Olympic Bootworks guides skiers through custom boot fitting at two Tahoe shops and helps riders ask about a specific Fantic bike.',
  path: '/case-studies/' + slug,
  ogImage: '/case-studies/' + slug + '-home-desktop.jpg',
})

export default function OlympicBootworksCaseStudyPage() {
  return (
    <MinimalCaseStudyPage
      slug={slug}
      afterStory={
        <SiteWalkthrough
          slug={slug}
          client="Olympic Bootworks"
          title="from the boot wall to the right shop."
          chapters={[
            {
              at: 0,
              title: 'Start on the mountain',
              description: 'See the boots in stock and the steps of a fitting.',
            },
            {
              at: 5,
              title: 'Inside a fitting',
              description:
                'Follow the process from shell checks to custom footbeds.',
            },
            {
              at: 10,
              title: 'Choose a shop',
              description: 'Compare locations, hours and direct phone numbers.',
            },
            {
              at: 15,
              title: 'Back for summer',
              description:
                'See a Fantic model, its price and the link to ask Buck about a ride.',
            },
          ]}
        />
      }
    />
  )
}
