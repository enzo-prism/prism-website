import { DisclosurePanel } from '@/components/prism/disclosure-panel'
import { OwnerDecision } from '@/components/prism/owner-decision'
import type { Metadata } from 'next'
import type { CSSProperties } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  Check,
  LayoutTemplate,
  Megaphone,
  MessageSquareQuote,
  type LucideIcon,
} from 'lucide-react'

import Footer from '@/components/footer'
import Navbar from '@/components/navbar'
import { OfferIconTile } from '@/components/pricing/offer-kit'
import BrowserFrame from '@/components/prism/browser-frame'
import { FaqList } from '@/components/prism/faq-list'
import FinalCta from '@/components/prism/final-cta'
import { Marquee } from '@/components/prism/marquee'
import { Reveal } from '@/components/prism/reveal'
import { Section, SectionHeader } from '@/components/prism/section'
import { SpotlightCard } from '@/components/prism/spotlight-card'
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
  PRISM_SERVICES,
  toServiceCardTitle,
  type PrismServiceId,
} from '@/lib/services'
import { WAITLIST_CTA } from '@/lib/waitlist'

import { SERVICE_VISUALS } from './service-visuals'

const SERVICE_ICONS: Record<PrismServiceId, LucideIcon> = {
  website: LayoutTemplate,
  content: Camera,
  ads: Megaphone,
  aeo: MessageSquareQuote,
}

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

const workflow = [
  {
    title: 'join the waitlist',
    description: 'Share your site and goal.',
  },
  {
    title: 'map the system',
    description: 'Find the highest-leverage fix first.',
  },
  {
    title: 'build the core',
    description: 'Ship the site, proof, and tracking.',
  },
  {
    title: 'improve and report',
    description: 'Layer channels and measure what moves.',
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
      'No. Most clients begin with website design or local visibility, then layer in content, ads, or AEO once the foundation is solid.',
  },
  {
    question: 'How do you decide what to prioritize first?',
    answer:
      'When your intake opens, we audit your site, listings, campaigns, and analytics, then align on the highest-leverage starting point for your market.',
  },
  {
    question: 'What industries do you work with?',
    answer:
      'We partner with dental and medical practices, hospitality brands, advisory firms, schools, nonprofits, and ambitious local leaders.',
  },
  {
    question: 'How do you measure success?',
    answer:
      'We track the calls, website inquiries, and bookings your tools report, then walk through what is driving results in plain English.',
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
  'group/link inline-flex min-h-10 items-center gap-1.5 rounded-sm text-sm font-medium text-foreground transition-colors hover:text-foreground/80 focus-visible:outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50'

export const metadata: Metadata = buildRouteMetadata({
  titleStem: 'Outsourced growth team for small businesses',
  description:
    'See how a small team scopes website design, content, advertising, and AEO around the customers your business wants to reach.',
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
          className="relative isolate overflow-hidden pb-20 pt-8 sm:pb-28 sm:pt-12"
        >
          <div aria-hidden="true" className="bg-grid absolute inset-x-0 top-0 -z-10 h-[44rem] opacity-60" />
          <div
            aria-hidden="true"
            className="absolute left-[-12rem] top-[-8rem] -z-10 h-[38rem] w-[min(56rem,140vw)] bg-[radial-gradient(closest-side,oklch(0.66_0.16_258/18%),transparent),radial-gradient(40%_45%_at_70%_70%,oklch(0.76_0.17_145/8%),transparent)] blur-2xl"
          />
          <div aria-hidden="true" className="bg-noise mask-fade-b absolute inset-0 -z-10 opacity-[0.05]" />

          <div className="prism-container grid items-end gap-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
            <div className="flex min-w-0 flex-col items-start">
              <div className="prism-rise" style={rise(0)}>
                <WaitlistStatus />
              </div>
              <h1
                id="services-hero-heading"
                className="text-display text-gradient prism-rise mt-6 max-w-[11ch] pb-2"
                style={rise(80)}
              >
                one team for your growth.
              </h1>
              <p
                className="text-lead prism-rise mt-5 max-w-[38ch] text-pretty text-muted-foreground"
                style={rise(160)}
              >
                Design, engineering, and marketing for small businesses. One senior team, built to convert.
              </p>
              <div
                className="prism-rise mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row"
                style={rise(240)}
              >
                <WaitlistButton location="services hero" size="xl" className="w-full sm:w-auto" />
                <Button asChild variant="outline" size="xl" className="group/compare w-full sm:w-auto">
                  <TrackedLink href="/pricing" label="compare offers" location="services hero">
                    Compare offers
                    <ArrowRight
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover/compare:translate-x-0.5"
                    />
                  </TrackedLink>
                </Button>
              </div>
            </div>

            <nav
              aria-label="Prism services"
              className="prism-rise min-w-0"
              style={rise(200)}
            >
              <ol className="overflow-hidden rounded-[2rem] border border-white/[0.08] bg-card/80 shadow-[0_40px_120px_-40px_oklch(0_0_0/90%),0_1px_0_0_oklch(1_0_0/6%)_inset] backdrop-blur-sm">
                {PRISM_SERVICES.map((service, index) => {
                  const Icon = SERVICE_ICONS[service.id]
                  return (
                    <li key={service.id} className="border-b border-white/[0.06] last:border-b-0">
                      <TrackedLink
                        href={service.href}
                        label={service.homeCta.toLowerCase()}
                        location="services hero index"
                        className="group/index flex items-center gap-4 px-5 py-5 transition-colors hover:bg-white/[0.03] focus-visible:outline-hidden focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring/50 sm:px-7 sm:py-6"
                      >
                        <span className="font-mono text-xs text-subtle">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <OfferIconTile>
                          <Icon aria-hidden="true" className="size-[18px]" />
                        </OfferIconTile>
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="text-[1.15rem] font-semibold tracking-[-0.025em] text-foreground">
                            {service.name}
                          </span>
                          <span className="text-pretty text-sm text-muted-foreground">
                            {service.navDescription}
                          </span>
                        </span>
                        <ArrowUpRight
                          aria-hidden="true"
                          className="size-5 shrink-0 text-subtle transition-[transform,color] duration-200 group-hover/index:-translate-y-0.5 group-hover/index:translate-x-0.5 group-hover/index:text-foreground"
                        />
                      </TrackedLink>
                    </li>
                  )
                })}
              </ol>
            </nav>
          </div>
        </section>

        {/* The four services */}
        <Section aria-labelledby="services-core-heading" className="pt-0 sm:pt-0">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <Reveal>
              <SectionHeader
                id="services-core-heading"
                eyebrow="Four services"
                title="one team for the whole path to a customer."
                titleClassName="max-w-[17ch]"
              />
            </Reveal>
            <TrackedLink
              href="/pricing"
              label="compare all four on pricing"
              location="services core"
              className={`${inlineLinkClassName} lg:mb-3`}
            >
              Compare all four on pricing
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover/link:translate-x-0.5"
              />
            </TrackedLink>
          </div>
          <ul className="mt-12 grid gap-4 md:grid-cols-2">
            {PRISM_SERVICES.map((service, index) => {
              const Icon = SERVICE_ICONS[service.id]
              const Visual = SERVICE_VISUALS[service.id]
              return (
                <li key={service.id} className="min-w-0">
                  <Reveal delay={index * 90} className="h-full">
                    <SpotlightCard className="group/service flex h-full flex-col">
                      <div aria-hidden="true" className="border-b border-white/[0.06]">
                        <Visual />
                      </div>
                      <div className="flex flex-1 flex-col p-6 sm:p-7">
                        <div className="flex items-center gap-3">
                          <OfferIconTile className="size-9 rounded-lg">
                            <Icon aria-hidden="true" className="size-4" />
                          </OfferIconTile>
                          <p className="text-eyebrow text-subtle">{service.name}</p>
                        </div>
                        <h3 className="text-heading mt-4 text-foreground">
                          {toServiceCardTitle(service.homeTitle)}
                        </h3>
                        <ul className="mt-4 flex flex-wrap gap-1.5">
                          {SERVICE_INCLUDES[service.id].map((item) => (
                            <li
                              key={item}
                              className="inline-flex h-7 items-center rounded-full border border-white/[0.08] bg-white/[0.025] px-2.5 text-[12px] text-muted-foreground"
                            >
                              {item}
                            </li>
                          ))}
                        </ul>
                        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-7">
                          <WaitlistButton
                            location={`services core · ${service.name}`}
                            href={service.primaryCta.href}
                            label={service.primaryCta.label}
                            variant="outline"
                            size="default"
                          />
                          <TrackedLink
                            href={service.href}
                            label={service.homeCta.toLowerCase()}
                            location={`services core · ${service.name}`}
                            className={inlineLinkClassName}
                          >
                            {service.homeCta}
                            <ArrowRight
                              aria-hidden="true"
                              className="size-4 transition-transform duration-200 group-hover/link:translate-x-0.5"
                            />
                          </TrackedLink>
                        </div>
                      </div>
                    </SpotlightCard>
                  </Reveal>
                </li>
              )
            })}
          </ul>
        </Section>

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
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-4 text-sm text-foreground/90 transition-colors hover:border-white/20 hover:bg-white/[0.07] focus-visible:outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {link.label}
                    <ArrowUpRight aria-hidden="true" className="size-3.5 text-subtle" />
                  </TrackedLink>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How it works */}
        <Section aria-labelledby="services-process-heading" className="pt-0 sm:pt-0">
          <div className="spectrum-rule relative isolate overflow-hidden rounded-[2rem] border border-white/[0.08] bg-card px-6 py-10 sm:px-10 sm:py-14 lg:px-14">
            <div aria-hidden="true" className="bg-dots mask-fade-b absolute inset-0 -z-10 opacity-[0.16]" />
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <SectionHeader
                id="services-process-heading"
                eyebrow="How it works"
                title="foundation first, then growth."
                titleClassName="max-w-[16ch]"
              />
              <TrackedLink
                href="/blog/prism-approach-small-business-growth"
                label="Read the small business growth approach"
                location="services growth approach"
                className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-foreground underline decoration-white/25 underline-offset-4 hover:decoration-white/70"
              >
                Read the full approach
                <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
              </TrackedLink>
            </div>
            <ol className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2 lg:grid-cols-4">
              {workflow.map((step, index) => (
                <li key={step.title} className="min-w-0 bg-card">
                  <Reveal delay={index * 80} className="flex h-full flex-col p-6">
                    <span className="font-mono text-xs text-subtle">
                      0{index + 1}
                    </span>
                    <h3 className="mt-6 text-[1.15rem] font-semibold tracking-[-0.025em] text-foreground">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-pretty text-sm leading-6 text-muted-foreground">
                      {step.description}
                    </p>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </Section>

        {/* Supporting capabilities + visible industry & specialist paths */}
        <Section aria-labelledby="services-capabilities-heading" className="py-10 sm:py-12">
          <div className="mb-8 rounded-2xl border border-white/[0.08] bg-card/60 p-6 sm:p-8">
            <p className="text-eyebrow text-subtle">Who we help &amp; specialist paths</p>
            <h2
              id="services-capabilities-heading"
              className="mt-2 text-xl font-semibold tracking-[-0.025em] text-foreground sm:text-2xl"
            >
              one senior team across industries and search channels.
            </h2>
            <p className="mt-2 max-w-[68ch] text-pretty text-sm leading-6 text-muted-foreground">
              Prism (Design Prism) builds custom websites, content systems, paid ads, and answer engine optimization (AEO) for independent small businesses. Explore how our system adapts by industry or specialist channel:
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
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 text-[13px] text-foreground/90 transition-colors hover:border-white/20 hover:bg-white/[0.07] focus-visible:outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {link.label}
                    <ArrowUpRight aria-hidden="true" className="size-3.5 text-subtle" />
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
                                className="inline-flex min-h-9 items-center rounded-full border border-white/10 bg-white/[0.03] px-3.5 text-[13px] text-foreground/90 transition-colors hover:border-white/20 hover:bg-white/[0.07] focus-visible:outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50"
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
                              className="group/case inline-flex min-h-9 items-center gap-1.5 rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50"
                            >
                              {caseStudy.label}
                              <ArrowUpRight
                                aria-hidden="true"
                                className="size-3.5 transition-transform duration-200 group-hover/case:-translate-y-0.5 group-hover/case:translate-x-0.5"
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
          title="start with the highest-leverage fix."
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
