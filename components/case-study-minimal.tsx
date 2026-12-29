import type { ReactNode } from 'react'
import Link from '@/components/intent-link'
import { notFound } from 'next/navigation'
import { Archive, ArrowRight, BadgeCheck, Briefcase, MapPin, Play } from 'lucide-react'

import { OwnerDecision } from '@/components/prism/owner-decision'
import CaseStudyExplainerVideo from '@/components/case-studies/CaseStudyExplainerVideo'
import CaseStudyFacts from '@/components/case-studies/CaseStudyFacts'
import CaseStudyMoreWork from '@/components/case-studies/CaseStudyMoreWork'
import CaseStudyOutcomesGrid from '@/components/case-studies/CaseStudyOutcomesGrid'
import CaseStudySnapshotStats, {
  type SnapshotFact,
} from '@/components/case-studies/CaseStudySnapshotStats'
import CaseStudyStory from '@/components/case-studies/CaseStudyStory'
import CaseStudyVisualHero, {
  type CaseStudyHeroBadge,
} from '@/components/case-studies/CaseStudyVisualHero'
import CaseStudyVoice from '@/components/case-studies/CaseStudyVoice'
import {
  getCaseStudyQuotes,
  getCaseStudyVideo,
  summarizeServices,
} from '@/components/case-studies/case-study-proof'
import { CaseStudyWorkHighlights } from '@/components/case-studies/CaseStudyWorkHighlights'
import {
  getDesktopShot,
  getHostLabel,
  getMobileShot,
  getVerifiedMetric,
  isFormerClient,
} from '@/components/case-studies/work-index'
import Footer from '@/components/footer'
import Navbar from '@/components/navbar'
import { FinalCta } from '@/components/prism/final-cta'
import { CaseStudySchema } from '@/components/schema-markup'
import { CASE_STUDIES, datedMetricSummary } from '@/lib/case-study-data'
import { getCaseStudyFacts } from '@/lib/case-study-facts'
import { getCaseStudyHeadline } from '@/lib/case-study-headlines'
import {
  getCaseStudyWorkProfile,
  normalizeCaseStudyWorkProfile,
} from '@/lib/case-study-work-highlights'

type MinimalCaseStudyPageProps = {
  slug: string
  /** Muted looping recording of the live site, played in the hero frame. */
  heroFilm?: string
  /** Smaller encode of the same film for phones. */
  heroFilmPhone?: string
  /** Bespoke sections placed after the story (flagship case studies). */
  afterStory?: ReactNode
}

/**
 * Shared case study template (24 pages). A launch page for the client: the
 * live site in the hero, a stats band of verified metrics or delivered-work
 * facts, the client's own voice when a verified video or quote exists, the
 * published story, outcomes, a facts list, the work highlights, three more current-client
 * stories, and the waitlist close.
 */
const SERVICE_HUB_LINKS: Record<string, { label: string; href: string }> = {
  'Website design': { label: 'Website Design', href: '/website-design' },
  'Website transfer': { label: 'Website Design', href: '/website-design' },
  'SEO/AEO': { label: 'AEO & AI Search', href: '/aeo' },
  'Local listing optimization': { label: 'Local Listings', href: '/local-listings' },
  'Google Ads': { label: 'Paid Ads', href: '/ads' },
  'Meta ads': { label: 'Paid Ads', href: '/ads' },
  'LinkedIn ads': { label: 'Paid Ads', href: '/ads' },
  'Video editing': { label: 'Content', href: '/content' },
}

export default function MinimalCaseStudyPage({
  slug,
  heroFilm,
  heroFilmPhone,
  afterStory,
}: MinimalCaseStudyPageProps) {
  const caseStudy = CASE_STUDIES.find((item) => item.slug === slug)

  if (!caseStudy) {
    notFound()
  }

  const canonicalUrl =
    caseStudy.structured?.canonicalUrl ??
    `https://www.design-prism.com/case-studies/${caseStudy.slug}`
  const websiteUrl = caseStudy.websiteUrl
  const websiteHost = getHostLabel(websiteUrl)
  const results = caseStudy.structured?.results ?? []
  const metric = getVerifiedMetric(caseStudy)
  const story = caseStudy.structured?.story
  const outcomes = caseStudy.structured?.outcomes ?? []
  const archived = isFormerClient(caseStudy.slug)
  const workProfile = normalizeCaseStudyWorkProfile(
    getCaseStudyWorkProfile(slug),
  )
  const video = getCaseStudyVideo(caseStudy)
  const quotes = getCaseStudyQuotes(caseStudy.slug)

  const resultsSentence =
    results.length > 0
      ? ` Measured results: ${results.map(datedMetricSummary).join(' ')}`
      : ''
  const schemaDescription = `Prism case study for ${caseStudy.client} featuring the live website plus the services and tech stack used for the engagement.${resultsSentence}`
  const schemaOutcome =
    results.length > 0
      ? results
          .map((item) => `${datedMetricSummary(item)} Source: ${item.detail}`)
          .join(' ')
      : `Live website, service list, and tech stack overview for ${caseStudy.client}.`

  const desktopShot = getDesktopShot(slug)
  const mobileShot = getMobileShot(slug)
  const trackedLocation = `${slug} case study`

  const badges: CaseStudyHeroBadge[] = [
    { label: caseStudy.industry, icon: <Briefcase aria-hidden="true" /> },
    { label: caseStudy.location, icon: <MapPin aria-hidden="true" /> },
    ...(metric
      ? [{ label: 'Verified result', icon: <BadgeCheck aria-hidden="true" /> }]
      : []),
    ...(video
      ? [
          {
            label:
              video.kind === 'Interview' ? 'Client interview' : 'Client video',
            icon: <Play aria-hidden="true" />,
          },
        ]
      : []),
    ...(caseStudy.explainerVideo
      ? [{ label: 'Explainer video', icon: <Play aria-hidden="true" /> }]
      : []),
    ...(archived
      ? [{ label: 'Past project', icon: <Archive aria-hidden="true" /> }]
      : []),
  ]

  // Stats band: only facts that already exist in the data, in owner terms
  // (what was delivered and what it was for). Never tool counts.
  const facts: SnapshotFact[] = []
  if (workProfile.services.length > 0) {
    facts.push({
      label: 'Services delivered',
      value: String(workProfile.services.length),
      detail: summarizeServices(workProfile.services),
      numeric: true,
    })
  }
  if (caseStudy.structured?.focus) {
    facts.push({ label: 'Focus', value: caseStudy.structured.focus })
  } else if (caseStudy.founder) {
    facts.push({ label: 'Led by', value: caseStudy.founder })
  }
  if (caseStudy.structured?.scope) {
    facts.push({ label: 'Scope', value: caseStudy.structured.scope })
  }
  if (facts.length < 4)
    facts.push({ label: 'Industry', value: caseStudy.industry })
  if (facts.length < 4)
    facts.push({ label: 'Location', value: caseStudy.location })

  const serviceHubLinks = Array.from(
    new Map(
      workProfile.services
        .map((service) => SERVICE_HUB_LINKS[service])
        .filter((link): link is { label: string; href: string } => Boolean(link))
        .map((link) => [link.href, link]),
    ).values(),
  )

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <Navbar />

      <main className="flex-1">
        <CaseStudyVisualHero
          title={caseStudy.client}
          headline={getCaseStudyHeadline(caseStudy.slug)}
          description={caseStudy.description}
          eyebrow={archived ? 'Case study archive' : 'Case study'}
          badges={badges}
          websiteUrl={websiteUrl}
          websiteHost={websiteHost}
          trackedLocation={`${trackedLocation} hero`}
          homeDesktopSrc={desktopShot}
          homeDesktopAlt={`${caseStudy.client} homepage built by Prism`}
          homeMobileSrc={mobileShot}
          homeMobileAlt={`Mobile view of the ${caseStudy.client} site`}
          homeDesktopFilm={heroFilm}
          homeDesktopFilmPhone={heroFilmPhone}
        />

        <CaseStudySnapshotStats metric={metric} facts={facts} />

        <CaseStudyVoice
          slug={caseStudy.slug}
          clientName={caseStudy.client}
          video={video}
          quotes={quotes}
        />

        {story ? (
          <CaseStudyStory clientName={caseStudy.client} story={story} />
        ) : null}

        {afterStory}

        {caseStudy.explainerVideo ? (
          <CaseStudyExplainerVideo
            slug={caseStudy.slug}
            clientName={caseStudy.client}
            video={caseStudy.explainerVideo}
          />
        ) : null}

        {outcomes.length > 0 ? (
          <CaseStudyOutcomesGrid
            eyebrow="Outcomes"
            title="what changed."
            outcomes={outcomes}
          />
        ) : null}

        <CaseStudyFacts facts={getCaseStudyFacts(caseStudy)} />

        {serviceHubLinks.length > 0 ? (
          <section aria-label="Services delivered" className="prism-container pb-6">
            <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-card shadow-[var(--edge-light),var(--shadow-rest)] px-5 py-4">
              <span className="mr-1 text-[13px] text-subtle">
                Prism services used
              </span>
              {serviceHubLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] bg-white/[0.06] px-3.5 text-[13px] text-foreground/90 transition-colors hover:bg-white/[0.12]"
                >
                  {link.label}
                  <ArrowRight aria-hidden="true" className="size-3.5 text-subtle" />
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <CaseStudyWorkHighlights caseStudySlug={caseStudy.slug} />

        {!archived && caseStudy.category === 'dentistry' ? (
          <OwnerDecision
            eyebrow="For practice owners"
            title="planning a practice redesign?"
            body="See how we move treatment pages, preserve old links and test the path from a local search to a booking request."
            links={[
              { label: 'Dental website design', href: '/dental-website' },
              { label: 'Dental SEO', href: '/dental-practice-seo-expert' },
              { label: 'Compare website costs', href: '/blog/dental-website-cost-guide-2026' },
            ]}
          />
        ) : null}

        <CaseStudyMoreWork
          slug={caseStudy.slug}
          trackedLocation={`${trackedLocation} more work`}
        />

        <FinalCta
          location={`${trackedLocation} final cta`}
          title="your business, next."
          secondary={{ label: 'Read what clients say', href: '/wall-of-love' }}
        />
      </main>

      <Footer />

      <CaseStudySchema
        title={`${caseStudy.client} case study`}
        description={schemaDescription}
        url={canonicalUrl}
        imageUrl={
          desktopShot
            ? `https://www.design-prism.com${desktopShot}`
            : (caseStudy.structured?.heroImage ?? caseStudy.clientLogo)
        }
        datePublished={caseStudy.structured?.datePublished}
        dateModified={caseStudy.structured?.dateModified}
        clientName={caseStudy.client}
        clientUrl={websiteUrl}
        industry={caseStudy.industry}
        location={caseStudy.location}
        scope={caseStudy.structured?.scope}
        outcome={schemaOutcome}
        results={results}
        // Give the Article a real author/publisher by referencing the canonical
        // Prism Organization @id (merges with the global org node on the page).
        organization={{ name: 'Prism', url: 'https://www.design-prism.com/' }}
        breadcrumbs={[
          { name: 'Home', url: 'https://www.design-prism.com' },
          {
            name: 'Case Studies',
            url: 'https://www.design-prism.com/case-studies',
          },
          { name: caseStudy.client, url: canonicalUrl },
        ]}
      />
    </div>
  )
}
