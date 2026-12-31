import { OwnerDecision } from '@/components/prism/owner-decision'
import Link from '@/components/intent-link'
import { ArrowDown, ArrowRight, BadgeCheck } from 'lucide-react'

import CaseStudiesList from '@/components/case-studies/CaseStudiesList'
import CaseStudyIndex from '@/components/case-studies/CaseStudyIndex'
import WorkWheel from '@/components/case-studies/WorkWheel'
import { WorkCard } from '@/components/case-studies/WorkCard'
import {
  CURRENT_CASE_STUDIES,
  WORK_GROUPS,
  getDesktopShot,
  getHostLabel,
  getMobileShot,
  getVerifiedMetric,
  getWorkGroup,
  getWorkLedger,
  orderForGallery,
} from '@/components/case-studies/work-index'
import Footer from '@/components/footer'
import HomeCountUp from '@/components/home/HomeCountUp'
import { PrismIcon } from '@/components/light/icons'
import Navbar from '@/components/navbar'
import { ClientLogoRail } from '@/components/prism/client-logo-rail'
import { FinalCta } from '@/components/prism/final-cta'
import { Reveal } from '@/components/prism/reveal'
import { Section, SectionHeader } from '@/components/prism/section'
import { WaitlistButton } from '@/components/prism/waitlist-button'
import { WaitlistStatus } from '@/components/prism/waitlist-status'
import {
  BreadcrumbSchema,
  CollectionPageSchema,
  ItemListSchema,
} from '@/components/schema-markup'
import TrackedLink from '@/components/tracked-link'
import { Button } from '@/components/ui/button'
import WaitlistIntakeMonth from '@/components/waitlist/WaitlistIntakeMonth'
import { datedMetricSummary } from '@/lib/case-study-data'
import { WAITLIST_CTA } from '@/lib/waitlist'

const SITE = 'https://www.design-prism.com'

const ledger = getWorkLedger()
const galleryStudies = orderForGallery(CURRENT_CASE_STUDIES)

// Only attribute the two figures displayed in this summary.
const highlights = ledger.metrics.slice(0, 2)
const metricSources = Array.from(
  new Set(
    highlights.map(({ metric }) =>
      [metric.sourceName, metric.dateRange].filter(Boolean).join(', '),
    ),
  ),
)

const WORK_GROUP_CONTEXT: Record<
  (typeof WORK_GROUPS)[number]['key'],
  { note: string; linkLabel: string; href: string }
> = {
  dental: {
    note: 'Dental practices built for patient clarity, local search, and easy mobile booking.',
    linkLabel: 'Why dental practices love Prism',
    href: '/why-dental-practices-love-prism',
  },
  software: {
    note: 'Product-led sites and crisp positioning built for software and AI teams.',
    linkLabel: 'Explore Prism AEO',
    href: '/aeo',
  },
  founders: {
    note: 'Authority sites and clear inquiry paths for founders, events, and advisory firms.',
    linkLabel: 'Why consulting firms love Prism',
    href: '/why-consulting-companies-love-prism',
  },
  community: {
    note: 'Mission-driven sites built for donor clarity, community trust, and easy participation.',
    linkLabel: 'Explore Website Design',
    href: '/website-design',
  },
  retail: {
    note: 'Local shops, specialty retail, and destination sites built for mobile visitors.',
    linkLabel: 'Why local shop owners love Prism',
    href: '/why-local-shop-owners-love-prism',
  },
}

const filters = WORK_GROUPS.map((group) => ({
  key: group.key,
  label: group.label,
  count: galleryStudies.filter((study) => getWorkGroup(study) === group.key)
    .length,
  context: WORK_GROUP_CONTEXT[group.key],
}))

// Frame the first site with a mix of industries. The client list still
// determines eligibility, so a retired site can't enter through this order.
const opening = ['mach-1', 'olympic-bootworks', 'exquisite-dentistry']
const closing = ['practice-transitions-institute', 'canary-cove']
const railStudies = [...CURRENT_CASE_STUDIES]
  .sort((a, b) => {
    const rank = (slug: string) =>
      opening.includes(slug)
        ? opening.indexOf(slug)
        : closing.includes(slug)
          ? opening.length + 1 + closing.indexOf(slug)
          : opening.length
    return rank(a.slug) - rank(b.slug)
  })
  .flatMap((study) => {
    const mobile = getMobileShot(study.slug)
    const src = getDesktopShot(study.slug)
    return src && mobile
      ? [{ slug: study.slug, client: study.client, src, mobile }]
      : []
  })

function LedgerCell({
  label,
  value,
  note,
  href,
  className,
}: {
  label: string
  value: string
  note: string
  href?: string
  className?: string
}) {
  const count = (
    <HomeCountUp
      value={value}
      className="text-5xl max-[374px]:text-[2.5rem] font-semibold leading-none tracking-[-0.055em] text-foreground [font-stretch:var(--display-width)] sm:text-6xl"
    />
  )
  return (
    <div className={`group/ledger relative ${className ?? ''}`}>
      <dt className="text-base font-medium text-foreground">{label}</dt>
      <dd className="mt-3 flex items-baseline justify-between gap-2">
        {href ? (
          <Link
            href={href}
            aria-label={`${label}: ${value}. ${note}`}
            className="flex w-full items-baseline justify-between gap-2 after:absolute after:inset-0 focus-visible:outline-hidden focus-visible:after:ring-[3px] focus-visible:after:ring-inset focus-visible:after:ring-ring/50"
          >
            {count}
            <ArrowRight
              aria-hidden="true"
              className="size-4 shrink-0 text-subtle max-[374px]:size-3.5 transition-[transform,color] duration-300 group-hover/ledger:translate-x-0.5 group-hover/ledger:text-foreground"
            />
          </Link>
        ) : (
          count
        )}
      </dd>
      <dd className="mt-1.5 text-[15px] leading-snug text-muted-foreground">
        {note}
      </dd>
    </div>
  )
}

function GalleryClosingTile() {
  return (
    <TrackedLink
      href={WAITLIST_CTA.href}
      label="Join the waitlist from work gallery tile"
      location="case studies gallery tile"
      data-icon-host=""
      className="dark caustic lift relative flex h-full min-h-[19rem] flex-col justify-between rounded-3xl bg-background p-6 text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:p-7"
    >
      <PrismIcon name="apply" lit="var(--spectrum-green)" className="size-10" />
      <span className="block">
        <span className="block text-[2rem] font-semibold leading-none tracking-[-0.045em] [font-stretch:var(--display-width)]">
          your business, next.
        </span>
        <span className="mt-4 block max-w-[30ch] text-base leading-relaxed text-muted-foreground">
          Fully booked. The next intake starts in <WaitlistIntakeMonth />.
          Waitlist members get first pick.
        </span>
        <span className="mt-6 inline-flex items-center gap-2 text-base font-medium">
          {WAITLIST_CTA.label}
          <PrismIcon name="arrow" className="size-5" />
        </span>
      </span>
    </TrackedLink>
  )
}

export default function CaseStudiesPage() {
  const isFeatured = (study: (typeof galleryStudies)[number], index: number) =>
    Boolean(getVerifiedMetric(study)) && (index === 0 || index === 3)
  // CaseStudiesList stretches the last tile when a tab holds an odd number.
  const regularStudies = galleryStudies.filter(
    (study, index) => !isFeatured(study, index),
  )
  const rowSpanners = new Set(
    [regularStudies, ...new Set(regularStudies.map(getWorkGroup))].map(
      (tab) => {
        const studies = Array.isArray(tab)
          ? tab
          : regularStudies.filter((study) => getWorkGroup(study) === tab)
        return studies.length % 2 === 1 ? studies[studies.length - 1].slug : ''
      },
    ),
  )
  const galleryItems = galleryStudies.map((study, index) => {
    const metric = getVerifiedMetric(study)
    const featured = isFeatured(study, index)
    return {
      slug: study.slug,
      group: getWorkGroup(study),
      featured,
      card: (
        <WorkCard
          slug={study.slug}
          client={study.client}
          industry={study.industry}
          location={study.location}
          description={study.description}
          screenshotSrc={getDesktopShot(study.slug)}
          mobileScreenshotSrc={getMobileShot(study.slug)}
          host={getHostLabel(study.websiteUrl)}
          metric={metric}
          hasExplainerVideo={Boolean(study.explainerVideo)}
          featured={featured}
          compactOnMobile
          spansRowOnMobile={rowSpanners.has(study.slug)}
        />
      ),
    }
  })

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <section
          id="case-studies-hero"
          aria-labelledby="work-hero-title"
          className="relative isolate overflow-x-clip pt-6 sm:pt-10"
        >
          <div className="prism-container">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <WaitlistStatus />
                <h1
                  id="work-hero-title"
                  className="text-display mt-3 text-balance text-[min(11.8vw,4.68rem)] lg:text-[min(5.28vw,4.68rem)] leading-[.94]"
                >
                  real businesses. <span className="block">live sites.</span>
                </h1>
              </div>
              <div className="max-w-[31rem] lg:w-[48%]">
                <p className="text-lead max-w-[40ch] text-pretty text-muted-foreground">
                  Follow a booking, a product inquiry or a practice handoff from
                  the first click.
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1">
                  <WaitlistButton location="case studies hero" size="xl" />
                  <Button asChild variant="ghost" size="xl" className="px-1">
                    <Link href="#case-studies-list">
                      Browse the work
                      <ArrowDown aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
          {railStudies.length > 0 ? <WorkWheel sites={railStudies} /> : null}
          <div className="prism-container">
            <div className="relative">
              <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-6 sm:gap-8">
                <LedgerCell
                  label="Client stories"
                  value={String(ledger.stories)}
                  note="Published work for current clients."
                />
                <LedgerCell
                  label="Locations"
                  value={String(ledger.locations)}
                  note={`Across ${ledger.countries} countries.`}
                />
                {highlights.map(({ study, metric }) => (
                  <LedgerCell
                    key={study.slug}
                    label={study.client}
                    value={metric.value}
                    note={metric.label}
                    href={`/case-studies/${study.slug}`}
                  />
                ))}
              </dl>
              {metricSources.length > 0 ? (
                <p className="mt-3 flex items-start gap-2 text-[13px] leading-5 text-subtle">
                  <BadgeCheck
                    aria-hidden="true"
                    className="mt-0.5 size-3.5 shrink-0"
                  />
                  <span>{metricSources.join(' · ')}</span>
                </p>
              ) : null}
            </div>
          </div>

          <ClientLogoRail
            label="Loved by B2B and consumer brands"
            className="pt-10 sm:pt-16"
          />
        </section>

        <Section
          id="case-studies-list"
          aria-labelledby="work-gallery-title"
          className="scroll-mt-[calc(var(--prism-header-height,64px)+1rem)] pt-12 sm:pt-16"
        >
          <Reveal>
            <SectionHeader
              id="work-gallery-title"
              title="proof you can click."
            />
          </Reveal>

          <div className="mt-7 sm:mt-14">
            <CaseStudiesList
              filters={filters}
              items={galleryItems}
              closingTile={<GalleryClosingTile />}
            />
          </div>
        </Section>

        <CaseStudyIndex />

        <OwnerDecision
          eyebrow="Featured flows"
          title="explore three live customer journeys."
          links={[
            {
              label: 'Plan a boot fitting',
              href: '/case-studies/olympic-bootworks#walkthrough',
            },
            {
              label: 'Inquire about a stay',
              href: '/case-studies/canary-cove#walkthrough',
            },
            { label: 'Evaluate a B2B product', href: '/case-studies/mach-1' },
          ]}
        />
        <FinalCta
          location="case studies final cta"
          title="your business could be the next case study."
          secondary={{ label: 'Read what clients say', href: '/wall-of-love' }}
        />
      </main>
      <Footer />
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: SITE },
          { name: 'Work', url: `${SITE}/case-studies` },
        ]}
      />
      <CollectionPageSchema
        name="Prism case studies"
        description="Websites and verified results from Prism's current clients across dental, software, founder-led, nonprofit, community, retail, and hospitality work."
        url={`${SITE}/case-studies`}
        isPartOfId={`${SITE}/#website`}
      />
      <ItemListSchema
        name="Prism case study highlights"
        url={`${SITE}/case-studies`}
        items={galleryStudies.map((study) => {
          const metric = getVerifiedMetric(study)
          const shot = getDesktopShot(study.slug)
          return {
            name: study.title,
            description: metric
              ? `${study.description} ${datedMetricSummary(metric)}`
              : study.description,
            url: `${SITE}/case-studies/${study.slug}`,
            image: shot ? `${SITE}${shot}` : undefined,
            // "CaseStudy" is not a real schema.org type; model each item as an
            // Article, matching the detail-page schema.
            itemType: 'Article',
          }
        })}
      />
    </div>
  )
}
