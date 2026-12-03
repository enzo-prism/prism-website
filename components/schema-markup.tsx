import React from 'react'

import { CANONICAL_PRICING_OFFERS } from '@/lib/pricing-model'
import { CANONICAL_SERVICE_SCHEMA_IDS } from '@/lib/services'
import {
  datedMetricSummary,
  getCaseStudyMetric,
  undatedMetricLabel,
} from '@/lib/case-study-data'
import { resolveBlogAuthor } from '@/lib/blog-author'
import { PRISM_DISAMBIGUATION, PRISM_ENTITY_DESCRIPTION } from '@/lib/seo/rules'
import {
  schemaEntityId,
  schemaImage,
  videoContentUrl as getVideoContentUrl,
} from '@/lib/schema-helpers'

export { CANONICAL_SERVICE_SCHEMA_IDS }

export const serializeJsonLd = (data: unknown) =>
  JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')

const renderJsonLd = (data: unknown) => (
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
  />
)

type BreadcrumbItem = { name: string; url: string }

interface CaseStudySchemaProps {
  title: string
  description: string
  url: string
  imageUrl?: string
  datePublished?: string
  dateModified?: string
  clientName?: string
  clientUrl?: string
  industry?: string
  location?: string
  scope?: string
  outcome?: string
  results?: {
    value: string
    label: string
    detail: string
    sourceName?: string
    dateRange?: string
    sourceUrl?: string
  }[]
  breadcrumbs?: BreadcrumbItem[]
  organization?: {
    name: string
    url: string
    logo?: string
    sameAs?: string[]
  }
  video?: {
    name: string
    description: string
    embedUrl: string
    uploadDate?: string
    thumbnailUrl?: string
  }
  faq?: { question: string; answer: string }[]
}

export function CaseStudySchema({
  title,
  description,
  url,
  imageUrl,
  datePublished,
  dateModified,
  clientName,
  clientUrl,
  industry,
  location,
  scope,
  outcome,
  results,
  breadcrumbs,
  organization,
  video,
  faq,
}: CaseStudySchemaProps) {
  const schema: Record<string, unknown>[] = []

  if (breadcrumbs && breadcrumbs.length > 0) {
    schema.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        item: item.url,
      })),
    })
  }

  const organizationId = organization?.url
    ? schemaEntityId(organization.url, 'organization')
    : undefined
  const webpageId = `${url}#webpage`
  const videoId = video ? `${url}#video` : undefined

  // "CaseStudy" is not a valid schema.org type, so search engines and AI parsers
  // discard it. Model the case study as an Article (a recognized CreativeWork)
  // with the client as `about` and the result captured in `abstract`.
  schema.push({
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: title,
    name: title,
    description,
    url,
    mainEntityOfPage: { '@id': webpageId },
    image: imageUrl,
    datePublished,
    dateModified,
    articleSection: 'Case study',
    about: clientName
      ? { '@type': 'Organization', name: clientName, url: clientUrl }
      : undefined,
    author: organizationId ? { '@id': organizationId } : undefined,
    publisher: organizationId ? { '@id': organizationId } : undefined,
    subjectOf: videoId ? { '@id': videoId } : undefined,
    keywords: [industry, location, scope, 'Prism case study'].filter(Boolean),
    citation: results?.map((metric) => metric.detail),
    mentions: results?.map((metric) => ({
      '@type': 'PropertyValue',
      name: undatedMetricLabel(metric),
      value: metric.value,
      description: metric.dateRange
        ? `${metric.detail} Dates: ${metric.dateRange}.`
        : metric.detail,
      measurementTechnique: metric.sourceName,
      valueReference: metric.dateRange,
      url: metric.sourceUrl,
    })),
    abstract: outcome,
  })

  schema.push({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': webpageId,
    url,
    name: title,
    description,
    primaryImageOfPage: schemaImage(imageUrl),
    isPartOf: { '@id': 'https://www.design-prism.com/#website' },
    mainEntity: { '@id': `${url}#article` },
    about: clientName
      ? { '@type': 'Organization', name: clientName, url: clientUrl }
      : undefined,
  })

  // GlobalSchemaGraph already emits the full canonical Prism Organization node
  // on every page, so only emit an inline Organization node for third-party
  // organizations.
  if (
    organization &&
    organizationId &&
    organizationId !== 'https://www.design-prism.com/#organization'
  ) {
    schema.push({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': organizationId,
      name: organization.name,
      url: organization.url,
      logo: organization.logo,
      sameAs: organization.sameAs,
    })
  }

  if (video && videoId) {
    schema.push({
      '@context': 'https://schema.org',
      '@type': 'VideoObject',
      '@id': videoId,
      name: video.name,
      description: video.description,
      embedUrl: video.embedUrl,
      uploadDate: video.uploadDate,
      thumbnailUrl: video.thumbnailUrl ?? imageUrl,
      publisher: organizationId ? { '@id': organizationId } : undefined,
    })
  }

  if (faq && faq.length > 0) {
    schema.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    })
  }

  return renderJsonLd(schema)
}

export function GlobalSchemaGraph() {
  const wongImpressions = getCaseStudyMetric('dr-christopher-wong')
  const organization = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': 'https://www.design-prism.com/#organization',
    name: 'Prism',
    alternateName: 'Design Prism',
    // One entity description everywhere: public/llms.txt and
    // public/ai-data.json carry the same string (entity-description.test.ts).
    description: PRISM_ENTITY_DESCRIPTION,
    disambiguatingDescription: PRISM_DISAMBIGUATION,
    slogan: 'Impossible is temporary',
    foundingDate: '2023',
    founder: {
      '@type': 'Person',
      '@id': 'https://www.design-prism.com/#founder',
      name: 'Enzo Sison',
      jobTitle: 'Founder',
      url: 'https://www.design-prism.com/about',
      worksFor: { '@id': 'https://www.design-prism.com/#organization' },
      alumniOf: {
        '@type': 'CollegeOrUniversity',
        name: 'California Polytechnic State University, San Luis Obispo',
      },
      knowsAbout: [
        'website design and engineering',
        'local SEO',
        'answer engine optimization',
        'dental practice marketing',
        'paid search and social advertising',
      ],
      sameAs: [
        'https://www.enzosison.com',
        'https://x.com/NosisTheGod',
        'https://github.com/enzo-prism',
      ],
    },
    knowsAbout: [
      'dental practice marketing',
      'local SEO',
      'AI search optimization',
      'answer engine optimization',
      'conversion-first web design',
      'Google Business Profile optimization',
      'Google Ads',
      'review and reputation systems',
      'analytics and conversion tracking',
    ],
    subjectOf: [
      {
        '@type': 'Article',
        '@id':
          'https://www.design-prism.com/case-studies/dr-christopher-wong#article',
        name: 'Dr. Christopher B. Wong case study',
        url: 'https://www.design-prism.com/case-studies/dr-christopher-wong',
        abstract: datedMetricSummary(wongImpressions),
      },
      {
        '@type': 'Article',
        '@id':
          'https://www.design-prism.com/case-studies/roseville-dental-academy#article',
        name: 'Roseville Dental Academy case study',
        url: 'https://www.design-prism.com/case-studies/roseville-dental-academy',
        abstract: 'A modern admissions platform with clearer program paths, student inquiry forms, analytics, and AI assistant support.',
      },
      {
        '@type': 'Article',
        '@id':
          'https://www.design-prism.com/case-studies/olympic-bootworks#article',
        name: 'Olympic Bootworks case study',
        url: 'https://www.design-prism.com/case-studies/olympic-bootworks',
        abstract: 'Integrated Fantic catalog with current pricing, test-ride inquiries, and owned website and email infrastructure.',
      },
    ],
    url: 'https://www.design-prism.com',
    logo: 'https://www.design-prism.com/prism-logo.jpeg',
    email: 'support@design-prism.com',
    areaServed: ['United States', 'Canada', 'Global'],
    address: {
      '@type': 'PostalAddress',
      addressRegion: 'CA',
      addressCountry: 'US',
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'sales',
        email: 'support@design-prism.com',
        url: 'https://www.design-prism.com/waitlist',
        availableLanguage: ['English'],
      },
      {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: 'support@design-prism.com',
        url: 'https://www.design-prism.com/faq',
        availableLanguage: ['English'],
      },
    ],
    sameAs: [
      'https://www.instagram.com/the_design_prism/',
      'https://www.youtube.com/@the_design_prism',
      'https://www.tiktok.com/@the_design_prism',
      'https://www.linkedin.com/company/web-prism',
      'https://github.com/enzo-prism',
    ],
    // Prism's four services (Website Design, Content, Ads, AEO) as canonical offers so
    // AI/search engines see the core products. Values come from
    // lib/pricing-model.ts; do not hardcode here. Prism is at capacity and
    // every offer is scoped from the waitlist, so availability stays
    // LimitedAvailability and all Offer nodes stay price-free by policy.
    makesOffer: [
      {
        '@type': 'Offer',
        name: CANONICAL_PRICING_OFFERS.website.name,
        description: CANONICAL_PRICING_OFFERS.website.description,
        availability: 'https://schema.org/LimitedAvailability',
        url: 'https://www.design-prism.com/website-design',
        itemOffered: {
          '@type': 'Service',
          '@id': `https://www.design-prism.com/#${CANONICAL_SERVICE_SCHEMA_IDS.website}`,
          name: CANONICAL_PRICING_OFFERS.website.name,
          url: 'https://www.design-prism.com/website-design',
        },
      },
      {
        '@type': 'Offer',
        name: CANONICAL_PRICING_OFFERS.content.name,
        description: CANONICAL_PRICING_OFFERS.content.description,
        availability: 'https://schema.org/LimitedAvailability',
        url: 'https://www.design-prism.com/content',
        itemOffered: {
          '@type': 'Service',
          '@id': `https://www.design-prism.com/#${CANONICAL_SERVICE_SCHEMA_IDS.content}`,
          name: CANONICAL_PRICING_OFFERS.content.name,
          url: 'https://www.design-prism.com/content',
        },
      },
      {
        '@type': 'Offer',
        name: CANONICAL_PRICING_OFFERS.ads.name,
        description: CANONICAL_PRICING_OFFERS.ads.description,
        availability: 'https://schema.org/LimitedAvailability',
        url: 'https://www.design-prism.com/ads',
        itemOffered: {
          '@type': 'Service',
          '@id': `https://www.design-prism.com/#${CANONICAL_SERVICE_SCHEMA_IDS.ads}`,
          name: CANONICAL_PRICING_OFFERS.ads.name,
          url: 'https://www.design-prism.com/ads',
        },
      },
      {
        '@type': 'Offer',
        name: CANONICAL_PRICING_OFFERS.aeo.name,
        description: CANONICAL_PRICING_OFFERS.aeo.description,
        availability: 'https://schema.org/LimitedAvailability',
        url: 'https://www.design-prism.com/aeo',
        itemOffered: {
          '@type': 'Service',
          '@id': `https://www.design-prism.com/#${CANONICAL_SERVICE_SCHEMA_IDS.aeo}`,
          name: CANONICAL_PRICING_OFFERS.aeo.name,
          url: 'https://www.design-prism.com/aeo',
        },
      },
    ],
  }

  const website = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': 'https://www.design-prism.com/#website',
    name: 'Prism',
    url: 'https://www.design-prism.com',
    hasPart: [
      {
        '@type': 'CollectionPage',
        '@id': 'https://www.design-prism.com/case-studies#collection',
        name: 'Prism case studies',
        url: 'https://www.design-prism.com/case-studies',
      },
      {
        '@type': 'WebPage',
        '@id': 'https://www.design-prism.com/proof#webpage',
        name: 'Prism Proof',
        url: 'https://www.design-prism.com/proof',
      },
      {
        '@type': 'WebPage',
        '@id': 'https://www.design-prism.com/wall-of-love#webpage',
        name: 'Prism client testimonials',
        url: 'https://www.design-prism.com/wall-of-love',
      },
    ],
    publisher: { '@id': 'https://www.design-prism.com/#organization' },
  }

  return renderJsonLd([organization, website])
}

export function BreadcrumbSchema({ items }: { items: BreadcrumbItem[] }) {
  if (!items || items.length === 0) return null

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }

  return renderJsonLd(schema)
}

interface WebPageSchemaProps {
  name: string
  description?: string
  url: string
  image?: string | string[]
  isPartOfId?: string
}

export function WebPageSchema({
  name,
  description,
  url,
  image,
  isPartOfId = 'https://www.design-prism.com/#website',
}: WebPageSchemaProps) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    name,
    description,
    url,
    primaryImageOfPage: schemaImage(image),
    isPartOf: isPartOfId ? { '@id': isPartOfId } : undefined,
  }

  return renderJsonLd(data)
}

interface CollectionPageSchemaProps {
  name: string
  description?: string
  url: string
  isPartOfId?: string
}

export function CollectionPageSchema({
  name,
  description,
  url,
  isPartOfId = 'https://www.design-prism.com/#website',
}: CollectionPageSchemaProps) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${url}#collection`,
    name,
    description,
    url,
    isPartOf: isPartOfId ? { '@id': isPartOfId } : undefined,
  }

  return renderJsonLd(data)
}

type ItemListEntry = {
  name: string
  url: string
  description?: string
  image?: string | string[]
  itemType?: string
}

interface ItemListSchemaProps {
  id?: string
  name: string
  items: ItemListEntry[]
  itemType?: string
  url?: string
}

export function ItemListSchema({
  id,
  name,
  items,
  itemType = 'CreativeWork',
  url,
}: ItemListSchemaProps) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': id || (url ? `${url}#itemlist` : undefined),
    name,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': item.itemType || itemType,
        name: item.name,
        description: item.description,
        url: item.url,
        image: item.image,
      },
    })),
  }

  return renderJsonLd(data)
}

interface PersonSchemaProps {
  personId: string
  name: string
  jobTitle: string
  description: string
  image: string
  url: string
  sameAs?: string[]
}

export function PersonSchema({
  personId,
  name,
  jobTitle,
  description,
  image,
  url,
  sameAs,
}: PersonSchemaProps) {
  const isFounder = personId === 'enzo-sison'
  const node = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': isFounder
      ? 'https://www.design-prism.com/#founder'
      : schemaEntityId(url, personId),
    name,
    jobTitle,
    description,
    image,
    url,
    sameAs,
    ...(isFounder
      ? {
          worksFor: { '@id': 'https://www.design-prism.com/#organization' },
          alumniOf: {
            '@type': 'CollegeOrUniversity',
            name: 'California Polytechnic State University, San Luis Obispo',
          },
          knowsAbout: [
            'website design and engineering',
            'local SEO',
            'answer engine optimization',
            'dental practice marketing',
            'paid search and social advertising',
          ],
        }
      : {}),
  }

  return renderJsonLd(node)
}

interface BlogPostSchemaProps {
  title: string
  description: string
  url: string
  imageUrl?: string
  datePublished?: string
  dateModified?: string
  authorName?: string
}

export function BlogPostSchema({
  title,
  description,
  url,
  imageUrl,
  datePublished,
  dateModified,
  authorName = 'Prism',
}: BlogPostSchemaProps) {
  const author = resolveBlogAuthor(authorName)
  const data = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description,
    url,
    mainEntityOfPage: url,
    image: imageUrl,
    datePublished,
    dateModified: dateModified || datePublished,
    author:
      author.kind === 'organization'
        ? {
            '@type': 'Organization',
            '@id': 'https://www.design-prism.com/#organization',
            name: 'Prism',
          }
        : author.kind === 'founder'
          ? {
              '@type': 'Person',
              '@id': 'https://www.design-prism.com/#founder',
              name: author.name,
              url: 'https://www.design-prism.com/about',
            }
          : { '@type': 'Person', name: author.name },
    publisher: {
      '@type': 'Organization',
      '@id': 'https://www.design-prism.com/#organization',
      name: 'Prism',
      logo: {
        '@type': 'ImageObject',
        url: 'https://www.design-prism.com/prism-logo.jpeg',
      },
    },
  }

  return renderJsonLd(data)
}

interface HowToSchemaProps {
  name: string
  description: string
  totalTime?: string
  supplies?: string[]
  tools?: string[]
  steps?: { name: string; text: string }[]
}

export function HowToSchema({
  name,
  description,
  totalTime,
  supplies,
  tools,
  steps,
}: HowToSchemaProps) {
  const howToSteps = steps ?? []
  const data = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name,
    description,
    totalTime,
    supply: supplies?.map((item) => ({ '@type': 'HowToSupply', name: item })),
    tool: tools?.map((item) => ({ '@type': 'HowToTool', name: item })),
    step: howToSteps.map((step, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: step.name,
      text: step.text,
    })),
  }

  return renderJsonLd(data)
}

interface FAQSchemaProps {
  questions: { question: string; answer: string }[]
}

export function FAQSchema({ questions }: FAQSchemaProps) {
  if (!questions || questions.length === 0) return null

  const data = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions.map((qa) => ({
      '@type': 'Question',
      name: qa.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: qa.answer,
      },
    })),
  }

  return renderJsonLd(data)
}

interface ServiceSchemaProps {
  serviceId: string
  name: string
  description: string
  serviceType?: string
  areaServed?: string | string[]
  offerDetails?: {
    name: string
    description?: string
    price?: string
    priceCurrency?: string
    priceRange?: string
    billingPeriod?: string
    availability?: string
    businessFunction?: string
    url?: string
  }
  aggregateRating?: Record<string, unknown>
}

export function ServiceSchema({
  serviceId,
  name,
  description,
  serviceType,
  areaServed,
  offerDetails,
  aggregateRating: _aggregateRating,
}: ServiceSchemaProps) {
  const offer =
    offerDetails && Object.keys(offerDetails).length > 0
      ? {
          '@type': 'Offer',
          name: offerDetails.name,
          description: offerDetails.description,
          price: offerDetails.price,
          priceCurrency: offerDetails.priceCurrency,
          priceSpecification:
            offerDetails.priceRange || offerDetails.billingPeriod
              ? {
                  '@type': 'PriceSpecification',
                  price: offerDetails.price,
                  priceCurrency: offerDetails.priceCurrency,
                  billingPeriod: offerDetails.billingPeriod,
                  priceRange: offerDetails.priceRange,
                }
              : undefined,
          priceRange: offerDetails.priceRange,
          availability: offerDetails.availability,
          businessFunction: offerDetails.businessFunction,
          url: offerDetails.url,
        }
      : undefined

  const data = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `https://www.design-prism.com/#${serviceId}`,
    name,
    description,
    serviceType,
    areaServed,
    provider: {
      '@type': 'Organization',
      '@id': 'https://www.design-prism.com/#organization',
      name: 'Prism',
      url: 'https://www.design-prism.com',
    },
    offers: offer,
  }

  return renderJsonLd(data)
}

interface VideoObjectSchemaProps {
  videoId: string
  name: string
  description: string
  thumbnailUrl: string
  uploadDate?: string
  embedUrl?: string
  contentUrl?: string
  creatorName?: string
  /** Defaults to Person, which is what every MDX caller already means. */
  creatorType?: 'Person' | 'Organization'
  /** Links the creator to a known entity, e.g. Prism's #organization. */
  creatorId?: string
  duration?: string
}

export function VideoObjectSchema({
  videoId,
  name,
  description,
  thumbnailUrl,
  uploadDate,
  embedUrl,
  contentUrl,
  creatorName,
  creatorType = 'Person',
  creatorId,
  duration,
}: VideoObjectSchemaProps) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    '@id': `${contentUrl || embedUrl || videoId}#${videoId}`,
    name,
    description,
    thumbnailUrl,
    uploadDate,
    embedUrl,
    contentUrl: getVideoContentUrl(contentUrl),
    creator: creatorName
      ? {
          '@type': creatorType,
          ...(creatorId ? { '@id': creatorId } : {}),
          name: creatorName,
        }
      : undefined,
    duration,
  }

  return renderJsonLd(data)
}

interface PodcastSeriesSchemaProps {
  seriesId: string
  name: string
  description: string
  url: string
  image?: string
  sameAs?: string[]
}

export function PodcastSeriesSchema({
  seriesId,
  name,
  description,
  url,
  image,
  sameAs,
}: PodcastSeriesSchemaProps) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'PodcastSeries',
    '@id': `${url}#${seriesId}`,
    name,
    description,
    url,
    image,
    sameAs,
  }

  return renderJsonLd(data)
}

interface PodcastEpisodeSchemaProps {
  episodeId: string
  seriesId: string
  name: string
  description: string
  url: string
  videoEmbedUrl?: string
  videoContentUrl?: string
  thumbnailUrl?: string
  datePublished?: string
}

export function PodcastEpisodeSchema({
  episodeId,
  seriesId,
  name,
  description,
  url,
  videoEmbedUrl,
  videoContentUrl,
  thumbnailUrl,
  datePublished,
}: PodcastEpisodeSchemaProps) {
  const associatedMedia =
    videoEmbedUrl && thumbnailUrl && datePublished
      ? {
          '@type': 'VideoObject',
          name,
          description,
          thumbnailUrl,
          uploadDate: datePublished,
          embedUrl: videoEmbedUrl,
          contentUrl: getVideoContentUrl(videoContentUrl),
        }
      : undefined

  const data = {
    '@context': 'https://schema.org',
    '@type': 'PodcastEpisode',
    '@id': schemaEntityId(url, episodeId),
    partOfSeries: {
      '@type': 'PodcastSeries',
      '@id': `https://www.design-prism.com/podcast#${seriesId}`,
    },
    name,
    description,
    url,
    datePublished,
    associatedMedia,
  }

  return renderJsonLd(data)
}

interface SoftwareApplicationSchemaProps {
  appId: string
  name: string
  /** Another name people know the app by, such as its Home Screen label. */
  alternateName?: string
  description: string
  applicationCategory?: string
  operatingSystems?: string[]
  softwareVersion?: string
  /** Where to install it, e.g. the App Store listing. */
  downloadUrl?: string
  url?: string
}

export function SoftwareApplicationSchema({
  appId,
  name,
  alternateName,
  description,
  applicationCategory,
  operatingSystems,
  softwareVersion,
  downloadUrl,
  url,
}: SoftwareApplicationSchemaProps) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': `${url || 'https://www.design-prism.com/apps'}#${appId}`,
    name,
    alternateName,
    description,
    applicationCategory,
    operatingSystem: operatingSystems,
    softwareVersion,
    downloadUrl,
    offers: url
      ? {
          '@type': 'Offer',
          url,
        }
      : undefined,
  }

  return renderJsonLd(data)
}

interface JobPostingSchemaProps {
  jobId: string
  title: string
  description: string
  employmentType: string
  datePosted: string
  validThrough?: string
  url: string
  jobLocation?: Record<string, unknown>
  applicantLocations?: Record<string, unknown>[]
  responsibilities?: string[]
  qualifications?: string[]
}

export function JobPostingSchema({
  jobId,
  title,
  description,
  employmentType,
  datePosted,
  validThrough,
  url,
  jobLocation,
  applicantLocations,
  responsibilities,
  qualifications,
}: JobPostingSchemaProps) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    '@id': `${url}#${jobId}`,
    title,
    description,
    employmentType,
    datePosted,
    validThrough,
    hiringOrganization: {
      '@type': 'Organization',
      name: 'Prism',
      sameAs: 'https://www.design-prism.com',
    },
    jobLocation,
    applicantLocationRequirements: applicantLocations,
    responsibilities,
    qualifications,
  }

  return renderJsonLd(data)
}

export function ContactPageSchema() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Contact Prism',
    url: 'https://www.design-prism.com/contact',
    description: 'Get in touch with Prism for web, app, and growth projects.',
  }

  return renderJsonLd(data)
}

interface ProductSchemaProps {
  productId: string
  name: string
  description: string
  url: string
  image?: string | string[]
  offer?: {
    name?: string
    description?: string
    price?: string | number
    priceCurrency?: string
    availability?: string
  }
  aggregateRating?: Record<string, unknown>
}

export function ProductSchema({
  productId,
  name,
  description,
  url,
  image,
  offer,
  aggregateRating,
}: ProductSchemaProps) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#${productId}`,
    name,
    description,
    image,
    url,
    offers: offer
      ? {
          '@type': 'Offer',
          name: offer.name,
          description: offer.description,
          price: offer.price,
          priceCurrency: offer.priceCurrency,
          availability: offer.availability,
          url,
        }
      : undefined,
    aggregateRating,
  }

  return renderJsonLd(data)
}

export function OrganizationSchema() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': 'https://www.design-prism.com/#organization',
    name: 'Prism',
    url: 'https://www.design-prism.com',
    logo: 'https://www.design-prism.com/prism-logo.jpeg',
    sameAs: [
      'https://www.youtube.com/@the_design_prism',
      'https://www.instagram.com/the_design_prism/',
    ],
  }

  return renderJsonLd(data)
}

export function WebsiteSchema() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': 'https://www.design-prism.com/#website',
    url: 'https://www.design-prism.com',
    name: 'Prism',
    publisher: { '@id': 'https://www.design-prism.com/#organization' },
  }

  return renderJsonLd(data)
}

interface LocalBusinessSchemaProps {
  name: string
  url: string
  image?: string
  logo?: string
  address: {
    streetAddress: string
    addressLocality: string
    addressRegion?: string
    postalCode?: string
    addressCountry: string
  }
  areaServed?: string | string[]
  sameAs?: string[]
  priceRange?: string
  telephone?: string
}

export function LocalBusinessSchema({
  name,
  url,
  image,
  logo,
  address,
  areaServed,
  sameAs,
  priceRange,
  telephone,
}: LocalBusinessSchemaProps) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${url}#localbusiness`,
    name,
    url,
    image,
    logo,
    address: {
      '@type': 'PostalAddress',
      ...address,
    },
    areaServed,
    sameAs,
    priceRange,
    telephone,
    parentOrganization: { '@id': 'https://www.design-prism.com/#organization' },
  }

  return renderJsonLd(data)
}

interface DatasetSchemaProps {
  datasetId: string
  name: string
  description: string
  url: string
  keywords?: string[]
  variableMeasured?: string[]
  distribution?: Array<{ contentUrl: string; encodingFormat: string }>
}

export function DatasetSchema({
  datasetId,
  name,
  description,
  url,
  keywords,
  variableMeasured,
  distribution,
}: DatasetSchemaProps) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    '@id': `${url}#${datasetId}`,
    name,
    description,
    url,
    keywords,
    variableMeasured,
    distribution,
  }

  return renderJsonLd(data)
}

interface VideoSchemaProps {
  id: string
  name: string
  description: string
  thumbnailUrl: string | string[]
  uploadDate: string
  duration?: string
  contentUrl: string
  embedUrl: string
  width?: number
  height?: number
  creatorName?: string
  seekToActionTarget?: string
}

export function VideoSchema({
  id,
  name,
  description,
  thumbnailUrl,
  uploadDate,
  duration,
  contentUrl,
  embedUrl,
  width,
  height,
  creatorName,
  seekToActionTarget,
}: VideoSchemaProps) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    '@id': `${contentUrl}#${id}`,
    name,
    description,
    thumbnailUrl,
    uploadDate,
    duration,
    contentUrl,
    embedUrl,
    width,
    height,
    creator: creatorName
      ? {
          '@type': 'Person',
          name: creatorName,
        }
      : undefined,
    potentialAction: seekToActionTarget
      ? {
          '@type': 'SeekToAction',
          target: seekToActionTarget,
          'startOffset-input': 'required name=seek_to_second_number',
        }
      : undefined,
  }

  return renderJsonLd(data)
}
