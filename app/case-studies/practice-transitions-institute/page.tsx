import type { Metadata } from 'next'
import FAQSection from '@/components/faq-section'
import SiteWalkthrough from '@/components/case-studies/SiteWalkthrough'
import MinimalCaseStudyPage from '@/components/case-study-minimal'
import { buildRouteMetadata } from '@/lib/seo/metadata'

export const metadata: Metadata = buildRouteMetadata({
  titleStem: 'Practice Transitions Institute case study',
  description:
    'How Prism built authority infrastructure for Practice Transitions Institute, a San Mateo dental transition consultancy with a proven process.',
  path: '/case-studies/practice-transitions-institute',
  ogImage: '/case-studies/practice-transitions-institute-home-desktop.jpg',
})

// Answers long Search Console queries from dentists researching transitions.
// Facts come from the published case study and PTI's own site only.
const PTI_FAQ = [
  {
    question: 'Where can I find testimonials from Practice Transitions Institute clients?',
    answer:
      'PTI publishes client testimonials at practicetransitionsinstitute.com/testimonials. Prism built that site around PTI’s six-stage process so dentists researching a practice transition can see real client stories before a first conversation.',
  },
  {
    question: 'What is PTI’s practice transition process?',
    answer:
      'PTI guides dentists through six stages: discovery, valuation, deal navigation, transition support, protection, and next moves.',
  },
  {
    question: 'Who leads Practice Transitions Institute?',
    answer:
      'Dr. Michael Njo leads PTI, a dental practice transition consultancy based in San Mateo, California.',
  },
]

export default function PracticeTransitionsInstituteCaseStudyPage() {
  return (
    <MinimalCaseStudyPage
      slug="practice-transitions-institute"
      afterStory={
        <>
          <SiteWalkthrough
            slug="practice-transitions-institute"
            client="Practice Transitions Institute"
            title="from a quiet question to a first call."
            chapters={[
              {
                at: 0,
                title: 'Start with the decision',
                description:
                  'Buyers and sellers each see where to begin on the homepage.',
              },
              {
                at: 5,
                title: 'What is a practice worth?',
                description:
                  'A dentist can work out an early estimate before talking to anyone.',
              },
              {
                at: 10,
                title: 'Hear from past clients',
                description: 'Published experiences from dentists PTI has guided.',
              },
              {
                at: 15,
                title: 'Learn in person',
                description: 'See upcoming seminars and how to reserve a place.',
              },
            ]}
          />
          <FAQSection
            variant="compact"
            title="questions, answered."
            items={PTI_FAQ}
          />
        </>
      }
    />
  )
}
