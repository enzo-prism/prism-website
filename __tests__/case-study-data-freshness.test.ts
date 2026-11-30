import * as HOMEPAGE_CONTENT from '@/components/home/homepage-content'
import {
  HOMEPAGE_HERO,
  HOMEPAGE_NUMBERS,
} from '@/components/home/homepage-content'
import { CASE_STUDIES } from '@/lib/case-study-data'
import { FORMER_CLIENT_SLUGS } from '@/lib/former-clients'
import { CASE_STUDY_NAV_ITEMS } from '@/lib/case-study-nav-data'
import { CLIENTS } from '@/lib/clients'
import { websiteProjects } from '@/lib/website-projects'

const getStudy = (slug: string) => {
  const study = CASE_STUDIES.find((item) => item.slug === slug)

  if (!study) {
    throw new Error(`Missing case study: ${slug}`)
  }

  return study
}

describe('case study data freshness', () => {
  it('keeps the November 29 verified Search Console and GA4 windows exact', () => {
    const wong = getStudy('dr-christopher-wong')
    const olympic = getStudy('olympic-bootworks')
    const belize = getStudy('belize-kids-foundation')
    const roseville = getStudy('roseville-dental-academy')
    const saorsa = getStudy('saorsa-growth-partners')

    expect(wong.structured?.results?.[0]).toMatchObject({
      value: '+9%',
      dateRange: 'Aug 30-Nov 27, 2025 vs Aug 30-Nov 27, 2026',
      detail:
        'Google recorded 17,771 search impressions from August 30 to November 27, 2026, up from 16,254 in the same period in 2025.',
    })
    expect(wong.structured?.story?.result).toContain(
      'Google Search impressions rose 9% year over year',
    )

    expect(olympic.structured?.results).toBeUndefined()

    expect(belize.structured?.results?.[0]).toMatchObject({
      value: '+20%',
      dateRange: 'Aug 30-Nov 27, 2025 vs Aug 30-Nov 27, 2026',
      detail:
        'Google recorded 1,802 search impressions from August 30 to November 27, 2026, up from 1,498 in the same period in 2025.',
    })

    expect(roseville.structured?.results).toBeUndefined()
    expect(saorsa.structured?.results).toBeUndefined()
    expect(wong.structured?.results).toHaveLength(1)

    for (const study of [wong, belize]) {
      expect(study.structured?.dateModified).toBe('2026-11-29T00:00:00.000Z')
    }
    for (const study of [olympic, roseville, saorsa]) {
      expect(study.structured?.dateModified).toBe('2026-10-04T00:00:00.000Z')
    }
  })

  it('uses factual context when a case has no strong numerical proof', () => {
    // No homepage number is attached to a client without a sourced metric.
    for (const stat of HOMEPAGE_NUMBERS.stats) {
      expect(stat.href).not.toMatch(/olympic-bootworks|roseville-dental-academy/)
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
      getStudy('dr-christopher-wong').structured?.results?.[0]?.value,
      getStudy('belize-kids-foundation').structured?.results?.[0]?.value,
      '8,952',
      String(
        CASE_STUDIES.filter(
          (study) =>
            !(FORMER_CLIENT_SLUGS as readonly string[]).includes(study.slug),
        ).length,
      ),
    ])
  })
})
