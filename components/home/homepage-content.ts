import { quotesData, isClientQuote } from '@/content/wall-of-love-data'
import { CASE_STUDIES, getCaseStudyMetric } from '@/lib/case-study-data'
import { FORMER_CLIENT_SLUGS } from '@/lib/former-clients'
import {
  CLIENT_SEARCH_GROWTH,
  CONNECTED_CLIENT_TRAFFIC,
  CASE_STUDY_VERIFIED_AT,
} from '@/lib/proof-metrics'

/*
 * Homepage copy and proof (2026-10 redesign). Copy follows the prism-writing
 * skill (prism-brand pack): lowercase headlines, no em dashes, no guarantees.
 * Every number here resolves from lib/proof-metrics.ts or a verified
 * case-study metric; never type a figure into this file.
 */

export type HomepageFAQBlock =
  | { type: 'paragraph'; content: string }
  | { type: 'list'; items: string[] }

export type HomepageFAQItem = {
  question: string
  answer: HomepageFAQBlock[]
}

const OLYMPIC_SEARCH_METRIC = getCaseStudyMetric('olympic-bootworks')
const PTI_SEARCH_METRIC = getCaseStudyMetric('practice-transitions-institute')

const formerClientSlugs = new Set<string>(FORMER_CLIENT_SLUGS)
const CURRENT_CASE_STUDIES = CASE_STUDIES.filter(
  (study) => !formerClientSlugs.has(study.slug),
)

export const HOMEPAGE_HERO = {
  titleLead: 'turn attention',
  titleAccent: 'into growth.',
  subheading:
    'You built something people love. We help the right people find it and choose it.',
  primaryCta: { label: 'Tell us about your business', href: '/waitlist' },
  secondaryCta: { label: 'See the work', href: '#work' },
  /** Client logo rail under the refraction scene. */
  logosLabel: 'Loved by B2B and consumer brands',
} as const

/** The film under the logos (HomeAttention): the h1, one scene at a time. */
export const HOMEPAGE_ATTENTION = {
  title: 'how attention becomes growth.',
  scenes: [
    { line: 'attention is everywhere.', note: 'Most of it scrolls right past.' },
    { line: 'we make it look at you.', note: 'Work worth stopping for, in front of the right people.' },
    { line: 'then we put it to work.', note: 'Four services, each doing its part of one job.' },
    { line: 'and turn it into growth.', note: 'You see what changed, every week.' },
  ],
} as const

export const HOMEPAGE_NUMBERS = {
  eyebrow: 'by the numbers',
  title: 'numbers, not adjectives.',
  description: 'Verified at the source.',
  note: `Search clicks verified ${CASE_STUDY_VERIFIED_AT}. We compared ${CLIENT_SEARCH_GROWTH.dateRange} in ${CLIENT_SEARCH_GROWTH.source}. The combined figure adds up all ${CLIENT_SEARCH_GROWTH.measuredSites} client sites with complete data in both years, including those that fell: ${CLIENT_SEARCH_GROWTH.clicks.toLocaleString('en-US')} clicks, up from ${CLIENT_SEARCH_GROWTH.previousClicks.toLocaleString('en-US')}. For ${CONNECTED_CLIENT_TRAFFIC.month}, we summed ${CONNECTED_CLIENT_TRAFFIC.source} new users across ${CONNECTED_CLIENT_TRAFFIC.connectedSites} measured client sites. Someone who visited two sites can count twice. Each dot stands for ten of them.`,
  stats: [
    {
      value: OLYMPIC_SEARCH_METRIC.value,
      label: 'Search clicks · Olympic Bootworks',
      source: OLYMPIC_SEARCH_METRIC.sourceName ?? 'Google Search Console',
      href: '/case-studies/olympic-bootworks',
    },
    {
      value: PTI_SEARCH_METRIC.value,
      label: 'Search clicks · PTI',
      source: PTI_SEARCH_METRIC.sourceName ?? 'Google Search Console',
      href: '/case-studies/practice-transitions-institute',
    },
    {
      value: CLIENT_SEARCH_GROWTH.value,
      label: `Search clicks · ${CLIENT_SEARCH_GROWTH.measuredSites} client sites together`,
      source: CLIENT_SEARCH_GROWTH.source,
      href: '/case-studies',
    },
    {
      value: CONNECTED_CLIENT_TRAFFIC.newUsers.toLocaleString('en-US'),
      label: `New users · ${CONNECTED_CLIENT_TRAFFIC.month}`,
      source: CONNECTED_CLIENT_TRAFFIC.source,
      href: '/case-studies',
    },
  ],
} as const

/** "what we do": the four services, one row each (HomeServices). */
export const HOMEPAGE_SERVICES = {
  eyebrow: 'what we do',
  title: 'four services. one job.',
  description: 'Get the right people to find you, then make it easy to choose you.',
  allServices: 'All services',
} as const

export type HomepageStory = {
  /** Case study slug; the panel links to /case-studies/<slug>. */
  slug: string
  company: string
  /** Who the client sells to. Drives the B2C / B2B label. */
  sellsTo: 'consumers' | 'businesses'
  industry: string
  location: string
  /** Host shown in the browser chrome. */
  host: string
  /** The thing that felt out of reach before Prism (our framing, not a quote). */
  impossible: string
  /** What Prism built, as short chips. */
  built: readonly string[]
  /** What is live now, paraphrasing the published case study result. */
  now: string
  /** Tall full-page captures that scroll inside the frames. */
  desktopImage: string
  mobileImage: string
}

/**
 * The four featured stories: two clients that sell to consumers (a dental
 * practice, a retailer) and two that sell to businesses (an advisory firm, a
 * software platform). The rest live on /case-studies. Every line
 * paraphrases the published case study in lib/case-study-data.ts; nothing
 * here is a client quote or a number. `slugs` mirrors the stories for the
 * former-client guard.
 */
export const HOMEPAGE_CASE_STUDIES = {
  eyebrow: 'the work',
  title: 'every business has an impossible.',
  description: `Four of our ${CURRENT_CASE_STUDIES.length} client stories.`,
  /** The link under the deck to every live site. */
  allWork: {
    label: `See all ${CURRENT_CASE_STUDIES.length} case studies`,
    href: '/case-studies',
  },
  /** The line above the mid-page waitlist invitation after the deck. */
  nextLine: 'your business could be the next story.',
  slugs: [
    'exquisite-dentistry',
    'olympic-bootworks',
    'practice-transitions-institute',
    'mach-1',
  ],
  stories: [
    {
      slug: 'exquisite-dentistry',
      company: 'Exquisite Dentistry',
      sellsTo: 'consumers',
      industry: 'High-end dentistry',
      location: 'Los Angeles, CA',
      host: 'exquisitedentistryla.com',
      impossible:
        'Match chair-side luxury online without risking search traffic.',
      built: ['Site rebuild', 'Booking flow', 'SEO protection', 'Attribution'],
      now: 'Editorial positioning, direct booking, and full attribution.',
      desktopImage: '/case-studies/scroll/exquisite-dentistry-desktop.webp',
      mobileImage: '/case-studies/scroll/exquisite-dentistry-mobile.webp',
    },
    {
      slug: 'olympic-bootworks',
      company: 'Olympic Bootworks',
      sellsTo: 'consumers',
      industry: 'Boot fitting and Fantic e-bikes',
      location: 'Tahoe, CA',
      host: 'olympicbootworks.com',
      impossible: 'Help skiers plan a fitting before the drive to Tahoe.',
      built: [
        'Fitting guide',
        'Shop hours and maps',
        'Fantic e-bike catalog',
        'Test-ride requests',
      ],
      now: 'Skiers can choose a shop. Riders can ask about a specific bike.',
      desktopImage: '/case-studies/scroll/olympic-bootworks-desktop.webp',
      mobileImage: '/case-studies/scroll/olympic-bootworks-mobile.webp',
    },
    {
      slug: 'practice-transitions-institute',
      company: 'Practice Transitions Institute',
      sellsTo: 'businesses',
      industry: 'Dental practice transitions',
      location: 'San Mateo, CA',
      host: 'practicetransitionsinstitute.com',
      impossible: 'Earn a dentist’s trust before they sell their life’s work.',
      built: [
        'Site rebuild',
        'Practice value estimator',
        'Client story library',
        'Seminar registration',
      ],
      now: 'Dentists can estimate what a practice is worth, compare ways to sell, and read what past clients say before the first call.',
      desktopImage:
        '/case-studies/scroll/practice-transitions-institute-desktop.webp',
      mobileImage:
        '/case-studies/scroll/practice-transitions-institute-mobile.webp',
    },
    {
      slug: 'mach-1',
      company: 'Mach 1',
      sellsTo: 'businesses',
      industry: 'AI agent platform',
      location: 'Austin, TX',
      host: 'mach1ai.com',
      impossible:
        'Show enterprise buyers what an AI agent delivers, in their peers’ own words.',
      built: [
        'Site rebuild',
        'Customer films',
        'Content engine',
        'Campaign review',
      ],
      now: 'A site led by customers’ own words and sourced results, with private tools behind it for content, interviews, and campaigns.',
      desktopImage: '/case-studies/scroll/mach-1-desktop.webp',
      mobileImage: '/case-studies/scroll/mach-1-mobile.webp',
    },
  ] satisfies readonly HomepageStory[],
} as const

export const HOMEPAGE_TESTIMONIALS = {
  eyebrow: 'wall of love',
  title: 'in their words.',
  description: 'Verbatim notes from the people we build for.',
  clientQuotes: quotesData.filter(
    (quote) => isClientQuote(quote) && !quote.requiresConsent,
  ),
} as const

export const HOMEPAGE_HOW_IT_WORKS = {
  eyebrow: 'how to get in',
  title: 'fully booked. here’s how to get in.',
  steps: [
    {
      title: 'apply in two minutes.',
      body: 'Share your site, focus, and goal.',
    },
    {
      title: 'we review every month.',
      body: 'We read every note and pick best-fit teams.',
    },
    {
      title: 'we build together.',
      body: 'Confirm scope and price, then ship.',
    },
  ],
} as const

export const HOMEPAGE_PRODUCTS = {
  eyebrow: 'products',
  title: 'built for our team. free for yours.',
  description: 'Free, open-source tools from our studio.',
} as const

export const HOMEPAGE_FINAL_CTA = {
  title: 'tell us your impossible.',
} as const

export const HOMEPAGE_FAQ = {
  eyebrow: 'faq',
  title: 'questions, answered.',
} as const

export const HOMEPAGE_FAQ_ITEMS: HomepageFAQItem[] = [
  {
    question: 'Is this only for dentists?',
    answer: [
      {
        type: 'paragraph',
        content:
          'No. We partner with consumer brands, advisory firms, schools, hospitality estates, nonprofits, and local leaders. Dental is a deep specialty alongside clients across categories.',
      },
    ],
  },
  {
    question: 'Who is a good fit for Prism?',
    answer: [
      {
        type: 'paragraph',
        content:
          'Owners and teams with a product or service their customers already love, room to take on more of them, and the time to follow up when people reach out. More attention won’t fix an offer that isn’t working yet, and we’ll say so if that’s what we see.',
      },
    ],
  },
  {
    question: 'What do you review when I join the waitlist?',
    answer: [
      {
        type: 'paragraph',
        content:
          'Your site, search visibility, reviews, and tracking. We look for the weakest link between someone discovering your business and choosing it, because that is where we would start.',
      },
    ],
  },
  {
    question: 'Do I need to understand SEO, ads, or AI search?',
    answer: [
      {
        type: 'paragraph',
        content:
          'No. Those are our tools, and they keep changing. We choose the ones your business needs, do the work, and report what changed in plain language.',
      },
    ],
  },
  {
    question: 'Can Prism help if we already have a website?',
    answer: [
      {
        type: 'paragraph',
        content:
          'Yes. Sometimes the right move is a ground-up rebuild. Other times it is fixing positioning, speed, conversion paths, or tracking first.',
      },
    ],
  },
  {
    question: 'What is the first step?',
    answer: [
      {
        type: 'paragraph',
        content:
          'Join the waitlist with your site and goals. We review applications for each monthly intake, reach out when a spot opens, and confirm scope and price before work starts.',
      },
    ],
  },
] as const
