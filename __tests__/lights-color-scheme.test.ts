import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

import {
  DAY_COLOR_SCHEME,
  LIGHT_SCRIPT,
  NIGHT_COLOR_SCHEME,
} from '@/lib/light'

// Safari's Adaptive Dark Mode and Chrome's Auto Dark Theme repaint a light
// page on a dark phone unless its color scheme says `only`.
describe('the browser never repaints the page', () => {
  const files = execFileSync('git', ['ls-files', 'app', 'components'], {
    encoding: 'utf8',
  })
    .split('\n')
    .filter((file) => /\.(css|tsx)$/.test(file))

  it('declares every color scheme with `only`', () => {
    const declared = files.flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(/(?<![-\w])color-scheme:\s*([^;}]+)/g)].map(
        (match) => ({ file, value: match[1].trim() }),
      ),
    )
    expect(declared.length).toBeGreaterThan(0)
    expect(declared.filter(({ value }) => !/^(light|dark) only$/.test(value))).toEqual([])
  })

  it('sends the opt-out in the head and keeps it with the lights off', () => {
    expect(DAY_COLOR_SCHEME).toBe('light only')
    expect(NIGHT_COLOR_SCHEME).toBe('dark only')
    expect(readFileSync('app/layout.tsx', 'utf8')).toContain(
      '<meta name="color-scheme" content={DAY_COLOR_SCHEME} />',
    )
    expect(LIGHT_SCRIPT).toContain(NIGHT_COLOR_SCHEME)
  })
})
