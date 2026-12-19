import { OwnerDecision } from '@/components/prism/owner-decision'
import Link from 'next/link'
import { ArrowDown, ArrowRight, ArrowUpRight, BadgeCheck } from 'lucide-react'

import CaseStudiesList from '@/components/case-studies/CaseStudiesList'
import CaseStudyIndex from '@/components/case-studies/CaseStudyIndex'
import { PhoneFrame } from '@/components/case-studies/PhoneFrame'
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
import Navbar from '@/components/navbar'
import { ClientLogoRail } from '@/components/prism/client-logo-rail'
import { FinalCta } from '@/components/prism/final-cta'
import { Marquee } from '@/components/prism/marquee'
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

const railStudies = CURRENT_CASE_STUDIES.flatMap((study) => {
  const src = getMobileShot(study.slug)
  return src ? [{ slug: study.slug, client: study.client, src }] : []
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
      className="text-4xl font-semibold tracking-[-0.045em] text-foreground sm:text-5xl"
    />
  )
  return (
    <div className={`group/ledger relative p-5 sm:p-6 ${href ? 'transition-colors hover:bg-white/[0.03]' : ''} ${className ?? ''}`}>
      <dt className="text-eyebrow text-subtle">{label}</dt>
      <dd className="mt-3 flex items-baseline justify-between gap-2">
        {href ? (
          <Link
            href={href}
            aria-label={`${label}: ${value}. ${note}`}
            className="flex w-full items-baseline justify-between gap-2 after:absolute after:inset-0 focus-visible:outline-hidden focus-visible:after:ring-[3px] focus-visible:after:ring-inset focus-visible:after:ring-ring/50"
          >
            {count}
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 shrink-0 text-subtle transition-[transform,color] duration-300 group-hover/ledger:-translate-y-0.5 group-hover/ledger:translate-x-0.5 group-hover/ledger:text-foreground"
            />
          </Link>
        ) : count}
      </dd>
      <dd className="mt-2 text-[13px] leading-5 text-muted-foreground">{note}</dd>
    </div>
  )
}

function GalleryClosingTile() {
  return (
    <TrackedLink
      href={WAITLIST_CTA.href}
      label="Join the waitlist from work gallery tile"
      location="case studies gallery tile"
      className="group/next relative isolate flex h-full min-h-[19rem] flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-card p-6 transition-[transform,border-color] duration-300 hover:-translate-y-0.5 hover:border-white/[0.18] focus-visible:outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:p-7"
    >
      <span aria-hidden="true" className="bg-grid absolute inset-0 -z-10 opacity-70" />
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-3/4 bg-[radial-gradient(55%_70%_at_20%_100%,oklch(0.66_0.21_29/22%),transparent_70%),radial-gradient(55%_70%_at_85%_100%,oklch(0.66_0.16_258/26%),transparent_70%)]"
      />
      <span
        aria-hidden="true"
        className="absolute inset-x-[12%] bottom-0 -z-10 h-px bg-spectrum opacity-80"
      />
      <span className="inline-flex items-center gap-2 text-[13px] text-muted-foreground">
        <span className="prism-live-dot" aria-hidden="true" />
        Fully booked
      </span>
      <span className="block">
        <span className="block text-2xl font-semibold leading-tight tracking-[-0.035em] text-foreground sm:text-[1.75rem]">
          your business, next.
        </span>
        <span className="mt-3 block max-w-[30ch] text-sm leading-6 text-muted-foreground">
          The next intake starts in <WaitlistIntakeMonth />. Waitlist members
          get first pick.
        </span>
        <span className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors group-hover/next:bg-primary/90">
          {WAITLIST_CTA.label}
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform duration-200 group-hover/next:translate-x-0.5"
          />
        </span>
      </span>
    </TrackedLink>
  )
}

export default function CaseStudiesPage() {
  const galleryItems = galleryStudies.map((study, index) => {
    const metric = getVerifiedMetric(study)
    const featured = Boolean(metric) && (index === 0 || index === 3)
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
          host={getHostLabel(study.websiteUrl)}
          metric={metric}
          hasExplainerVideo={Boolean(study.explainerVideo)}
          featured={featured}
          compactOnMobile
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
          className="relative isolate overflow-x-clip pt-12 sm:pt-20"
        >
          <div
            aria-hidden="true"
            className="bg-grid absolute inset-x-0 top-0 -z-10 h-[760px] opacity-80"
          />
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-[-14rem] -z-10 h-[34rem] w-[70rem] max-w-[160vw] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,oklch(0.66_0.16_258/20%),transparent)] blur-2xl"
          />
          <div aria-hidden="true" className="bg-noise absolute inset-0 -z-10 opacity-[0.05]" />

          <div className="prism-container">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-end lg:gap-10">
              <div className="lg:col-span-7">
                <div className="prism-rise">
                  <WaitlistStatus />
                </div>
                <h1
                  id="work-hero-title"
                  className="prism-rise text-display text-gradient mt-8 max-w-[12ch] text-balance pb-2 [--rise-delay:80ms]"
                >
                  real businesses.{' '}
                  <span className="text-spectrum prism-spectrum-pan">
                    live sites.
                  </span>
                </h1>
                <p className="prism-rise text-lead mt-5 max-w-[40ch] text-pretty text-muted-foreground [--rise-delay:160ms]">
                  Follow a booking, a product inquiry or a practice handoff from the first click.
                </p>
                <div className="prism-rise mt-9 flex flex-col gap-3 sm:flex-row [--rise-delay:240ms]">
                  <WaitlistButton location="case studies hero" size="xl" />
                  <Button asChild variant="outline" size="xl">
                    <a href="#case-studies-list">
                      Browse the work
                      <ArrowDown aria-hidden="true" />
                    </a>
                  </Button>
                </div>
              </div>

              <div className="prism-rise lg:col-span-5 [--rise-delay:320ms]">
                <dl className="grid grid-cols-2 overflow-hidden rounded-2xl border border-white/[0.08] bg-card/70 shadow-[0_1px_0_0_oklch(1_0_0/5%)_inset] backdrop-blur-md">
                  <LedgerCell
                    label="Client stories"
                    value={String(ledger.stories)}
                    note="Published work for current clients."
                    className="border-b border-r border-white/[0.06]"
                  />
                  <LedgerCell
                    label="Locations"
                    value={String(ledger.locations)}
                    note={`Across ${ledger.countries} countries.`}
                    className="border-b border-white/[0.06]"
                  />
                  {highlights.map(({ study, metric }, index) => (
                    <LedgerCell
                      key={study.slug}
                      label={study.client}
                      value={metric.value}
                      note={metric.label}
                      href={`/case-studies/${study.slug}`}
                      className={index === 0 ? 'border-r border-white/[0.06]' : undefined}
                    />
                  ))}
                </dl>
                {metricSources.length > 0 ? (
                  <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-subtle">
                    <BadgeCheck aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                    <span>
                      {metricSources.join(' · ')}
                    </span>
                  </p>
                ) : null}
              </div>
            </div>
          </div>

          {railStudies.length > 0 ? (
            <div aria-hidden="true" className="relative mt-16 sm:mt-24">
              <div className="absolute inset-x-0 top-1/3 -z-10 mx-auto h-2/3 max-w-5xl bg-[radial-gradient(50%_60%_at_25%_60%,oklch(0.66_0.21_29/14%),transparent_70%),radial-gradient(50%_60%_at_75%_60%,oklch(0.63_0.19_295/16%),transparent_70%)] blur-2xl" />
              <Marquee duration={90} gap="1.25rem" pauseOnHover={false}>
                {railStudies.map((study) => (
                  <div key={study.slug} className="w-[148px] shrink-0 sm:w-[188px]">
                    <PhoneFrame
                      src={study.src}
                      alt=""
                      sizes="(min-width: 640px) 188px, 148px"
                    />
                  </div>
                ))}
              </Marquee>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background via-background/60 to-transparent" />
            </div>
          ) : null}

          <ClientLogoRail
            label="Loved by B2B and consumer brands"
            className="pt-14 sm:pt-16"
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
              eyebrow={`${ledger.stories} client stories`}
              title="proof you can click."
            />
          </Reveal>

          <div className="mt-12 sm:mt-14">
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
            { label: "Plan a boot fitting", href: "/case-studies/olympic-bootworks#walkthrough" },
            { label: "Inquire about a stay", href: "/case-studies/canary-cove#walkthrough" },
            { label: "Evaluate a B2B product", href: "/case-studies/mach-1" },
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
