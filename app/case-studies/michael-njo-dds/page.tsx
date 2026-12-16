import type { Metadata } from 'next'
import MinimalCaseStudyPage from '@/components/case-study-minimal'
import { buildRouteMetadata } from '@/lib/seo/metadata'

export const metadata: Metadata = buildRouteMetadata({
  titleStem: 'Dental Strategies case study',
  description:
    'How Dental Strategies helps dentists explore practice ownership, learn from Dr. Michael Njo and book a consultation.',
  path: '/case-studies/michael-njo-dds',
  ogImage: '/case-studies/michael-njo-dds-home-desktop.jpg',
})

export default function MichaelNjoDDSCaseStudyPage() {
  return <MinimalCaseStudyPage slug="michael-njo-dds" />
}
