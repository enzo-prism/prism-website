import { render, waitFor } from '@testing-library/react'

import { GroundStrip } from '@/components/light/ground-strip'

jest.mock('next/navigation', () => ({ usePathname: () => '/' }))

function footer(top: number, height: number, scrollY = 5000) {
  if (!document.querySelector('footer')) {
    document.body.innerHTML =
      '<footer data-night="" style="background-color: rgb(5, 6, 7)"></footer>'
  }
  const element = document.querySelector('footer') as HTMLElement
  element.getBoundingClientRect = () =>
    ({ top, height, bottom: top + height }) as DOMRect
  Object.defineProperty(window, 'scrollY', {
    value: scrollY,
    configurable: true,
  })
}

describe('GroundStrip', () => {
  beforeEach(() => {
    window.CSS = { supports: () => true } as unknown as typeof CSS
  })

  const strip = () => document.querySelector<HTMLElement>('.ground-strip')

  it('draws nothing while nothing is fixed to the foot of the page', () => {
    footer(9000, 800)
    render(<GroundStrip barShown={false} />)
    expect(strip()).toBeNull()
  })

  it('is a new element when the foot of the screen turns dark', async () => {
    footer(9000, 800)
    render(<GroundStrip barShown />)
    const day = strip()
    expect(day?.getAttribute('style')).toContain('var(--background)')
    footer(100, 700)
    window.dispatchEvent(new Event('resize'))
    await waitFor(() =>
      expect(strip()?.style.backgroundColor).toBe('rgb(5, 6, 7)'),
    )
    expect(strip()).not.toBe(day)
  })

  it('keeps clear glass over a room that opens the page', () => {
    footer(0, 700, 0)
    render(<GroundStrip barShown={false} />)
    expect(strip()).toBeNull()
  })
})
