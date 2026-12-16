import type { Metadata } from 'next'
import MinimalCaseStudyPage from '@/components/case-study-minimal'
import { CASE_STUDIES } from '@/lib/case-study-data'
import { buildRouteMetadata } from '@/lib/seo/metadata'

const cs = CASE_STUDIES.find((cs) => cs.slug === 'waikiki-dental')
const structured = cs?.structured

export const metadata: Metadata = buildRouteMetadata({
  titleStem: 'Waikiki Dental website redesign',
  description:
    'See how Waikiki Dental introduces its Roseville team, explains sedation options and makes it easier to plan a first visit.',
  path: '/case-studies/waikiki-dental',
  ogImage:
    structured?.heroImage ?? '/case-studies/waikiki-dental-home-desktop.jpg',
})

export default function WaikikiDentalCaseStudyPage() {
  return <MinimalCaseStudyPage slug="waikiki-dental" />
}
