import fs from 'node:fs'
import path from 'node:path'

const schemaPages = [
  'app/ads/page.tsx',
  'app/chatgpt-ads/page.tsx',
  'app/seo/page.tsx',
  'app/local-listings/page.tsx',
  'app/dental-website/page.tsx',
  'app/dental-practice-seo-expert/page.tsx',
] as const

describe('pricing schema consistency', () => {
  for (const relativePath of schemaPages) {
    it(`${relativePath} does not publish conflicting price ranges`, () => {
      const content = fs.readFileSync(
        path.join(process.cwd(), relativePath),
        'utf8',
      )
      expect(content).not.toContain('priceRange')
      if (relativePath === 'app/ads/page.tsx') {
        expect(content).toMatch(
          /url: ["']https:\/\/www\.design-prism\.com\/ads["']/,
        )
      } else {
        expect(content).toMatch(
          /url: ["']https:\/\/www\.design-prism\.com\/pricing["']/,
        )
      }
    })
  }

  it('keeps retired pricing out of service schemas', () => {
    for (const relativePath of schemaPages) {
      const content = fs.readFileSync(
        path.join(process.cwd(), relativePath),
        'utf8',
      )
      // The five-tier ladder (60-day sprints at $3,500) is retired; service
      // schemas publish price-free offers. `/ads` points at `/ads`; the
      // other listed pages point at `/pricing` instead of claiming amounts
      // that can rot.
      expect(content).not.toMatch(/60-Day Growth Sprint/)
      expect(content).not.toMatch(/price: ["']3500["']/)
      expect(content).not.toContain('price: "1000"')
      expect(content).not.toContain('price: "2000"')
      expect(content).not.toContain('billingPeriod: "P1M"')
    }
  })

  it('keeps the websites schema price-free and call-first', () => {
    const content = fs.readFileSync(
      path.join(process.cwd(), 'app/website-design/page.tsx'),
      'utf8',
    )
    expect(content).toContain('Prism Website Design')
    expect(content).not.toMatch(/price: ["']\d/)
    expect(content).not.toContain('$300')
    expect(content).toMatch(/url: CANONICAL_URL/)
    expect(content).not.toContain('60-Day Growth Sprint')
  })

  it('keeps the AEO schema price-free and pointed at /aeo', () => {
    const content = fs.readFileSync(
      path.join(process.cwd(), 'app/aeo/page.tsx'),
      'utf8',
    )
    expect(content).toContain('Prism AEO')
    expect(content).not.toContain('priceRange')
    expect(content).not.toMatch(/price: ["']\d/)
    expect(content).not.toMatch(/\$\d/)
    expect(content).toMatch(/url: CANONICAL_URL/)
    expect(content).toMatch(
      /CANONICAL_URL = ["']https:\/\/www\.design-prism\.com\/aeo["']/,
    )
  })

  it('keeps the custom pricing-page offers price-free', () => {
    const content = fs.readFileSync(
      path.join(process.cwd(), 'app/pricing/client-page.tsx'),
      'utf8',
    )

    expect(content).not.toContain('price: String(website.price)')
    expect(content).not.toContain('price: String(aeo.price)')
    expect(content).toContain('serviceId={CANONICAL_SERVICE_SCHEMA_IDS.aeo}')
    expect(content).not.toContain("priceCurrency: 'USD'")
    expect(content).not.toContain('priceCurrency: "USD"')
  })
})
