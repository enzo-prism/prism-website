import { fireEvent, render, screen, within } from '@testing-library/react'

import WebsiteDesignPage from '@/app/website-design/page'
import { getCaseStudyMetric } from '@/lib/case-study-data'
import { trackLinkInteraction } from '@/utils/analytics'

jest.mock('next/link', () => ({
  __esModule: true,
  default: function MockNextLink({
    href,
    children,
    ...props
  }: {
    href: string
    children: React.ReactNode
    [key: string]: unknown
  }) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    )
  },
}))

jest.mock('next/image', () => ({
  __esModule: true,
  default: function MockNextImage({
    src,
    alt,
    priority: _priority,
    ...props
  }: {
    src: string
    alt: string
    priority?: boolean
    [key: string]: unknown
  }) {
    return <img src={src} alt={alt} {...props} />
  },
}))

jest.mock('@/components/navbar', () => ({
  __esModule: true,
  default: function MockNavbar() {
    return <header data-testid="navbar-mock" />
  },
}))

jest.mock('@/components/footer', () => ({
  __esModule: true,
  default: function MockFooter() {
    return <footer data-testid="footer-mock" />
  },
}))

jest.mock('@/components/schema-markup', () => ({
  ServiceSchema: function MockServiceSchema() {
    return null
  },
  FAQSchema: function MockFAQSchema() {
    return null
  },
}))

jest.mock('@/utils/analytics', () => ({
  trackLinkInteraction: jest.fn(),
}))

const wong = getCaseStudyMetric('dr-christopher-wong')
const olympic = getCaseStudyMetric('olympic-bootworks')

function heroScope(container: HTMLElement) {
  return within(container.querySelector('main section') as HTMLElement)
}

beforeEach(() => {
  jest.mocked(trackLinkInteraction).mockClear()
})

describe('WebsiteDesignPage launch hero', () => {
  it('renders the lowercase h1, the website-focused CTA, and the work anchor', () => {
    const { container } = render(<WebsiteDesignPage />)
    const hero = heroScope(container)

    expect(
      hero.getByRole('heading', {
        level: 1,
        name: 'website design that makes choosing you easy.',
      }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)

    const primary = hero.getByRole('link', { name: 'Tell us about your business' })
    expect(primary).toHaveAttribute('href', '/waitlist?focus=website')
    fireEvent.click(primary)
    expect(trackLinkInteraction).toHaveBeenCalledWith(
      '/waitlist?focus=website',
      'Tell us about your business',
      'website design hero',
    )

    const secondary = hero.getByRole('link', { name: 'See the work' })
    expect(secondary).toHaveAttribute('href', '#work')
    expect(document.getElementById('work')).toBeInTheDocument()
  })

  it('shows real client sites in the hero visual', () => {
    const { container } = render(<WebsiteDesignPage />)
    const hero = heroScope(container)

    expect(
      hero.getByAltText('Exquisite Dentistry website built by Prism'),
    ).toHaveAttribute(
      'src',
      '/case-studies/exquisite-dentistry-home-desktop.jpg',
    )
    expect(
      hero.getByAltText(
        'Dr. Christopher B. Wong mobile website built by Prism',
      ),
    ).toHaveAttribute(
      'src',
      '/case-studies/dr-christopher-wong-home-mobile.jpg',
    )
  })

  it('keeps the Dr. Wong GSC proof verbatim with its source in the hero', () => {
    const { container } = render(<WebsiteDesignPage />)
    const hero = heroScope(container)

    const proof = hero.getByRole('link', {
      name: new RegExp(wong.value.replace(/[.+]/g, '\\$&')),
    })
    expect(proof).toHaveAttribute('href', '/case-studies/dr-christopher-wong')
    expect(proof).toHaveTextContent(`${wong.label} for Dr. Christopher Wong`)
    expect(
      hero.getByText(`Source: ${wong.sourceName} · ${wong.dateRange}`),
    ).toBeInTheDocument()
  })

  it('leads the subhead with design and drops the retired PRO website framing', () => {
    const { container } = render(<WebsiteDesignPage />)
    const hero = container.querySelector('main section') as HTMLElement

    expect(hero).toHaveTextContent('Custom websites for small businesses.')
    expect(hero).toHaveTextContent('You own it at launch.')
    expect(screen.getByText(/Getting traffic but no inquiries/)).toHaveAttribute(
      'href',
      '/blog/website-traffic-no-inquiries',
    )
    expect(container.textContent).not.toMatch(/PRO website/i)
  })

  it('keeps hero copy free of em dashes', () => {
    const { container } = render(<WebsiteDesignPage />)

    const hero = container.querySelector('main section')
    expect(hero?.textContent).not.toContain('—')
  })
})

describe('WebsiteDesignPage sections', () => {
  it('lists the seven search and answer surfaces with decorative icons', () => {
    render(<WebsiteDesignPage />)

    expect(
      screen.getByText('Support discovery on Google and in AI.'),
    ).toBeInTheDocument()

    const ledger = screen.getByRole('list', {
      name: 'Search and answer surfaces',
    })
    const tokens = within(ledger).getAllByRole('listitem')
    expect(tokens.map((token) => token.textContent)).toEqual([
      expect.stringContaining('Google Search'),
      expect.stringContaining('Google Maps'),
      expect.stringContaining('AI Overviews'),
      expect.stringContaining('ChatGPT'),
      expect.stringContaining('Gemini'),
      expect.stringContaining('Claude'),
      expect.stringContaining('Perplexity'),
    ])

    for (const token of tokens) {
      const icon = token.querySelector('img, svg')
      expect(icon).toBeInTheDocument()
      expect(icon).toHaveAttribute('aria-hidden', 'true')
    }
  })

  it('shows both published client results with their source and date range', () => {
    render(<WebsiteDesignPage />)

    const results = screen
      .getByRole('heading', { level: 2, name: 'measured at the source.' })
      .closest('section') as HTMLElement

    expect(
      within(results).getByRole('link', {
        name: 'Read the case study for Dr. Christopher Wong',
      }),
    ).toHaveAttribute('href', '/case-studies/dr-christopher-wong')
    expect(
      within(results).getByRole('link', {
        name: 'Read the case study for Olympic Bootworks',
      }),
    ).toHaveAttribute('href', '/case-studies/olympic-bootworks')

    for (const metric of [wong, olympic]) {
      expect(within(results).getAllByText(metric.value).length).toBeGreaterThan(
        0,
      )
    }
    expect(
      within(results).getAllByText(/Source: Google Search Console/),
    ).toHaveLength(2)
    for (const metric of [wong, olympic]) {
      expect(
        within(results).getAllByText(new RegExp(metric.dateRange as string)),
      ).toHaveLength(1)
    }
    expect(within(results).getAllByText('Website Design client')).toHaveLength(2)
  })

  it('pins four design principles to a drawn page marked illustrative', () => {
    render(<WebsiteDesignPage />)

    const principles = screen
      .getByRole('heading', {
        level: 2,
        name: 'every design choice has a job.',
      })
      .closest('section') as HTMLElement

    expect(
      within(principles)
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual([
      'say it on the first screen.',
      'put proof where people decide.',
      'keep it light enough to load fast.',
      'make the next step obvious.',
    ])
    // The drawing is decorative; the list carries the content.
    expect(
      within(principles).getByText('Illustrative page layout'),
    ).toBeInTheDocument()
    expect(
      principles.querySelector('figure > [aria-hidden="true"]'),
    ).toBeInTheDocument()
  })

  it('offers the waitlist under the work rail', () => {
    render(<WebsiteDesignPage />)

    const work = document.getElementById('work') as HTMLElement
    expect(
      within(work).getByRole('heading', {
        level: 2,
        name: 'live sites, designed by Prism.',
      }),
    ).toBeInTheDocument()
    expect(
      within(work).getByText('your business could be next on this wall.'),
    ).toBeInTheDocument()
    expect(
      within(work).getByRole('link', { name: 'Tell us about your business' }),
    ).toHaveAttribute('href', '/waitlist?focus=website')
  })

  it('answers FAQs in crawlable disclosures', () => {
    render(<WebsiteDesignPage />)

    expect(
      screen.getByRole('heading', { level: 2, name: 'before you join.' }),
    ).toBeInTheDocument()

    const first = screen
      .getByText('What is included in Prism website design?')
      .closest('details') as HTMLElement
    expect(first).not.toHaveAttribute('open')
    expect(within(first).getByText(/custom design/i)).toBeInTheDocument()

    const ownership = screen
      .getByText('Do I own the website?')
      .closest('details') as HTMLElement
    expect(ownership).not.toHaveAttribute('open')
    // Collapsed answers still ship in the HTML so crawlers can read them.
    expect(
      within(ownership).getByText(/There is no lock-in of any kind\./),
    ).toBeInTheDocument()

    for (const question of [
      'Do you use templates?',
      'Can you redesign my current website?',
      'Do you only design, or build too?',
    ]) {
      expect(screen.getByText(question)).toBeInTheDocument()
    }
  })

  it('cross-links the other three services, not the current one', () => {
    render(<WebsiteDesignPage />)

    const siblings = screen
      .getByRole('heading', { level: 2, name: 'also from Prism.' })
      .closest('section') as HTMLElement
    const hrefs = within(siblings)
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'))
    expect(hrefs).toEqual(['/content', '/ads', '/aeo'])
  })

  it('ends with the website-focused final CTA', () => {
    render(<WebsiteDesignPage />)

    const finalCta = screen
      .getByRole('heading', { level: 2, name: "let’s design your site." })
      .closest('section') as HTMLElement
    const cta = within(finalCta).getByRole('link', {
      name: 'Tell us about your business',
    })
    expect(cta).toHaveAttribute('href', '/waitlist?focus=website')
    fireEvent.click(cta)
    expect(trackLinkInteraction).toHaveBeenCalledWith(
      '/waitlist?focus=website',
      'Tell us about your business',
      'website design final cta',
    )
  })

  it('keeps the whole page free of em dashes, prices, and former clients', () => {
    const { container } = render(<WebsiteDesignPage />)
    const text = (
      container.querySelector('main')?.textContent ?? ''
    ).toLowerCase()

    expect(text).not.toContain('—')
    expect(text).not.toMatch(/\$\d/)
    for (const former of ['saorsa', 'sr4', 'laguna beach dental arts']) {
      expect(text).not.toContain(former)
    }
  })
})
