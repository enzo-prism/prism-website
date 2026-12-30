import { act, render, screen } from '@testing-library/react'

import { SiteFilm } from '@/components/light/site-film'

type Callback = (
  entries: Array<{ isIntersecting: boolean; intersectionRatio: number }>,
) => void

const observers: Callback[] = []

function see(
  index: number,
  isIntersecting: boolean,
  intersectionRatio = isIntersecting ? 1 : 0,
) {
  act(() => observers[index]([{ isIntersecting, intersectionRatio }]))
}

function Film({ name }: { name: string }) {
  return (
    <SiteFilm
      src={`/${name}.mp4`}
      poster={`/${name}.jpg`}
      alt={name}
      label={name}
      width={780}
      height={1688}
      sizes="272px"
    />
  )
}

describe('SiteFilm on touch screens', () => {
  beforeEach(() => {
    observers.length = 0
    window.matchMedia = jest
      .fn()
      .mockReturnValue({
        matches: false,
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
      }) as unknown as typeof window.matchMedia
    window.IntersectionObserver = class {
      constructor(callback: Callback) {
        observers.push(callback)
      }
      observe() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver
    jest
      .spyOn(HTMLElement.prototype, 'getClientRects')
      .mockReturnValue([{}] as unknown as DOMRectList)
    jest.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
    jest.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
  })

  afterEach(() => jest.restoreAllMocks())

  it('waits for most of the film to be visible before playing', () => {
    render(<Film name="first" />)
    see(0, true, 0.12)
    expect(
      screen.getByRole('button', { name: 'Play first' }),
    ).toBeInTheDocument()
    see(0, true, 0.6)
    expect(
      screen.getByRole('button', { name: 'Pause first' }),
    ).toBeInTheDocument()
    see(0, true, 0.59)
    expect(
      screen.getByRole('button', { name: 'Play first' }),
    ).toBeInTheDocument()
  })

  it('plays only the film on top, and returns to the covered one', () => {
    render(
      <>
        <Film name="first" />
        <Film name="second" />
      </>,
    )

    see(0, true)
    expect(
      screen.getByRole('button', { name: 'Pause first' }),
    ).toBeInTheDocument()

    see(1, true)
    expect(
      screen.getByRole('button', { name: 'Play first' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Pause second' }),
    ).toBeInTheDocument()

    see(1, false)
    expect(
      screen.getByRole('button', { name: 'Pause first' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Play second' }),
    ).toBeInTheDocument()
  })

  it('leaves a covered film alone when the visitor pauses the one on top', () => {
    render(
      <>
        <Film name="first" />
        <Film name="second" />
      </>,
    )
    see(0, true)
    see(1, true)
    act(() => screen.getByRole('button', { name: 'Pause second' }).click())

    expect(
      screen.getByRole('button', { name: 'Play first' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Play second' }),
    ).toBeInTheDocument()
  })

  it('returns to a covered film the visitor had started again', () => {
    render(
      <>
        <Film name="first" />
        <Film name="second" />
      </>,
    )
    see(0, true)
    act(() => screen.getByRole('button', { name: 'Pause first' }).click())
    act(() => screen.getByRole('button', { name: 'Play first' }).click())
    see(1, true)
    see(1, false)

    expect(
      screen.getByRole('button', { name: 'Pause first' }),
    ).toBeInTheDocument()
  })
})
