import { DisclosurePanel } from '@/components/prism/disclosure-panel'
import { OwnerDecision } from '@/components/prism/owner-decision'
import type { Metadata } from 'next'
import type { CSSProperties } from 'react'
import { ArrowRight, Check } from 'lucide-react'

import Footer from '@/components/footer'
import { GlassArt } from '@/components/light/glass-art'
import { PrismIcon } from '@/components/light/icons'
import Navbar from '@/components/navbar'
import ServiceSteps from '@/components/services/ServiceSteps'
import BrowserFrame from '@/components/prism/browser-frame'
import { FaqList } from '@/components/prism/faq-list'
import FinalCta from '@/components/prism/final-cta'
import { Marquee } from '@/components/prism/marquee'
import { Reveal } from '@/components/prism/reveal'
import { Section, SectionHeader } from '@/components/prism/section'
import { WaitlistButton } from '@/components/prism/waitlist-button'
import { WaitlistStatus } from '@/components/prism/waitlist-status'
import {
  BreadcrumbSchema,
  FAQSchema,
  ServiceSchema,
} from '@/components/schema-markup'
import TrackedLink from '@/components/tracked-link'
import { Button } from '@/components/ui/button'
import { buildRouteMetadata } from '@/lib/seo/metadata'
import {
  CANONICAL_SERVICE_SCHEMA_IDS,
  PRISM_SERVICE_BANDS,
  PRISM_SERVICE_GROUNDS,
  PRISM_SERVICES,
  toServiceCardTitle,
  type PrismServiceId,
} from '@/lib/services'
import { WAITLIST_CTA } from '@/lib/waitlist'

// Schema.org serviceType for each of the four services.
const SERVICE_SCHEMA_TYPES: Record<PrismServiceId, string> = {
  website: 'Website design',
  content: 'Content and social media marketing',
  ads: 'Paid advertising management',
  aeo: 'Answer engine optimization',
}

// What each core service includes, as scannable tags.
const SERVICE_INCLUDES: Record<PrismServiceId, readonly string[]> = {
  website: ['Custom design', 'Mobile-first build', 'Tracking & SEO'],
  content: ['Strategy & scripts', 'Video & photo', 'Channel publishing'],
  ads: ['Google, Meta & TikTok', 'Landing pages', 'Weekly tuning'],
  aeo: ['AI visibility audit', 'Crawler & schema setup', 'Monthly checks'],
}

type CoreService = {
  /** Stable list key (Title Case). */
  name: string
  /** Card title shown on the page (lowercase, sentence style). */
  title: string
  summary: string
  outcomes: string[]
  caseStudies: { label: string; href: string }[]
  learnMoreLinks?: { label: string; href: string }[]
}

// How the supporting work fits around the four services. (The ServiceSchema
// entries below describe the four services themselves.)
const coreServices: CoreService[] = [
  {
    name: 'Website & Experience Design',
    title: 'website and experience design',
    summary:
      'Brand-led design, copy, and engineering built to convert and managed end to end.',
    learnMoreLinks: [{ label: 'Website design', href: '/website-design' }],
    outcomes: [
      'Custom design, UX, and engineering',
      'Clean component architecture and content management',
      'Launch support, hosting, and ongoing care',
    ],
    caseStudies: [
      { label: 'Olympic Bootworks', href: '/case-studies/olympic-bootworks' },
      {
        label: 'Family First Smile Care',
        href: '/case-studies/family-first-smile-care',
      },
      { label: 'Infobell IT Solutions', href: '/case-studies/infobell-it' },
    ],
  },
  {
    name: 'Local Presence & Reviews',
    title: 'local presence and reviews',
    summary:
      'Accurate listings, structured review flows, and local search visibility across every map and directory.',
    learnMoreLinks: [
      { label: 'Local SEO agency and services', href: '/local-seo-agency' },
      { label: 'Dentist SEO', href: '/dental-practice-seo-expert' },
      { label: 'SEO audit service', href: '/seo/audit' },
      { label: 'AEO for AI search', href: '/aeo' },
    ],
    outcomes: [
      'Google, Apple, Yelp, and niche directory alignment',
      'Review generation and response workflows',
      'Local landing pages, schema, and reporting',
    ],
    caseStudies: [
      {
        label: 'Wine Country Root Canal',
        href: '/case-studies/wine-country-root-canal',
      },
      { label: 'Town Centre Dental', href: '/case-studies/town-centre-dental' },
    ],
  },
  {
    name: 'Paid Media & Creative',
    title: 'paid media and creative',
    summary:
      'Focused search and social campaigns paired with high-converting creative and landing pages.',
    learnMoreLinks: [
      { label: 'Ads', href: '/ads' },
      { label: 'Google Ads for dental practices', href: '/google/dental-ads' },
      { label: 'TikTok ads for dentists', href: '/tiktok-ads-for-dentists' },
    ],
    outcomes: [
      'Campaigns across Google, Meta, and TikTok',
      'Dedicated ad creative, landing pages, and attribution',
      'Weekly optimization and offer testing',
    ],
    caseStudies: [
      {
        label: 'Dr. Christopher B. Wong',
        href: '/case-studies/dr-christopher-wong',
      },
      {
        label: 'Exquisite Dentistry',
        href: '/case-studies/exquisite-dentistry',
      },
    ],
  },
  {
    name: 'Content & Communications',
    title: 'content and communications',
    summary:
      'Sustainable video, editorial, and email systems built to run without founder burnout.',
    learnMoreLinks: [
      { label: 'Content', href: '/content' },
      {
        label: 'Custom email for dental practices',
        href: '/custom-email-for-dental-practices',
      },
    ],
    outcomes: [
      'Editorial calendars and brand voice standards',
      'Short-form video, articles, and email production',
      'Reusable asset libraries and formats',
    ],
    caseStudies: [
      {
        label: 'Grace Dental Santa Rosa',
        href: '/case-studies/grace-dental-santa-rosa',
      },
      { label: 'Rebellious Aging', href: '/case-studies/rebellious-aging' },
    ],
  },
  {
    name: 'Analytics, Automation & Support',
    title: 'analytics, automation, and support',
    summary:
      'Clear attribution across calls, forms, and bookings, paired with practical workflow automation.',
    learnMoreLinks: [{ label: 'Reporting with Prism Grow', href: '/app' }],
    outcomes: [
      'Unified tracking for leads, calls, and bookings',
      'Automations for follow-up, reminders, and hand-offs',
      'Direct quarterly planning with the Prism team',
    ],
    caseStudies: [
      {
        label: 'Practice Transitions Institute',
        href: '/case-studies/practice-transitions-institute',
      },
      {
        label: 'Roseville Dental Academy',
        href: '/case-studies/roseville-dental-academy',
      },
    ],
  },
]

const WORKFLOW = [
  {
    title: 'join the waitlist',
    body: 'Share your site and goal.',
  },
  {
    title: 'find where people drop off',
    body: 'Finding you, trusting you, or reaching you.',
  },
  {
    title: 'fix it',
    body: 'Build it, ship it, and track it.',
  },
  {
    title: 'measure and repeat',
    body: 'See what changed and pick the next fix.',
  },
] as const

// Current clients only (lib/former-clients.ts lists the ones that must never
// appear here). Every slug has a real homepage capture in public/case-studies.
const WORK_RAIL = [
  { slug: 'olympic-bootworks', host: 'olympicbootworks.com', name: 'Olympic Bootworks' },
  { slug: 'dr-christopher-wong', host: 'chriswongdds.com', name: 'Dr. Christopher B. Wong' },
  { slug: 'belize-kids-foundation', host: 'belizekids.org', name: 'Belize Kids' },
  { slug: 'exquisite-dentistry', host: 'exquisitedentistryla.com', name: 'Exquisite Dentistry' },
  { slug: 'rebellious-aging', host: 'rebelwithsuz.com', name: 'Rebellious Aging' },
  { slug: 'canary-cove', host: 'canarycove.com', name: 'Canary Cove' },
  { slug: 'town-centre-dental', host: 'towncentredental.net', name: 'Town Centre Dental' },
  { slug: 'we-are-saplings', host: 'wearesaplings.com', name: 'We Are Saplings' },
] as const

const proofLinks = [
  { label: 'Olympic Bootworks', href: '/case-studies/olympic-bootworks' },
  {
    label: 'Dr. Christopher B. Wong',
    href: '/case-studies/dr-christopher-wong',
  },
  {
    label: 'Roseville Dental Academy',
    href: '/case-studies/roseville-dental-academy',
  },
] as const

const faqItems = [
  {
    question: 'Do I need every service to work with Prism?',
    answer:
      'No. We start where your business is losing people. Most clients begin with website design or local visibility, then add content, ads, or AEO when it would help.',
  },
  {
    question: 'How do you decide what to prioritize first?',
    answer:
      'When your intake opens, we look at your site, listings, campaigns, and analytics to see where people drop off: finding you, trusting you, reaching out, or hearing back. Then we agree on one outcome to improve first.',
  },
  {
    question: 'What industries do you work with?',
    answer:
      'We partner with dental and medical practices, hospitality brands, advisory firms, schools, nonprofits, and ambitious local leaders.',
  },
  {
    question: 'How do you measure success?',
    answer:
      'We count each step separately, because an inquiry is not a booked appointment and a booking is not a paying customer. We report the inquiries and bookings your tools record, use your own records for what happened next, and tell you what we still can’t see.',
  },
  {
    question: 'Can you collaborate with our internal team?',
    answer:
      'Yes. We work smoothly alongside internal marketing, operations, or front-office teams with shared reporting and clear ownership.',
  },
  {
    question: 'What does an engagement look like month to month?',
    answer:
      'Website Design is a scoped project with optional ongoing care. Content, Ads, and AEO run on a monthly cadence. Deliverables and rhythm are confirmed before work begins.',
  },
  {
    question: 'How do I start?',
    answer:
      'Join the waitlist. Prism is fully booked, so new partnerships open in monthly intakes and waitlist members get first pick.',
  },
] as const

const rise = (delay: number) =>
  ({ '--rise-delay': `${delay}ms` }) as CSSProperties

const inlineLinkClassName =
  'group/link inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-medium text-foreground transition-colors hover:text-foreground/80 focus-visible:outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50'

export const metadata: Metadata = buildRouteMetadata({
  titleStem: 'Outsourced growth team for small businesses',
  description:
    'Website design, content, ads, and AEO from one small team. We start with the weakest link between people discovering your business and choosing it.',
  path: '/services',
  ogImage: '/prism-opengraph.png',
})

export default function ServicesPage() {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1" id="main-content" tabIndex={-1}>
        {/* Hero */}
        <section
          aria-labelledby="services-hero-heading"
          className="relative pb-12 pt-10 sm:pb-16 sm:pt-16"
        >
          <div className="prism-container grid gap-x-14 gap-y-7 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] lg:items-end">
            <div className="flex min-w-0 flex-col items-start">
              <div className="prism-rise" style={rise(0)}>
                <WaitlistStatus />
              </div>
              <h1
                id="services-hero-heading"
                className="text-display mt-6 max-w-[11ch] pb-2"
              >
                one team for your growth.
              </h1>
            </div>
            <div className="prism-rise min-w-0 lg:pb-3" style={rise(120)}>
              <p className="text-lead max-w-[36ch] text-pretty text-muted-foreground">
                We find the weakest link between people discovering you and
                choosing you. Then we put the right service on it.
              </p>
              <div className="mt-7 flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap lg:flex-col lg:items-start">
                <WaitlistButton location="services hero" size="xl" className="w-full sm:w-auto" />
                <Button asChild variant="ghost" size="xl" className="w-full sm:w-auto lg:-ml-6">
                  <TrackedLink href="/pricing" label="compare offers" location="services hero">
                    Compare offers
                    <PrismIcon name="arrow" />
                  </TrackedLink>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* The four services, one room each */}
        <section aria-labelledby="services-core-heading" className="pb-16 sm:pb-24">
          <h2 id="services-core-heading" className="sr-only">
            one team for the whole path to a customer.
          </h2>
          <ul className="prism-container grid gap-5 md:grid-cols-2">
            {PRISM_SERVICES.map((service, index) => {
              return (
                <Reveal as="li" key={service.id} delay={(index % 2) * 80} className="flex min-w-0">
                  <article
                    data-icon-host=""
                    data-glass-host=""
                    className="dark caustic lift relative isolate flex w-full flex-col rounded-3xl text-foreground"
                    style={{ background: PRISM_SERVICE_GROUNDS[service.id] }}
                  >
                    <div className="flex flex-1 flex-col p-6 sm:p-9">
                      <div className="flex items-center gap-4">
                        <PrismIcon
                          name={service.id}
                          lit={PRISM_SERVICE_BANDS[service.id]}
                          className="size-9 shrink-0"
                        />
                        <h3 className="text-[2rem] font-semibold leading-none tracking-[-0.045em] [font-stretch:var(--display-width)] sm:text-[2.75rem]">
                          {service.name}
                        </h3>
                      </div>
                      <p className="mt-5 max-w-[34ch] text-pretty text-lg leading-snug text-foreground/90">
                        {toServiceCardTitle(service.homeTitle)}
                      </p>
                      <ul className="mt-5 grid gap-2 text-base text-foreground/80">
                        {SERVICE_INCLUDES[service.id].map((item) => (
                          <li key={item} className="flex items-center gap-2.5">
                            <PrismIcon name="check" className="size-5 shrink-0" />
                            {item}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-7">
                        <WaitlistButton
                          location={`services core · ${service.name}`}
                          href={service.primaryCta.href}
                          label={service.primaryCta.label}
                          className="relative z-20"
                        />
                        {/* Stretched over the tile; the button sits above it. */}
                        <TrackedLink
                          href={service.href}
                          label={service.homeCta.toLowerCase()}
                          location={`services core · ${service.name}`}
                          className="inline-flex min-h-11 items-center gap-2 text-base font-medium after:absolute after:inset-0 after:z-10 after:rounded-3xl after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-ring"
                        >
                          {service.homeCta}
                          <PrismIcon name="arrow" className="size-5" />
                        </TrackedLink>
                      </div>
                    </div>
                    <div className="relative aspect-[5/4] sm:aspect-[16/11]">
                      <GlassArt
                        id={service.id}
                        light="room"
                        turns
                        className="rounded-b-3xl [mask-image:linear-gradient(transparent,#000_26%)]"
                      />
                    </div>
                  </article>
                </Reveal>
              )
            })}
          </ul>
          <div className="prism-container mt-8">
            <TrackedLink
              href="/pricing"
              label="compare all four on pricing"
              location="services core"
              className={inlineLinkClassName}
            >
              Compare all four on pricing
              <PrismIcon name="arrow" className="size-5" />
            </TrackedLink>
          </div>
        </section>

        {/* Proof rail — live client sites right after the 4 visual service cards */}
        <section aria-labelledby="services-proof-heading" className="pb-16 pt-4 sm:pb-20">
          <div className="prism-container flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <Reveal>
              <SectionHeader
                id="services-proof-heading"
                eyebrow="Proof"
                title="proof in the wild."
                titleClassName="max-w-[12ch]"
              />
            </Reveal>
            <TrackedLink
              href="/case-studies"
              label="see all case studies"
              location="services proof"
              className={`${inlineLinkClassName} lg:mb-3`}
            >
              See all case studies
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover/link:translate-x-0.5"
              />
            </TrackedLink>
          </div>
          <Marquee
            duration={60}
            gap="1.25rem"
            className="mt-10 py-2"
            label="Client websites built by Prism"
          >
            {WORK_RAIL.map((site) => (
              <figure key={site.slug} className="w-[19rem] shrink-0 sm:w-[26rem]">
                <BrowserFrame
                  src={`/case-studies/${site.slug}-home-desktop.jpg`}
                  alt={`${site.name} website home page built by Prism`}
                  url={site.host}
                  sizes="(min-width: 640px) 26rem, 19rem"
                />
                <figcaption className="mt-3 text-sm text-muted-foreground">{site.name}</figcaption>
              </figure>
            ))}
          </Marquee>
          <div className="prism-container mt-8">
            <ul className="flex flex-wrap gap-2">
              {proofLinks.map((link) => (
                <li key={link.href}>
                  <TrackedLink
                    href={link.href}
                    label={link.label.toLowerCase()}
                    location="services proof"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] bg-white/[0.06] px-4 text-sm text-foreground/90 transition-colors hover:bg-white/[0.12] focus-visible:outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {link.label}
                    <ArrowRight aria-hidden="true" className="size-3.5 text-subtle" />
                  </TrackedLink>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How it works */}
        <ServiceSteps
          idPrefix="services"
          title="start with the weakest link."
          steps={WORKFLOW}
        >
          <TrackedLink
            href="/blog/prism-approach-small-business-growth"
            label="Read the small business growth approach"
            location="services growth approach"
            className={inlineLinkClassName}
          >
            Read the full approach
            <PrismIcon name="arrow" className="size-5" />
          </TrackedLink>
        </ServiceSteps>

        {/* Supporting capabilities + visible industry & specialist paths */}
        <Section aria-labelledby="services-capabilities-heading" className="py-10 sm:py-12">
          <div className="mb-8 rounded-2xl bg-card shadow-[var(--edge-light),var(--shadow-rest)] p-6 sm:p-8">
            <p className="text-eyebrow text-subtle">Who we help &amp; specialist paths</p>
            <h2
              id="services-capabilities-heading"
              className="mt-2 text-xl font-semibold tracking-[-0.025em] text-foreground sm:text-2xl"
            >
              one senior team across industries and search channels.
            </h2>
            <p className="mt-2 max-w-[68ch] text-pretty text-sm leading-6 text-muted-foreground">
              Prism (Design Prism) helps independent small businesses get attention and turn it into growth with custom websites, content systems, paid ads, and answer engine optimization (AEO). Explore how our system adapts by industry or specialist channel:
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {[
                { label: 'Dental practices', href: '/why-dental-practices-love-prism' },
                { label: 'Local shop owners', href: '/why-local-shop-owners-love-prism' },
                { label: 'Consulting firms', href: '/why-consulting-companies-love-prism' },
                { label: 'Online communities', href: '/why-online-community-founders-love-prism' },
                { label: 'Nonprofits', href: '/why-nonprofits-love-prism' },
                { label: 'SEO systems', href: '/seo' },
                { label: 'Local SEO agency', href: '/local-seo-agency' },
                { label: 'SEO audit', href: '/seo/audit' },
                { label: 'Google Ads for dentists', href: '/google/dental-ads' },
                { label: 'Prism Proof', href: '/proof' },
              ].map((link) => (
                <li key={link.href}>
                  <TrackedLink
                    href={link.href}
                    label={link.label.toLowerCase()}
                    location="services industry and specialist hub"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] bg-white/[0.06] px-3.5 text-[13px] text-foreground/90 transition-colors hover:bg-white/[0.12] focus-visible:outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {link.label}
                    <ArrowRight aria-hidden="true" className="size-3.5 text-subtle" />
                  </TrackedLink>
                </li>
              ))}
            </ul>
          </div>
          <DisclosurePanel
            eyebrow="Capabilities"
            summary="Explore all five supporting capability areas and specialist links"
            meta={`${coreServices.length} areas`}
          >
            <ul className="divide-y divide-white/[0.08]">
              {coreServices.map((service) => (
                <li key={service.name} className="grid gap-5 py-6 first:pt-0 last:pb-0 md:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] md:gap-8">
                  <div>
                    <h3 className="text-[1.1rem] font-semibold tracking-[-0.025em] text-foreground">
                      {service.title}
                    </h3>
                    <p className="mt-1.5 text-pretty text-sm leading-6 text-muted-foreground">
                      {service.summary}
                    </p>
                    <ul className="mt-3 space-y-1.5">
                      {service.outcomes.map((item) => (
                        <li key={item} className="flex gap-2.5 text-sm leading-6 text-muted-foreground">
                          <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-foreground" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex flex-col gap-4">
                    {service.learnMoreLinks?.length ? (
                      <div>
                        <p className="text-eyebrow text-subtle">Learn more</p>
                        <ul className="mt-2 flex flex-wrap gap-2">
                          {service.learnMoreLinks.map((link) => (
                            <li key={link.href}>
                              <TrackedLink
                                href={link.href}
                                label={link.label.toLowerCase()}
                                location="services capabilities"
                                className="inline-flex min-h-11 items-center rounded-[var(--radius-control)] bg-white/[0.06] px-3.5 text-[13px] text-foreground/90 transition-colors hover:bg-white/[0.12] focus-visible:outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50"
                              >
                                {link.label}
                              </TrackedLink>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    <div>
                      <p className="text-eyebrow text-subtle">Case studies</p>
                      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                        {service.caseStudies.map((caseStudy) => (
                          <li key={caseStudy.href}>
                            <TrackedLink
                              href={caseStudy.href}
                              label={caseStudy.label.toLowerCase()}
                              location="services capabilities case study"
                              className="group/case inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50"
                            >
                              {caseStudy.label}
                              <ArrowRight
                                aria-hidden="true"
                                className="size-3.5 transition-transform duration-200 group-hover/case:translate-x-0.5"
                              />
                            </TrackedLink>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </DisclosurePanel>
        </Section>

        {/* FAQ */}
        <Section aria-labelledby="services-faq-heading" className="pt-4 sm:pt-6">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <SectionHeader
                id="services-faq-heading"
                eyebrow="FAQ"
                title="before you pick a service."
                titleClassName="max-w-[13ch]"
              />
            </div>
            <FaqList items={faqItems} name="services-faq" />
          </div>
        </Section>

        <OwnerDecision
          eyebrow="Choosing a partner"
          title="start where you’re losing people."
          links={[
            { label: "In-house or outsourced?", href: "/blog/who-prism-is-for" },
            { label: "How we scope the work", href: "/pricing" },
          ]}
        />
        <FinalCta
          location="services final cta"
          title="one team for all of it."
          href={WAITLIST_CTA.href}
          headingId="services-final-cta-heading"
          secondary={{ label: 'See client wins', href: '/case-studies' }}
        />
      </main>
      <Footer />
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: 'https://www.design-prism.com' },
          { name: 'Services', url: 'https://www.design-prism.com/services' },
        ]}
      />
      {PRISM_SERVICES.map((service) => (
        <ServiceSchema
          key={`service-schema-${service.id}`}
          serviceId={CANONICAL_SERVICE_SCHEMA_IDS[service.id]}
          name={service.name}
          description={service.description}
          serviceType={SERVICE_SCHEMA_TYPES[service.id]}
          areaServed="United States"
        />
      ))}
      <FAQSchema questions={faqItems.map((item) => ({ ...item }))} />
    </div>
  )
}
