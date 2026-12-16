export type SegmentKey =
  | 'consulting'
  | 'dental'
  | 'local'
  | 'nonprofit'
  | 'community'
  | 'hospitality'
  | 'education'
  | 'it'

type CaseStudyCategory =
  | 'dentistry'
  | 'retail'
  | 'education'
  | 'nonprofit'
  | 'consulting'
  | 'event'
  | 'private estate'
  | 'online community'
  | 'software'

export type CaseStudyExplainerVideo = {
  src: string
  poster?: string
  title: string
  summary: string
  keyMoments: string[]
  uploadDate: string
  duration?: string
  creatorName?: string
}

export function buildCloudinaryVideoPoster(videoUrl: string) {
  if (!videoUrl.includes('/video/upload/')) {
    return videoUrl
  }

  // Drop any delivery transformations (e.g. q_auto,vc_auto) before the
  // version segment — they target video codecs and don't apply to the
  // derived poster frame.
  return videoUrl
    .replace(
      /\/video\/upload\/(?:[^/]+\/)*?(v\d+\/)/,
      '/video/upload/so_0,q_auto/$1',
    )
    .replace(/\.mp4($|\?)/, '.jpg$1')
}

/**
 * A dated, source-attributed metric for a case study. Only publish values
 * verified against the named source (e.g. Google Search Console) — these
 * render publicly and feed search/AI citations. Publish only clearly favorable,
 * context-supported proof. Omit declines, marginal gains, and ambiguous raw
 * counts; use delivered-work narratives when no strong metric qualifies.
 * Keep the complete analytics record in verification docs, not this selection.
 */
export type CaseStudyResultMetric = {
  value: string
  label: string
  detail: string
  sourceName?: string
  dateRange?: string
  sourceUrl?: string
}

/**
 * Three-part narrative for the case study detail page. Source only from
 * previously published client-approved copy — no new claims or metrics.
 */
export type CaseStudyStory = {
  situation: string
  approach: string
  result: string
}

export type CaseStudyMeta = {
  id: string
  title: string
  client: string
  clientLogo?: string
  websiteUrl?: string
  category: CaseStudyCategory
  founder?: string
  industry: string
  location: string
  description: string
  slug: string
  segments: SegmentKey[]
  explainerVideo?: CaseStudyExplainerVideo
  structured?: {
    heroImage?: string
    heroVideoId?: string
    datePublished?: string
    dateModified?: string
    outcomes?: string[]
    results?: CaseStudyResultMetric[]
    story?: CaseStudyStory
    focus?: string
    scope?: string
    canonicalUrl?: string
  }
}

export const CASE_STUDIES: CaseStudyMeta[] = [
  {
    id: '25',
    title: 'Mach 1: a customer-led launch and the growth tools behind it',
    client: 'Mach 1',
    websiteUrl: 'https://mach1ai.com',
    category: 'software',
    industry: 'AI agent platform',
    location: 'Austin, TX',
    description:
      'Five customer films show how teams use Mach 1. Behind the scenes, Prism built tools for finding clips, planning posts and reviewing campaigns.',
    slug: 'mach-1',
    segments: ['it'],
    structured: {
      datePublished: '2026-10-18T00:00:00.000Z',
      dateModified: '2026-12-15T00:00:00.000Z',
      outcomes: [
        'mach1ai.com relaunched in October 2026 around five customer stories, each told in the customer’s own words with captioned films and sourced results.',
        'Support, sales, customer success, and operations each have their own page, and five everyday processes link from the homepage straight to the page that shows how they run.',
        'Tower, the product’s assistant, and the way the team works with customers are shown in illustrated scenes instead of described in jargon.',
        'A free AEO report gives visitors a useful reason to reach out before they are ready for a sales call.',
        'Behind the site, the growth team plans and measures content, reviews ads, and finds approved interview clips in private tools Prism built around how they work.',
      ],
      results: [
        {
          value: '+35%',
          label: 'Google Search clicks year over year',
          sourceName: 'Google Search Console',
          dateRange: 'Sep 1-Nov 30, 2025 vs Sep 1-Nov 30, 2026',
          detail:
            'Google Search sent 377 clicks to the site, up from 279 during the same three months in 2025. The period includes visits before and after the October relaunch.',
        },
      ],
      story: {
        situation:
          'Mach 1 builds AI agents with the teams who use them. Its customers were getting results worth talking about, and many said so on camera. That proof lived in hours of interview footage and scattered files, and the website was not yet the place a buyer could see it.',
        approach:
          'Prism rebuilt mach1ai.com around customers’ own words: captioned films, sourced results, a page for every team, and a calm, motion-led design. Behind the site, Prism built the tools the growth team works in: a content engine, an interview vault with checked transcripts, a campaign review room, and a growth plan.',
        result:
          'The new site launched in October 2026 with five customer stories, its results told in customers’ own words or sourced reports. The growth team plans, reviews, and measures in tools shaped around how it already works.',
      },
      focus: 'Customer-led launch',
      scope: 'Website, content, ads, internal tools',
      canonicalUrl: 'https://www.design-prism.com/case-studies/mach-1',
    },
  },
  {
    id: '1',
    title: 'Powering a Clear Practice Transition',
    client: 'Dr. Christopher B. Wong',
    clientLogo:
      'https://res.cloudinary.com/dhqpqfw6w/image/upload/v1771353638/Chris-Wong_avwdmb.webp',
    websiteUrl: 'https://www.chriswongdds.com',
    category: 'dentistry',
    founder: 'Dr. Christopher B. Wong',
    industry: 'Dentistry',
    location: 'Palo Alto, CA',
    description:
      'When a Palo Alto practice changed hands, patients needed to know who would see them, where to go and how to request a visit.',
    slug: 'dr-christopher-wong',
    segments: ['dental', 'local'],
    structured: {
      heroImage: 'https://www.design-prism.com/dr-wong-polaroids.png',
      heroVideoId: 'HrksJeYb02Q',
      datePublished: '2025-01-15T00:00:00.000Z',
      dateModified: '2026-12-15T00:00:00.000Z',
      outcomes: [
        'A personal introduction puts the new dentist’s name and face together.',
        'The practice’s local listings and reviews point to Dr. Wong and the Palo Alto office.',
        'Appointment requests and phone clicks are tracked separately.',
      ],
      results: [
        {
          value: '+44%',
          label: 'Google Search clicks year over year',
          sourceName: 'Google Search Console',
          dateRange: 'Sep 1-Nov 30, 2025 vs Sep 1-Nov 30, 2026',
          detail:
            'Google Search sent 279 clicks to the site, up from 194 during the same three months in 2025.',
        },
      ],
      story: {
        situation:
          'Dr. Wong took over an established Palo Alto practice through an M&A transition, the moment patients are most likely to quietly leave. The legacy website and operational stack were outdated, and the online presence still told the previous owner’s story.',
        approach:
          'Prism rebuilt the patient-facing brand and digital operations: a modern website with clear ownership messaging, strong SEO foundations, aligned local listings and review profiles, and AI-optimized Google campaigns, all reporting into one rhythm.',
        result:
          'Patients can meet Dr. Wong on video, check the Palo Alto office hours and request a visit. The same name and location appear on the practice’s local listings.',
      },
      focus: 'Dental M&A handoff',
      scope: 'Website, SEO, ads, AI stack',
      canonicalUrl:
        'https://www.design-prism.com/case-studies/dr-christopher-wong',
    },
  },
  {
    id: '2',
    title: 'Aligning Digital Excellence with Luxury Care',
    client: 'Exquisite Dentistry',
    clientLogo:
      'https://res.cloudinary.com/dhqpqfw6w/image/upload/v1771353638/Exquisite-dentistry_qp4a85.webp',
    websiteUrl: 'https://exquisitedentistryla.com/',
    category: 'dentistry',
    industry: 'High-End Dentistry',
    location: 'Los Angeles, CA',
    description:
      'A Los Angeles patient can compare cosmetic work in the smile gallery or go straight to scheduling a routine visit on Wilshire Boulevard.',
    slug: 'exquisite-dentistry',
    segments: ['dental', 'local'],
    structured: {
      dateModified: '2026-12-15T00:00:00.000Z',
      story: {
        situation:
          'Exquisite Dentistry had everything most practices want: years of reputation, elite cosmetic work, deep community trust, and a high-end patient base. But the website undersold all of it, and because search and maps still produced leads, touching the site felt risky.',
        approach:
          'Prism rebuilt the website and booking flow through an evidence-first, staged process: modern design that matches the in-person experience, SEO treated as something to protect and upgrade rather than collateral damage, and rebuilt forms, funnel, and attribution.',
        result:
          'Patients can browse the smile gallery and financing information before requesting a consultation. Someone who needs an exam or urgent visit can call from the first screen.',
      },
    },
    explainerVideo: {
      src: 'https://res.cloudinary.com/dhqpqfw6w/video/upload/q_auto,vc_auto/v1774726440/exquisite-case-study-notebook-lm_l5ruuq.mp4',
      title:
        'See the rebuild that turned legacy prestige into a modern growth engine',
      summary:
        'A quick breakdown of how Prism rebuilt the site, cleaned up the funnel, and protected discovery while bringing the digital experience up to the level of the practice.',
      keyMoments: [
        'Why the existing site was creating a premium-to-digital mismatch.',
        'How Prism rebuilt the website and booking flow without treating SEO like collateral damage.',
        'What changed in attribution, trust signals, and the long-term growth system.',
      ],
      uploadDate: '2026-03-28T00:00:00.000Z',
      creatorName: 'Enzo Sison',
    },
  },
  {
    id: '3',
    title: 'Olympic Bootworks in both Tahoe seasons',
    client: 'Olympic Bootworks',
    clientLogo:
      'https://res.cloudinary.com/dhqpqfw6w/image/upload/v1771353639/Olympic-bootworks_fwtza3.webp',
    websiteUrl: 'https://www.olympicbootworks.com',
    category: 'retail',
    industry: 'Ski & Bike Retail',
    location: 'Tahoe, CA',
    description:
      'Skiers can see how a custom fitting works and choose a Tahoe shop before they drive. In summer, riders can compare Fantic bikes and ask Buck about a specific model.',
    slug: 'olympic-bootworks',
    segments: ['local'],
    structured: {
      heroImage:
        'https://www.design-prism.com/case-studies/olympic-bootworks-home-desktop.jpg',
      heroVideoId: 'Cgi7CZHMYQ0',
      datePublished: '2025-02-15T00:00:00.000Z',
      dateModified: '2026-12-15T00:00:00.000Z',
      outcomes: [
        'The fitting guide walks through shell checks, custom footbeds and adjustments after the first day on snow.',
        'Olympic Valley and South Lake Tahoe each have a map, weekly hours and a direct number.',
        'A model page carries the bike name into the inquiry, so the first reply can address sizing and availability.',
      ],
      results: [
        {
          value: '+9%',
          label: 'Google Search clicks year over year',
          sourceName: 'Google Search Console',
          dateRange: 'Sep 1-Nov 30, 2025 vs Sep 1-Nov 30, 2026',
          detail:
            'Clicks rose from 1,050 to 1,147 despite fewer impressions. The share of search appearances that led to a click rose from 6.0% to 11.5%.',
        },
      ],
      story: {
        situation:
          'A skier driving to Tahoe needs to know which shop to visit and what happens in the fitting room. The old Squarespace page left much of that explanation to the staff.',
        approach:
          'Prism put the fitting process next to real shop photos. Each location has its own hours, map and contact details. We also moved the domain and email into accounts the shop controls.',
        result:
          'Skiers can call or email the right shop before setting out. Riders can see current pricing and start a test-ride inquiry with their chosen Fantic model already in the email.',
      },
      focus: 'Boot fitting and bike inquiries',
      scope: 'Two shops, fitting guide, Fantic catalog and email',
      canonicalUrl:
        'https://www.design-prism.com/case-studies/olympic-bootworks',
    },
  },
  {
    id: '4',
    title: 'Post‑M&A Relaunch with Measurable Growth',
    client: 'Laguna Beach Dental Arts',
    clientLogo:
      'https://res.cloudinary.com/dhqpqfw6w/image/upload/v1771353640/Laguna-Beach-dental-arts_syypqz.webp',
    category: 'dentistry',
    industry: 'Dentistry',
    location: 'Laguna Beach, CA',
    description:
      'New brand, custom website, multi‑channel acquisition and end‑to‑end tracking working in tandem.',
    slug: 'laguna-beach-dental-arts',
    segments: ['dental', 'local'],
    structured: {
      dateModified: '2026-08-30T00:00:00.000Z',
      story: {
        situation:
          'After a change in ownership, Laguna Beach Dental Arts needed a fast, confident relaunch. There was no structured SEO, no reliable ad pipeline, and inconsistent intake. Patient trust had to be preserved through the transition.',
        approach:
          'Prism partnered directly with the new owner-dentist to ship a complete relaunch: a clean visual identity and tone of voice, a fast mobile-first website with conversion-oriented UX, geo-targeted search campaigns with high-intent landing flows, and end-to-end tracking.',
        result:
          'The practice relaunched with brand, site, channels, and analytics working in tandem from day one, built to sustain momentum through the handoff and measure every step after it.',
      },
    },
  },
  {
    id: '5',
    title: 'Family‑Focused Website with Clear Conversion',
    client: 'Family First Smile Care',
    clientLogo:
      'https://res.cloudinary.com/dhqpqfw6w/image/upload/v1771353638/Family-First-Smile-Care_xo7qhz.webp',
    websiteUrl: 'https://famfirstsmile.com/',
    category: 'dentistry',
    founder: 'Dr. Tim J. Chuang',
    industry: 'Dentistry',
    location: 'Los Gatos, CA',
    description:
      'One Los Gatos office cares for several generations. Its site brings services, first-visit details and appointment requests together for the family member doing the planning.',
    slug: 'family-first-smile-care',
    segments: ['dental', 'local'],
    structured: {
      dateModified: '2026-12-15T00:00:00.000Z',
      story: {
        situation:
          'Family First Smile Care, founded and led by Dr. Tim J. Chuang, provides comprehensive dental care for all ages with a family-oriented approach, but its services, office comforts, and booking paths weren’t coming through clearly online.',
        approach:
          'Prism designed a modern website that makes it easy to understand services, appreciate the office amenities families care about, and book care quickly, with conversion tracking behind every flow.',
        result:
          'Parents can review the new patient information and request an appointment. Returning families have a separate link to pay a bill.',
      },
    },
  },
  {
    id: '6',
    title: 'Family Dentistry Growth System',
    client: 'Town Centre Dental',
    websiteUrl: 'https://www.towncentredental.net',
    category: 'dentistry',
    industry: 'Dentistry',
    location: 'Brentwood, CA',
    description:
      'Meet Dr. G, check insurance information and book a visit with the Brentwood office from the same page.',
    slug: 'town-centre-dental',
    segments: ['dental', 'local'],
    structured: {
      dateModified: '2026-12-15T00:00:00.000Z',
      results: [
        {
          value: '62%',
          label: 'engagement rate for organic search visits',
          sourceName: 'Google Analytics 4',
          dateRange: 'Sep 1-Nov 30, 2026',
          detail:
            'GA4 counted 98 of 158 organic search sessions as engaged, compared with 25% across all 546 sessions on the same site.',
        },
      ],
      story: {
        situation:
          'Town Centre Dental, led by Dr. Gerard “Dr. G” Banaga, provides comprehensive family dentistry in Brentwood, but the web presence didn’t make services easy to discover or appointments easy to book.',
        approach:
          'Prism modernized the practice’s web presence: clarified services and team pages, structured content and Google Business Profile work for local discovery, streamlined appointment paths, and end-to-end analytics from click to booked visit.',
        result:
          'Visitors can check the insurance page, see the office hours and reach appointment booking from the main navigation.',
      },
    },
  },
  {
    id: '7',
    title: 'Post‑M&A Relaunch for a Family Dental Practice',
    client: 'Grace Dental Santa Rosa',
    websiteUrl: 'https://www.tingjenjidds.com',
    category: 'dentistry',
    industry: 'Dentistry',
    location: 'Santa Rosa, CA',
    description:
      'A single home for two practices after a merger, with directions, new patient information and a guide to dental services in Santa Rosa.',
    slug: 'grace-dental-santa-rosa',
    segments: ['dental', 'local'],
    structured: {
      dateModified: '2026-12-15T00:00:00.000Z',
      results: [
        {
          value: '+93%',
          label: 'Google Search impressions year over year',
          sourceName: 'Google Search Console',
          dateRange: 'Sep 1-Nov 30, 2025 vs Sep 1-Nov 30, 2026',
          detail:
            'The site appeared in search results 4,137 times, up from 2,140. Clicks rose from 111 to 122.',
        },
      ],
      story: {
        situation:
          'After an M&A transition, Grace Dental in Santa Rosa, led by Dr. Tingjen Ji, needed a relaunch that preserved patient trust while building a modern acquisition engine.',
        approach:
          'Prism relaunched the brand and website post-M&A, built service hubs for exams, cleanings, implants, veneers, and whitening, stood up acquisition channels, and implemented end-to-end tracking.',
        result:
          'New patients can find Dr. Ji’s office on the map, review services from implants to routine care and reach the team directly.',
      },
    },
  },
  {
    id: '22',
    title: 'From GoDaddy Stock Site to Measurable Admissions Engine',
    client: 'Roseville Dental Academy',
    websiteUrl: 'https://www.rosevilledentalacademy.com',
    category: 'dentistry',
    founder: 'Dr. Michael Narodovich',
    industry: 'Dental Education',
    location: 'Roseville, CA',
    description:
      'A future dental assistant and a working professional renewing a certification need different answers. The school now gives each a starting point.',
    slug: 'roseville-dental-academy',
    segments: ['dental', 'local', 'education'],
    structured: {
      heroImage:
        'https://www.design-prism.com/case-studies/roseville-dental-academy-og.jpg',
      datePublished: '2026-05-22T00:00:00.000Z',
      dateModified: '2026-12-15T00:00:00.000Z',
      outcomes: [
        'The nine-week program has its own path for prospective students.',
        'Working dental staff can go directly to courses such as radiation safety, infection control and CPR.',
        'The admissions team can distinguish form submissions from phone clicks and course views.',
      ],
      results: [
        {
          value: '64%',
          label: 'engagement rate for organic search visits',
          sourceName: 'Google Analytics 4',
          dateRange: 'Sep 1-Nov 30, 2026',
          detail:
            'GA4 counted 2,232 of 3,512 organic search sessions as engaged, compared with 35% across all 12,847 sessions on the same site.',
        },
      ],
      story: {
        situation:
          'Roseville Dental Academy offers hands-on California dental assisting and certification courses, but its previous GoDaddy website limited how clearly prospective students could compare programs, understand schedules, and submit admissions inquiries.',
        approach:
          'Prism migrated the school to a custom Next.js admissions platform on Vercel with dedicated course pages, structured student inquiry forms, GA4 conversion tracking, Google Search Console monitoring, Hotjar replays, and an ElevenLabs AI assistant for common enrollment questions.',
        result:
          'Students can compare the nine-week dental assisting program with individual certifications before they inquire. The school can update each course as dates change.',
      },
      focus: 'Dental education admissions system',
      scope: 'Website migration, analytics, forms, AI assistant, search setup',
      canonicalUrl:
        'https://www.design-prism.com/case-studies/roseville-dental-academy',
    },
  },
  {
    id: '8',
    title: 'Building a Brand and Audience Engine for Bold Aging',
    client: 'Rebellious Aging',
    websiteUrl: 'https://rebelwithsuz.com',
    category: 'online community',
    founder: 'Suz Rohde',
    industry: 'Online Community',
    location: 'Los Gatos, CA',
    description:
      'Suz’s short videos lead into a library of essays, recipes and guides, with places for readers to join the conversation.',
    slug: 'rebellious-aging',
    segments: ['community'],
    structured: {
      dateModified: '2026-12-15T00:00:00.000Z',
      focus: 'Brand and audience engine',
      scope:
        'Brand identity, website, Substack, YouTube, TikTok, Facebook community, decks and print',
      outcomes: [
        'A defiant, warm brand identity (logo, color, and type) that reads more like a magazine than a generic wellness brand, applied consistently across web, social, and print.',
        'A content-first website at rebelwithsuz.com built for a growing library, search-first discovery, and clear paths from reader to community member.',
        'A Substack publication designed so Suz can publish essays and grow an owned email audience that does not depend on social algorithms.',
        'A YouTube channel established for long-form video that anchors the content series and feeds the rest of the ecosystem.',
        "A TikTok presence that turns the movement's point of view into short-form discovery and reach.",
        'A Facebook community built as the gathering place where readers become members and the conversation lives.',
        'Business cards, slide decks, and supporting collateral designed in the same system so every offline and presentation touchpoint matches the brand.',
      ],
      results: [
        {
          value: '30/30',
          label: 'days with a published post on YouTube or TikTok',
          sourceName: 'Ayrshare publishing history',
          dateRange: 'Nov 1-30, 2026',
          detail:
            'Suz published on every day of November. Of 79 posts, 64 went to both channels, for 73 YouTube and 70 TikTok publications.',
        },
      ],
      story: {
        situation:
          'Rebellious Aging is built on a sharp conviction: the mainstream narrative around aging is wrong. Founder Suz Rohde had a bold point of view and growing content, but no cohesive brand and no connected system to make it discoverable, hold a content library, and turn an audience into a community.',
        approach:
          'Prism built the whole stack: a defiant brand identity (logo, type, color, business cards, and slide decks), a content-first website at rebelwithsuz.com, and a multi-channel audience engine spanning Substack, YouTube, TikTok, and a Facebook community, all designed in one consistent voice and wired for content-led growth.',
        result:
          'A reader can start with a short video, find a recipe or guide on the site, subscribe to Suz’s writing or join the Facebook group.',
      },
      canonicalUrl:
        'https://www.design-prism.com/case-studies/rebellious-aging',
    },
  },
  {
    id: '9',
    title: 'Endodontic Growth System Launch',
    client: 'Wine Country Root Canal',
    websiteUrl: 'https://www.winecountryrootcanal.com',
    category: 'dentistry',
    industry: 'Dentistry',
    location: 'Santa Rosa, CA',
    description:
      'A Santa Rosa practice gives patients a direct route to urgent care and dentists a separate place to refer a patient.',
    slug: 'wine-country-root-canal',
    segments: ['dental', 'local'],
    structured: {
      dateModified: '2026-12-15T00:00:00.000Z',
      results: [
        {
          value: '+15%',
          label: 'Google Search clicks year over year',
          sourceName: 'Google Search Console',
          dateRange: 'Sep 1-Nov 30, 2025 vs Sep 1-Nov 30, 2026',
          detail:
            'Google Search sent 242 clicks to the site, up from 210 during the same three months in 2025.',
        },
      ],
      story: {
        situation:
          'Endodontics has a central tension: how do you communicate specialist expertise without amplifying patient fear? Wine Country Root Canal’s patients arrive anxious, often on referral, and most endodontic websites make that anxiety worse.',
        approach:
          'Prism built a calm, place-rooted brand drawing on the local landscape, service pages that explain root canals, retreatments, and apicoectomies in plain language, prominent doctor and testimonial content, frictionless booking, and SEO covering both patient and referring-dentist searches.',
        result:
          'Patients can read about a root canal and request an appointment, or call directly in an emergency. Referring dentists have their own entry in the navigation.',
      },
    },
  },
  {
    id: '10',
    title: 'Consulting Presence Refresh',
    client: 'sr4 Partners',
    websiteUrl: 'https://www.sr4partners.com',
    category: 'consulting',
    founder: 'Todd “Ish” Israelite',
    industry: 'Consulting',
    location: 'Evanston, IL',
    description:
      'Messaging clarity and modular web design that support enterprise transformation engagements.',
    slug: 'sr4-partners',
    segments: ['consulting'],
    structured: {
      dateModified: '2026-08-30T00:00:00.000Z',
      story: {
        situation:
          'Founding partner Todd “Ish” Israelite and the sr4 Partners team had decades of organizational-development work and a distinctive methodology (strategy, results, relationships, resilience), but a digital presence that communicated generic consulting instead of a specific point of view.',
        approach:
          'Prism refreshed the brand rather than replacing it, structured the site around sr4’s service areas (executive coaching, team effectiveness, culture transformation, and organizational design), and built the content architecture around the searches senior leaders actually use, with analytics across service areas.',
        result:
          'A presence that matches the caliber of the work: clear methodology, modern brand expression with continuity for existing clients, and visibility into how high-value prospects engage.',
      },
    },
    explainerVideo: {
      src: 'https://res.cloudinary.com/dhqpqfw6w/video/upload/q_auto,vc_auto/v1774726565/sr4-case-study-notebook-lm_ayuxeg.mp4',
      title:
        'Watch how Prism translated SR4’s methodology into a sharper digital presence',
      summary:
        'This explainer walks through the brand refresh, the narrative structure of the new site, and the search foundation Prism built so the right organizations can find SR4.',
      keyMoments: [
        'Where the old site undersold SR4’s consulting depth and point of view.',
        'How Prism modernized the brand without losing the firm’s existing equity.',
        'What changed in service clarity, organic discovery, and inbound-fit quality.',
      ],
      uploadDate: '2026-03-28T00:00:00.000Z',
      creatorName: 'Enzo Sison',
    },
  },
  {
    id: '11',
    title: 'Making Complex IT Services Clear',
    client: 'Infobell IT Solutions',
    websiteUrl: 'https://www.infobellit.com',
    category: 'consulting',
    industry: 'AI & Product Engineering',
    location: 'Bengaluru, India',
    description:
      'Buyers can explore Infobell’s engineering services and compare software products before contacting a regional office.',
    slug: 'infobell-it',
    segments: ['it'],
    structured: {
      dateModified: '2026-12-15T00:00:00.000Z',
      story: {
        situation:
          'Infobell IT Solutions is a Bengaluru-headquartered, global product-engineering company spanning artificial intelligence, high-performance computing, cloud-native development, performance engineering, and its own software products. Its breadth needed a clearer story than a generic IT-services website could provide.',
        approach:
          'Prism organized the website around Infobell’s current engineering capabilities and product portfolio, giving enterprise buyers clearer paths into AI, HPC, cloud modernization, performance optimization, and software solutions, with search and analytics supporting discovery.',
        result:
          'A technical buyer can compare the company’s AI and high-performance computing work, explore product frameworks and find a regional contact.',
      },
    },
    explainerVideo: {
      src: 'https://res.cloudinary.com/dhqpqfw6w/video/upload/q_auto,vc_auto/v1774726921/infobell-case-study-notebook-lm_rzpjwc.mp4',
      title:
        'See how Prism clarified Infobell’s AI and product-engineering story',
      summary:
        'A concise walkthrough of how Prism made a complex AI, HPC, and software portfolio easier for enterprise buyers to understand and discover.',
      keyMoments: [
        'Why Infobell’s breadth across AI, HPC, cloud, and software products needed a clearer narrative.',
        'How the website structure was redesigned around enterprise engineering capabilities and products.',
        'How search and analytics support discovery across Infobell’s global offering.',
      ],
      uploadDate: '2026-03-28T00:00:00.000Z',
      creatorName: 'Enzo Sison',
    },
  },
  {
    id: '12',
    title: 'Mission-Driven Web Refresh',
    client: 'Canary Foundation',
    websiteUrl: 'https://www.canaryfoundation.org',
    category: 'nonprofit',
    founder: 'Don Listwin',
    industry: 'Nonprofit',
    location: 'Palo Alto, CA',
    description:
      'A visitor can start with a question about early detection, follow a research team’s work and explore ways to fund it.',
    slug: 'canary-foundation',
    segments: ['nonprofit'],
    structured: {
      dateModified: '2026-12-15T00:00:00.000Z',
      results: [
        {
          value: '54%',
          label: 'engagement rate for organic search visits',
          sourceName: 'Google Analytics 4',
          dateRange: 'Sep 1-Nov 30, 2026',
          detail:
            'GA4 counted 303 of 560 organic search sessions as engaged, compared with 22% across all 2,605 sessions on the same site.',
        },
      ],
      story: {
        situation:
          'A donor might arrive with one type of cancer in mind. A researcher might want the latest team report. Both need a clear route through two decades of work.',
        approach:
          'Prism organized the research around four cancer programs and linked them to updates. The foundation’s history sits alongside the science, so visitors can also learn how the work began.',
        result:
          'Readers can follow a program down to individual projects. The giving page puts financial reports, online donations, matching gifts and other ways to help in one place.',
      },
    },
  },
  {
    id: '13',
    title: 'Story-First Nonprofit Hub',
    client: 'Belize Kids',
    websiteUrl: 'https://www.belizekids.org',
    category: 'nonprofit',
    founder: 'Don Listwin',
    industry: 'Nonprofit',
    location: 'San Pedro, Belize',
    description:
      'A donor can explore how Belize Kids supports children’s education and choose a program to support.',
    slug: 'belize-kids-foundation',
    segments: ['nonprofit'],
    structured: {
      dateModified: '2026-12-15T00:00:00.000Z',
      results: [
        {
          value: '+27%',
          label: 'Google Search clicks year over year',
          sourceName: 'Google Search Console',
          dateRange: 'Sep 1-Nov 30, 2025 vs Sep 1-Nov 30, 2026',
          detail:
            'Google Search sent 79 clicks to the site, up from 62 during the same three months in 2025.',
        },
      ],
      story: {
        situation:
          'Belize Kids, founded by Don Listwin, is rooted in real relationships with the communities it serves, but most donors are thousands of miles away. The site had to close that distance and earn trust from supporters with no prior connection to Belize.',
        approach:
          'Prism built a warm, vivid identity inspired by the Belize landscape, program storytelling that makes impact tangible, multiple giving pathways with clear impact statements, search architecture for donors actively looking for meaningful causes, and analytics across the donation funnel.',
        result:
          'Supporters can read about the programs, see who runs them and go directly to the giving page.',
      },
    },
  },
  {
    id: '14',
    title: 'Private Retreat Storytelling',
    client: 'Canary Cove',
    websiteUrl: 'https://canarycove.com',
    category: 'private estate',
    industry: 'Hospitality',
    location: 'San Pedro, Belize',
    description:
      'Explore a private beachfront estate on Ambergris Caye, compare seasonal rates by suite count and send the team a request for dates.',
    slug: 'canary-cove',
    segments: ['hospitality', 'local'],
    structured: {
      dateModified: '2026-12-15T00:00:00.000Z',
      results: [
        {
          value: '84%',
          label: 'engagement rate for organic search visits',
          sourceName: 'Google Analytics 4',
          dateRange: 'Sep 1-Nov 30, 2026',
          detail:
            'GA4 counted 92 of 109 organic search sessions as engaged, compared with 48% across all 1,338 sessions on the same site.',
        },
      ],
      story: {
        situation:
          'Canary Cove hosts one group at a time. A family choosing dates needs to know how everyone will fit, what the stay includes and how the season affects the price.',
        approach:
          'Prism paired a photo tour with a rates page organized by season and suite count. The booking request asks about the space, dates and party before collecting contact details.',
        result:
          'Guests can check the nightly rate and minimum stay before sharing their details. The team receives a request it can quote personally, with no payment taken at this step.',
      },
    },
  },
  {
    id: '15',
    title: 'Story-Led Emotional Learning Brand',
    client: 'We Are Saplings',
    websiteUrl: 'https://www.wearesaplings.com',
    category: 'education',
    founder: 'Clare Frattarola',
    industry: 'Children’s Emotional Learning',
    location: 'Los Angeles, CA',
    description:
      'Families and teachers can pair the Big Feelings Toolkit with free audio stories or explore a class together.',
    slug: 'we-are-saplings',
    segments: ['community', 'education'],
    structured: {
      dateModified: '2026-12-15T00:00:00.000Z',
      story: {
        situation:
          'Clare Frattarola wanted to give children a way to talk about difficult feelings with an adult. Families and teachers needed to see how the characters could help.',
        approach:
          'Prism built the original site around the characters and their stories. The current site pairs the card deck with audio that families can play together.',
        result:
          'A caregiver can listen to a story for free, look inside the toolkit and find a class from the same homepage.',
      },
    },
  },
  {
    id: '16',
    title: 'Specialty Dental Foundations',
    client: 'Coast Periodontics',
    websiteUrl: 'https://www.coastperiodontics.com',
    category: 'dentistry',
    founder: 'Dr. Bryce Chun',
    industry: 'Dentistry',
    location: 'San Luis Obispo, CA',
    description:
      'One site serves two audiences in San Luis Obispo. Patients can explore treatment options while dentists can go directly to referrals.',
    slug: 'coast-periodontics-and-laser-surgery',
    segments: ['dental', 'local'],
    structured: {
      dateModified: '2026-12-15T00:00:00.000Z',
      results: [
        {
          value: '61%',
          label: 'engagement rate for organic search visits',
          sourceName: 'Google Analytics 4',
          dateRange: 'Sep 1-Nov 30, 2026',
          detail:
            'GA4 counted 315 of 515 organic search sessions as engaged, compared with 41% across all 1,063 sessions on the same site.',
        },
      ],
      story: {
        situation:
          'Coast Periodontics, led by board-certified periodontist Dr. Bryce Chun, serves two audiences with opposite needs: anxious patients facing gum surgery and implants, and referring general dentists who need to see specialist authority before trusting a colleague with complex cases.',
        approach:
          'Prism built a calm-authority brand and a site that serves both: plain-language service pages that reassure rather than intimidate, credential depth for referring dentists, prominent testimonials, immediate booking, and local SEO covering both patient and professional referral searches.',
        result:
          'Patients can look up a procedure such as gum grafting before contacting the office. Dentists have a separate route for referrals.',
      },
    },
  },
  {
    id: '17',
    title: 'Transition Consulting Launchpad',
    client: 'Practice Transitions Institute',
    websiteUrl: 'https://www.practicetransitionsinstitute.com',
    category: 'consulting',
    founder: 'Dr. Michael Njo',
    industry: 'Consulting',
    location: 'San Mateo, CA',
    description:
      'Practice owners can explore valuations, compare sale options and prepare for a confidential conversation with Dr. Michael Njo.',
    slug: 'practice-transitions-institute',
    segments: ['consulting'],
    structured: {
      dateModified: '2026-12-15T00:00:00.000Z',
      results: [
        {
          value: '+14%',
          label: 'Google Search clicks year over year',
          sourceName: 'Google Search Console',
          dateRange: 'Sep 1-Nov 30, 2025 vs Sep 1-Nov 30, 2026',
          detail:
            'Google Search sent 99 clicks to the site, up from 87 during the same three months in 2025.',
        },
      ],
      story: {
        situation:
          'PTI had deep credibility in dental practice transitions, but its digital footprint did not look as credible as its track record, and dentists quietly researching transitions for months had little reason to stay and return.',
        approach:
          'Prism built the site around PTI’s six-stage process (discovery, valuation, deal navigation, transition support, protection, and next moves), with real client testimonials as trust infrastructure, a search-driven content hierarchy, local SEO, and analytics across the inquiry funnel.',
        result:
          'A practice owner can compare sale paths, explore Dr. Njo’s books or events and book a confidential consultation when ready.',
      },
    },
    explainerVideo: {
      src: 'https://res.cloudinary.com/dhqpqfw6w/video/upload/q_auto,vc_auto/v1774726719/pti-case-study-notebook-lm_j9ggam.mp4',
      title:
        'Watch how Prism turned PTI’s reputation into visible authority online',
      summary:
        'This walkthrough shows how Prism built the site, search presence, and trust infrastructure for a firm guiding dentists through one of the biggest decisions of their careers.',
      keyMoments: [
        'Why PTI needed a site built for long-consideration, trust-heavy decision-making.',
        'How Prism translated the six-stage process into a warmer, more authoritative web experience.',
        'What changed in local visibility, conversion paths, and analytics clarity.',
      ],
      uploadDate: '2026-03-28T00:00:00.000Z',
      creatorName: 'Enzo Sison',
    },
  },
  {
    id: '18',
    title: 'Leadership Retreat Digital Presence',
    client: 'Leadership Retreat',
    websiteUrl: 'https://www.dentistretreat.com',
    category: 'event',
    industry: 'Professional Development',
    location: 'Savannah, GA',
    description:
      'The June 2026 gathering in Savannah brought the three-day agenda, speakers and hotel details together in one place.',
    slug: 'leadership-retreat',
    segments: ['education', 'community'],
    structured: {
      dateModified: '2026-12-15T00:00:00.000Z',
      story: {
        situation:
          'Returning guests and first-time attendees needed to see what the Savannah retreat would offer before committing to a trip.',
        approach:
          'Prism paired a day-by-day program with speaker introductions, venue information and a look back at past retreats.',
        result:
          'For the June 4–6 event, guests could plan three days at Thompson Savannah, review the sessions and reach registration without searching separate emails.',
      },
    },
  },
  {
    id: '19',
    title: 'Guidance for dental practice owners',
    client: 'Dental Strategies',
    websiteUrl: 'https://www.michaelnjodds.com',
    category: 'consulting',
    founder: 'Dr. Michael Njo',
    industry: 'Dental Consulting',
    location: 'Bay Area, CA',
    description:
      'Dr. Michael Njo’s site helps dentists find guidance on starting, growing, valuing or selling a practice.',
    slug: 'michael-njo-dds',
    segments: ['dental', 'consulting'],
    structured: {
      dateModified: '2026-12-15T00:00:00.000Z',
      story: {
        situation:
          'A dentist starting a practice has different questions from an owner weighing a sale. Both need to understand Dr. Njo’s experience before sharing their plans.',
        approach:
          'The site groups consulting services around stages of ownership. Books, interviews and testimonials give visitors ways to explore Dr. Njo’s approach before a call.',
        result:
          'Owners can start with a resource, hear from other dentists and book a conversation about their own practice.',
      },
    },
  },
  {
    id: '20',
    title: 'Growth Systems for a Boutique Consultancy',
    client: 'Saorsa Growth Partners',
    websiteUrl: 'https://www.saorsapartners.com',
    category: 'consulting',
    industry: 'Consulting',
    location: 'San Francisco, CA',
    description:
      'Clarity, credibility, and lead capture for a focused advisory firm.',
    slug: 'saorsa-growth-partners',
    segments: ['consulting'],
    structured: {
      dateModified: '2026-10-04T00:00:00.000Z',
      story: {
        situation:
          'Saorsa Growth Partners is a focused advisory firm whose pipeline depends on credibility and the right inquiries, not volume. The firm needed clarity, trust, and lead capture, and it needed them fast.',
        approach:
          'Prism shipped fast-loading pages, concise offers, and inquiry paths designed to surface the right work, with search and analytics instrumentation in place from launch.',
        result:
          'Saorsa now has a focused digital presence with clear offers, credible positioning, and direct inquiry paths, supported by search and analytics instrumentation.',
      },
    },
  },
  {
    id: '21',
    title: 'Patient-First Dental Presence',
    client: 'Mataria Dental Group',
    websiteUrl: 'https://www.matariadentalgroup.com',
    category: 'dentistry',
    industry: 'Dentistry',
    location: 'Torrance, CA',
    description:
      'Modern, trusted web presence with clear services and booking paths.',
    slug: 'mataria-dental-group',
    segments: ['dental', 'local'],
    structured: {
      heroImage:
        'https://www.design-prism.com/case-studies/mataria-dental-group-home-desktop.jpg',
      datePublished: '2025-02-01T00:00:00.000Z',
      dateModified: '2026-08-30T00:00:00.000Z',
      outcomes: [
        'Mataria Dental Group relaunched with a modern dental website, aligned local listings, and structured analytics.',
        'Patients received a clear, human story about Dr. Mataria and why the transition benefits them.',
        'New channels and campaigns (Instagram, TikTok, giveaways) drove awareness with real video and team content.',
        'Prism captured scar tissue that shaped the later AI-native growth model.',
      ],
      story: {
        situation:
          'Mataria Dental Group was a recently acquired Torrance practice, and Prism’s first client. Like any healthcare M&A, the risk was patients quietly leaving when the practice changed hands, and without a measurement foundation any growth effort would be guesswork.',
        approach:
          'Prism built the digital and content engine: a modern website and aligned local listings, story-first content with real people and faces so patients had a clear reason to stay, awareness campaigns across Instagram and TikTok, and structured analytics underneath it all.',
        result:
          'Patients saw a human story instead of a corporate handoff, and the manual reps from this first build became the scar tissue that shaped Prism’s later AI-native growth model.',
      },
      focus: 'Dental M&A launch',
      scope: 'Website, listings, content, social ads, analytics',
      canonicalUrl:
        'https://www.design-prism.com/case-studies/mataria-dental-group',
    },
  },
  {
    id: '24',
    title: 'Planning a first visit to Waikiki Dental',
    client: 'Waikiki Dental',
    websiteUrl: 'https://waikikidental.com',
    category: 'dentistry',
    industry: 'Dentistry',
    location: 'Roseville, CA',
    description:
      'A Roseville practice explains sedation options, introduces the team and gives patients a choice of ways to schedule.',
    slug: 'waikiki-dental',
    segments: ['dental', 'local'],
    structured: {
      heroImage:
        'https://www.design-prism.com/case-studies/waikiki-dental-home-desktop.jpg',
      datePublished: '2026-09-04T00:00:00.000Z',
      dateModified: '2026-12-15T00:00:00.000Z',
      outcomes: [
        'Sedation has its own page for patients researching their first visit.',
        'The team and office photography show the practice before patients arrive.',
        'Online scheduling sits alongside call and text options.',
      ],
      results: [
        {
          value: '56%',
          label: 'engagement rate for organic search visits',
          sourceName: 'Google Analytics 4',
          dateRange: 'Sep 1-Nov 30, 2026',
          detail:
            'GA4 counted 77 of 137 organic search sessions as engaged, compared with 29% across all 1,542 sessions on the same site.',
        },
      ],
      story: {
        situation:
          'A patient who dreads a dental visit may have questions about sedation before they feel ready to book.',
        approach:
          'Prism paired real team photography with dedicated service pages. Information about IV sedation, implants and crowns sits alongside ways to contact the Roseville office.',
        result:
          'Patients can review care options at their own pace, choose a time online or call or text the front desk.',
      },
      focus: 'Dental website redesign',
      scope: 'Website, booking flow, local SEO, analytics',
      canonicalUrl: 'https://www.design-prism.com/case-studies/waikiki-dental',
    },
  },
  {
    id: '23',
    title: 'Clinical-Premium Redesign for a Family Practice',
    client: 'Sacramento Dental Medicine',
    websiteUrl: 'https://sacramentodentalmedicine.com',
    category: 'dentistry',
    industry: 'Dentistry',
    location: 'Antelope, CA',
    description:
      'Patients in Antelope can book routine care online or find the office number immediately when they need urgent help.',
    slug: 'sacramento-dental-medicine',
    segments: ['dental', 'local'],
    structured: {
      heroImage:
        'https://www.design-prism.com/case-studies/sacramento-dental-medicine-home-desktop.jpg',
      datePublished: '2026-09-04T00:00:00.000Z',
      dateModified: '2026-12-15T00:00:00.000Z',
      outcomes: [
        'Patients can reach urgent care instructions directly from the navigation.',
        'Routine visits have an online booking option.',
        'Doctor profiles and guides help families prepare for a first visit.',
      ],
      results: [
        {
          value: '59%',
          label: 'engagement rate for organic search visits',
          sourceName: 'Google Analytics 4',
          dateRange: 'Sep 1-Nov 30, 2026',
          detail:
            'GA4 counted 283 of 477 organic search sessions as engaged, compared with 20% across all 2,344 sessions on the same site.',
        },
      ],
      story: {
        situation:
          'Someone with a toothache needs the phone number quickly. A family choosing a new dentist may want to meet the doctors and check insurance first.',
        approach:
          'Prism separated the emergency call option from routine scheduling and organized services, doctor profiles and patient guides around common questions.',
        result:
          'The office address, phone number and online booking link are together at the top of the page. Patients can also find emergency instructions directly from the care menu.',
      },
      focus: 'Dental website redesign',
      scope: 'Website, scheduler UX, SEO schema, analytics',
      canonicalUrl:
        'https://www.design-prism.com/case-studies/sacramento-dental-medicine',
    },
  },
]

/**
 * The metric label without a relative period ("in the latest 90 days"), for
 * machine-readable surfaces that are read long after publication. The
 * visible label keeps its wording; pair this with the date window.
 */
export function undatedMetricLabel(metric: CaseStudyResultMetric): string {
  return metric.label
    .replace(
      /\s+in the latest(?: complete)? \d+(?:-day)?(?: days| window)?(?=[,.]|$)/i,
      '',
    )
    .trim()
}

/**
 * One self-contained sentence for structured data and AI-readable abstracts:
 * value, label, source, and the exact date window, so an answer engine that
 * quotes it months later still says when it was measured.
 */
export function datedMetricSummary(metric: CaseStudyResultMetric): string {
  const source = [metric.sourceName, metric.dateRange]
    .filter(Boolean)
    .join(': ')
  return `${metric.value} ${undatedMetricLabel(metric)}${source ? ` (${source})` : ''}.`
}

export function getCaseStudyMetric(slug: string, metricIndex = 0) {
  const metric = CASE_STUDIES.find((study) => study.slug === slug)?.structured
    ?.results?.[metricIndex]

  if (!metric) {
    throw new Error(`Missing measured result ${metricIndex} for ${slug}`)
  }

  return metric
}
