import type { Metadata } from 'next'
import MinimalCaseStudyPage from '@/components/case-study-minimal'
import { buildRouteMetadata } from '@/lib/seo/metadata'

export const metadata: Metadata = buildRouteMetadata({
  titleStem: 'Rebellious Aging case study',
  description:
    'How Rebellious Aging connects daily videos with a library of recipes, essays and free guides, plus a newsletter and a community for readers.',
  path: '/case-studies/rebellious-aging',
  ogImage: '/case-studies/rebellious-aging-home-desktop.jpg',
})

export default function RebelliousAgingCaseStudyPage() {
  return <MinimalCaseStudyPage slug="rebellious-aging" />
}
