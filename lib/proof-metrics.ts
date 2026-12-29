/**
 * Public proof numbers that appear on more than one route.
 *
 * Keep the source and measurement window beside every value. Refresh the
 * complete snapshot together so homepage, offer, social, and proof pages do
 * not drift apart.
 */
export const CASE_STUDY_VERIFIED_AT = 'December 28, 2026'
export const PROOF_METRICS_VERIFIED_AT = 'November 29, 2026'
export const SOCIAL_PROOF_VERIFIED_AT = 'November 29, 2026'

export const CONNECTED_CLIENT_TRAFFIC = {
  month: 'October 2026',
  newUsers: 8_952,
  connectedSites: 19,
  source: 'GA4',
  methodology:
    'October 1-31, 2026 across 19 current case-study sites with production data. Each site uses one GA4 property filtered to its apex and www hostnames. The sum can count the same person on multiple sites. The measured sites differ from September.',
} as const

/**
 * Google Search clicks added up across every current client site whose Search
 * Console history covers all 90 days in both years. Sites that fell are in the
 * total too, so it is the whole picture and never a pick of the best ones.
 */
export const CLIENT_SEARCH_GROWTH = {
  value: '+23%',
  label: 'Google Search clicks year over year',
  clicks: 4_534,
  previousClicks: 3_686,
  measuredSites: 13,
  source: 'Google Search Console',
  dateRange: 'Sep 29-Dec 27, 2025 vs Sep 29-Dec 27, 2026',
  methodology:
    'Final Web Search clicks per domain property, summed over the 13 current client sites with complete data for all 90 days in both years, including the sites whose clicks fell. Olympic Bootworks contributes the largest share. Clicks are not visits, inquiries or sales.',
} as const

export const SOCIAL_PROOF = {
  youtube: {
    platform: 'YouTube',
    audience: '24.6K',
    audienceLabel: 'subscribers',
    activity: '5.8M',
    activityLabel: 'channel views',
    url: 'https://www.youtube.com/@the_design_prism',
    source:
      'YouTube account analytics via Ayrshare: 24,600 subscribers (API-rounded), 5,813,695 channel views. Includes legacy gaming content; not agency campaign views or current reach. Channel viewCount differs from the previous YouTube Studio lifetime metric.',
    verifiedAt: SOCIAL_PROOF_VERIFIED_AT,
  },
  instagram: {
    platform: 'Instagram',
    audience: '36.4K',
    audienceLabel: 'followers',
    activity: '668',
    activityLabel: 'posts',
    url: 'https://www.instagram.com/the_design_prism/',
    source: 'Instagram account analytics via Ayrshare: 36,413 followers and 668 posts.',
    verifiedAt: SOCIAL_PROOF_VERIFIED_AT,
  },
  tiktok: {
    platform: 'TikTok',
    audience: '13.7K',
    audienceAsOf: SOCIAL_PROOF_VERIFIED_AT,
    audienceLabel: 'followers',
    activity: '541K',
    activityLabel: 'likes',
    url: 'https://www.tiktok.com/@the_design_prism',
    source:
      'TikTok profile @the_design_prism, November 29, 2026: 13,678 followers and 541,010 likes.',
    verifiedAt: SOCIAL_PROOF_VERIFIED_AT,
  },
  combinedAudience: '74K+',
  combinedAudienceMethodology:
    'Sum of channel subscriptions and followers, including the API-rounded YouTube subscriber count; not deduplicated people.',
} as const

export const SOCIAL_PROOF_CHANNELS = [
  SOCIAL_PROOF.youtube,
  SOCIAL_PROOF.instagram,
  SOCIAL_PROOF.tiktok,
] as const

/**
 * Single-reel Instagram insights, read from Prism's own Reel insights
 * screenshots in public/growth/. Counts are as of when each screenshot was
 * taken, not live totals, so always print them with the reel's post date.
 * The reels clip third-party interviews; show the insights screen only,
 * never the footage.
 */
export const TOP_REELS = [
  {
    id: 'C8ulpLrvSCl',
    platform: 'Instagram',
    posted: 'June 27, 2024',
    views: '2.7M',
    accountsReached: '1,626,261',
    image: '/growth/instagram-hormozi.png',
    width: 490,
    height: 951,
    source: 'Instagram Reel insights screenshot (public/growth/instagram-hormozi.png)',
  },
  {
    id: 'C483wd1SFB6',
    platform: 'Instagram',
    posted: 'March 25, 2024',
    views: '2.3M',
    accountsReached: '1,620,342',
    image: '/growth/instagram-nvidia-stanford.png',
    width: 520,
    height: 974,
    source:
      'Instagram Reel insights screenshot (public/growth/instagram-nvidia-stanford.png)',
  },
  {
    id: 'C7CD7TArrBt',
    platform: 'Instagram',
    posted: 'May 16, 2024',
    views: '950K',
    accountsReached: '599,064',
    image: '/growth/instagram-stats-6.png',
    width: 1000,
    height: 1000,
    source: 'Instagram Reel insights screenshot (public/growth/instagram-stats-6.png)',
  },
] as const
