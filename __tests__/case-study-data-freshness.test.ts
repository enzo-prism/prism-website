import * as HOMEPAGE_CONTENT from '@/components/home/homepage-content'
import {
  HOMEPAGE_HERO,
  HOMEPAGE_NUMBERS,
} from '@/components/home/homepage-content'
import { CASE_STUDIES } from '@/lib/case-study-data'
import { FORMER_CLIENT_SLUGS } from '@/lib/former-clients'
import { CASE_STUDY_NAV_ITEMS } from '@/lib/case-study-nav-data'
import { CLIENTS } from '@/lib/clients'
import { CLIENT_SEARCH_GROWTH } from '@/lib/proof-metrics'
import { websiteProjects } from '@/lib/website-projects'

const getStudy = (slug: string) => {
  const study = CASE_STUDIES.find((item) => item.slug === slug)

  if (!study) {
    throw new Error(`Missing case study: ${slug}`)
  }

  return study
}

describe('case study data freshness', () => {
  it.each([
    ['dr-christopher-wong', 194, 279],
    ['mach-1', 279, 377],
  ] as const)(
    'checks fall search clicks for %s against both periods',
    (slug, before, after) => {
      const study = getStudy(slug)
      const metric = study.structured?.results?.[0]
      expect(metric).toMatchObject({
        value: '+' + Math.round(((after - before) * 100) / before) + '%',
        label: 'Google Search clicks year over year',
        sourceName: 'Google Search Console',
        dateRange: 'Sep 1-Nov 30, 2025 vs Sep 1-Nov 30, 2026',
      })
      for (const clicks of [before, after]) {
        expect(metric?.detail).toContain(clicks.toLocaleString('en-US'))
      }
      expect(study.structured?.dateModified).toBe(
        study.category === 'dentistry' ? '2026-12-19T00:00:00.000Z' : '2026-12-15T00:00:00.000Z',
      )
    },
  )

  it.each([
    ['olympic-bootworks', 'clicks', 1234, 1837],
    ['practice-transitions-institute', 'clicks', 65, 101],
    ['exquisite-dentistry', 'clicks', 271, 366],
    ['wine-country-root-canal', 'clicks', 178, 238],
    ['belize-kids-foundation', 'clicks', 50, 65],
    ['waikiki-dental', 'clicks', 310, 377],
    ['grace-dental-santa-rosa', 'impressions', 1813, 4184],
  ] as const)(
    'checks the 90 days to December 27 for %s (%s) against both years',
    (slug, kind, before, after) => {
      const study = getStudy(slug)
      const metric = study.structured?.results?.[0]
      expect(metric).toMatchObject({
        value: '+' + Math.round(((after - before) * 100) / before) + '%',
        label: `Google Search ${kind} year over year`,
        sourceName: 'Google Search Console',
        dateRange: CLIENT_SEARCH_GROWTH.dateRange,
      })
      for (const count of [before, after]) {
        expect(metric?.detail).toContain(count.toLocaleString('en-US'))
      }
      expect(study.structured?.dateModified).toBe('2026-12-28T00:00:00.000Z')
    },
  )

  it('derives the combined client growth from its own totals', () => {
    const { clicks, previousClicks, value } = CLIENT_SEARCH_GROWTH
    expect(value).toBe(
      '+' + Math.round(((clicks - previousClicks) * 100) / previousClicks) + '%',
    )
  })

  it('distinguishes engaged sessions, publishing activity and search visibility', () => {
    expect(getStudy('canary-cove').structured?.results?.[0]).toMatchObject({
      value: '84%',
      detail: expect.stringContaining('92 of 109'),
    })
    expect(
      getStudy('canary-foundation').structured?.results?.[0],
    ).toMatchObject({
      value: '54%',
      detail: expect.stringContaining('303 of 560'),
    })
    expect(
      getStudy('roseville-dental-academy').structured?.results?.[0]?.value,
    ).toBe('64%')
    expect(getStudy('rebellious-aging').structured?.results?.[0]).toMatchObject({
      value: '10,111',
      label: 'YouTube views on 73 November uploads',
      sourceName: 'YouTube and Ayrshare',
      dateRange: 'Nov 1-30, 2026 uploads · views as of Dec 15, 2026',
      detail: expect.stringContaining('all 30 days'),
    })
    expect(
      getStudy('grace-dental-santa-rosa').structured?.results?.[0]?.label,
    ).toContain('impressions')
    for (const slug of FORMER_CLIENT_SLUGS)
      expect(getStudy(slug).structured?.results).toBeUndefined()
  })

  it('uses factual context when a case has no strong numerical proof', () => {
    // No homepage number is attached to a client without a sourced metric.
    for (const stat of HOMEPAGE_NUMBERS.stats) {
      expect(stat.href).not.toMatch(/roseville-dental-academy/)
    }
    for (const study of CASE_STUDIES) {
      for (const metric of study.structured?.results ?? []) {
        expect(metric.value).not.toMatch(/^[−-]/)
        expect(metric.sourceName).toBeTruthy()
        expect(metric.dateRange).toBeTruthy()
      }
    }
  })

  it('keeps current client identities, locations, and positioning', () => {
    expect(getStudy('family-first-smile-care').founder).toBe(
      'Dr. Tim J. Chuang',
    )
    expect(getStudy('coast-periodontics-and-laser-surgery')).toMatchObject({
      client: 'Coast Periodontics',
      founder: 'Dr. Bryce Chun',
      location: 'San Luis Obispo, CA',
    })
    expect(getStudy('sr4-partners')).toMatchObject({
      founder: 'Todd “Ish” Israelite',
      location: 'Evanston, IL',
    })
    expect(getStudy('belize-kids-foundation')).toMatchObject({
      client: 'Belize Kids',
      founder: 'Don Listwin',
    })
    expect(getStudy('we-are-saplings')).toMatchObject({
      founder: 'Clare Frattarola',
      industry: 'Children’s Emotional Learning',
      location: 'Los Angeles, CA',
    })
    expect(getStudy('infobell-it')).toMatchObject({
      client: 'Infobell IT Solutions',
      industry: 'AI & Product Engineering',
      location: 'Bengaluru, India',
    })
    expect(getStudy('infobell-it').founder).toBeUndefined()
    expect(getStudy('leadership-retreat').location).toBe('Savannah, GA')
    expect(getStudy('exquisite-dentistry').location).toBe('Los Angeles, CA')
    expect(getStudy('practice-transitions-institute').founder).toBe(
      'Dr. Michael Njo',
    )
    expect(getStudy('canary-cove').description).toContain(
      'private beachfront estate on Ambergris Caye',
    )

    const canonicalNames = new Map(
      CASE_STUDIES.map((study) => [study.slug, study.client]),
    )
    expect(
      CASE_STUDY_NAV_ITEMS.every(
        (item) => canonicalNames.get(item.slug) === item.client,
      ),
    ).toBe(true)
  })

  it('blocks dead links, placeholders, obsolete product claims, and invented homepage outcomes', () => {
    const laguna = getStudy('laguna-beach-dental-arts')
    const lagunaClient = CLIENTS.find(
      (client) => client.title === 'Laguna Beach Dental Arts',
    )
    const lagunaProject = websiteProjects.find(
      (project) => project.title === 'laguna beach dental arts',
    )
    const fanticProject = websiteProjects.find((project) =>
      project.title.includes('fantic e-bikes'),
    )
    const olympicText = JSON.stringify(getStudy('olympic-bootworks'))

    expect(laguna.websiteUrl).toBeUndefined()
    // Former client: archive page stays, but it is off the client/project rails.
    expect(lagunaClient).toBeUndefined()
    expect(lagunaProject).toBeUndefined()
    expect(fanticProject?.url).toBe('https://www.olympicbootworks.com/e-bikes')
    expect(olympicText).not.toMatch(
      /Fantic Warehouse|fanticbikewarehouse|microsite|online checkout|POS-linked|two-site/i,
    )
    expect(olympicText).toMatch(/current pricing/i)
    expect(olympicText).toMatch(/test-ride inquiry/i)

    expect(
      CASE_STUDIES.some(
        (study) => study.structured?.heroVideoId === 'VIDEO_PLACEHOLDER',
      ),
    ).toBe(false)
    const homepageCopy = JSON.stringify(HOMEPAGE_CONTENT)
    expect(homepageCopy).not.toMatch(/private island/i)
    expect(HOMEPAGE_HERO.subheading).not.toMatch(/#1/i)
    // Every homepage number resolves from a verified source; none are typed
    // in, and the retired invented ramp figures never come back.
    expect(homepageCopy).not.toMatch(/\+25%|\+50%|10-30/)
    expect(HOMEPAGE_NUMBERS.stats.map((stat) => stat.value)).toEqual([
      getStudy('olympic-bootworks').structured?.results?.[0]?.value,
      getStudy('practice-transitions-institute').structured?.results?.[0]?.value,
      CLIENT_SEARCH_GROWTH.value,
      '8,952',
    ])
  })
})
