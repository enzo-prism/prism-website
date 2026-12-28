import type { CSSProperties, SVGProps } from 'react'

import { cn } from '@/lib/utils'

/**
 * The Prism icon set: 24px grid, 1.5px ink strokes, and one or two "rays".
 * A ray is the part of the picture that light would draw, so it redraws in
 * the icon's own band colour when its control is hovered or focused
 * (`.prism-icon` in app/globals.css). Decorative by default.
 */
type Ray = { d: string }
type Glyph = { ink: readonly string[]; rays: readonly Ray[]; lit: string }

const BLUE = 'var(--spectrum-blue)'
const ORANGE = 'var(--spectrum-orange)'
const GREEN = 'var(--spectrum-green)'
const VIOLET = 'var(--spectrum-violet)'
const RED = 'var(--spectrum-red)'

const GLYPHS = {
  website: {
    ink: [
      'M5 4.25h14A1.75 1.75 0 0 1 20.75 6v12A1.75 1.75 0 0 1 19 19.75H5A1.75 1.75 0 0 1 3.25 18V6A1.75 1.75 0 0 1 5 4.25Z',
      'M3.25 8.75h17.5',
    ],
    rays: [{ d: 'M7 12.75h6.5' }, { d: 'M7 16h9.75' }],
    lit: BLUE,
  },
  content: {
    ink: ['M12 3.25a8.75 8.75 0 1 1 0 17.5 8.75 8.75 0 0 1 0-17.5Z'],
    rays: [{ d: 'M10 8.4 15.9 12 10 15.6Z' }],
    lit: ORANGE,
  },
  ads: {
    ink: [
      'M3.75 10v4l3.5.6L15.25 19V5L7.25 9.4 3.75 10Z',
      'M7.25 9.4v5.2l1.1 4.65h2.4',
    ],
    rays: [{ d: 'M18.25 9.75v4.5' }, { d: 'M21 8v8' }],
    lit: GREEN,
  },
  aeo: {
    ink: [
      'M6.25 4.25h11.5a2.5 2.5 0 0 1 2.5 2.5v6.5a2.5 2.5 0 0 1-2.5 2.5H11.5L7 19.75v-4h-.75a2.5 2.5 0 0 1-2.5-2.5v-6.5a2.5 2.5 0 0 1 2.5-2.5Z',
    ],
    rays: [{ d: 'M7.75 8.6h8.5' }, { d: 'M7.75 11.7h5' }],
    lit: VIOLET,
  },
  apply: {
    ink: ['M6 3.25h7.75L18.75 8v12.75H6Z', 'M13.75 3.25V8h5'],
    rays: [{ d: 'M9 12.25h6.5' }, { d: 'M9 15.75h4' }],
    lit: RED,
  },
  review: {
    ink: [
      'M5 5.25h14a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5v-12A1.5 1.5 0 0 1 5 5.25Z',
      'M3.5 9.5h17',
      'M8 3.25v3.5M16 3.25v3.5',
    ],
    rays: [{ d: 'm8.75 14.6 2.35 2.3 4.4-4.4' }],
    lit: GREEN,
  },
  build: {
    ink: ['M12 3.25 20.75 8 12 12.75 3.25 8Z'],
    rays: [
      { d: 'M3.25 12 12 16.75 20.75 12' },
      { d: 'M3.25 16 12 20.75 20.75 16' },
    ],
    lit: VIOLET,
  },
  search: {
    ink: ['M10.75 4.25a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13Z'],
    rays: [{ d: 'm15.5 15.5 4.75 4.75' }],
    lit: BLUE,
  },
  phone: {
    ink: [
      'M8.25 2.75h7.5A1.75 1.75 0 0 1 17.5 4.5v15a1.75 1.75 0 0 1-1.75 1.75h-7.5A1.75 1.75 0 0 1 6.5 19.5v-15a1.75 1.75 0 0 1 1.75-1.75Z',
    ],
    rays: [{ d: 'M10.5 18.25h3' }],
    lit: BLUE,
  },
  growth: {
    ink: ['M3.75 20.25h16.5', 'M6.5 16.75v-3M12 16.75v-6M17.5 16.75V8'],
    rays: [{ d: 'M4.5 9.5 11 5l3 1.5 5.5-3.25' }],
    lit: GREEN,
  },
  mail: {
    ink: [
      'M5 5.25h14a1.5 1.5 0 0 1 1.5 1.5v10.5a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5V6.75A1.5 1.5 0 0 1 5 5.25Z',
    ],
    rays: [{ d: 'm4 7 8 6 8-6' }],
    lit: ORANGE,
  },
  person: {
    ink: ['M12 3.75a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z'],
    rays: [{ d: 'M4.5 20.25c.6-3.6 3.6-5.5 7.5-5.5s6.9 1.9 7.5 5.5' }],
    lit: ORANGE,
  },
  check: { ink: [], rays: [{ d: 'm5 12.75 4.5 4.5L19.25 7' }], lit: GREEN },
  arrow: {
    ink: ['m13.5 6 6 6-6 6'],
    rays: [{ d: 'M4.25 12H19' }],
    lit: 'currentColor',
  },
  arrowUpRight: {
    ink: ['M9 6.25h8.75V15'],
    rays: [{ d: 'M6.25 17.75 17.25 6.75' }],
    lit: 'currentColor',
  },
  arrowDown: {
    ink: ['m6 13.5 6 6 6-6'],
    rays: [{ d: 'M12 4.25V19' }],
    lit: 'currentColor',
  },
  sun: {
    ink: ['M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z'],
    rays: [
      {
        d: 'M12 2.75v2M12 19.25v2M2.75 12h2M19.25 12h2M5.46 5.46l1.41 1.41M17.13 17.13l1.41 1.41M5.46 18.54l1.41-1.41M17.13 6.87l1.41-1.41',
      },
    ],
    lit: ORANGE,
  },
  moon: {
    ink: ['M19.75 14.25A8.25 8.25 0 0 1 9.75 4.25a8.25 8.25 0 1 0 10 10Z'],
    rays: [{ d: 'M16.25 4v4M14.25 6h4' }],
    lit: VIOLET,
  },
} as const satisfies Record<string, Glyph>

export type PrismIconName = keyof typeof GLYPHS

type PrismIconProps = Omit<SVGProps<SVGSVGElement>, 'name'> & {
  name: PrismIconName
  /** Override the ray colour shown on hover (a service band, for example). */
  lit?: string
}

export function PrismIcon({
  name,
  lit,
  className,
  style,
  ...props
}: PrismIconProps) {
  const glyph: Glyph = GLYPHS[name]
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={cn('prism-icon size-6 shrink-0', className)}
      style={{ '--ray-lit': lit ?? glyph.lit, ...style } as CSSProperties}
      {...props}
    >
      {glyph.ink.map((d) => (
        <path key={d} d={d} />
      ))}
      {glyph.rays.map((ray, index) => (
        <path
          key={ray.d}
          d={ray.d}
          pathLength={1}
          className="ray"
          style={{ '--i': index } as CSSProperties}
        />
      ))}
    </svg>
  )
}
