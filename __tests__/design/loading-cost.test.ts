import fs from 'node:fs'
import path from 'node:path'

import { afterPageLoad } from '@/lib/after-page-load'

const css = fs
  .readFileSync(path.join(process.cwd(), 'app/globals.css'), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '')

describe('loading cost', () => {
  it('never puts :has() on the page root or on a bare selector', () => {
    // Those make the browser restyle the whole page for every node added.
    expect(css).not.toMatch(/(?:^|[\s,(])(?:html|body|:root|\*)?:has\(/m)
  })

  it('reads class names only from the listed folders', () => {
    expect(css).toMatch(/@import 'tailwindcss' source\(none\)/)
  })

  it('waits for the load event before deferred work', () => {
    jest.useFakeTimers()
    const state = jest
      .spyOn(document, 'readyState', 'get')
      .mockReturnValue('interactive')
    const work = jest.fn()
    afterPageLoad(work)
    jest.advanceTimersByTime(3000)
    expect(work).not.toHaveBeenCalled()
    window.dispatchEvent(new Event('load'))
    jest.advanceTimersByTime(3000)
    expect(work).toHaveBeenCalledTimes(1)

    const cancelled = jest.fn()
    afterPageLoad(cancelled)()
    window.dispatchEvent(new Event('load'))
    jest.advanceTimersByTime(10000)
    expect(cancelled).not.toHaveBeenCalled()
    state.mockRestore()
    jest.useRealTimers()
  })
})
